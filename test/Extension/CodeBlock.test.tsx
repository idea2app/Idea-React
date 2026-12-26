import assert from 'node:assert/strict';
import { it } from 'node:test';

import python from '@shikijs/langs/python';
import vitesseDark from '@shikijs/themes/vitesse-dark';
import vitesseLight from '@shikijs/themes/vitesse-light';
import { render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';

import { CodeBlock, highlighter } from '../../source/Extension/CodeBlock';

it('emits both highlight palettes with dynamic inline token colors', () => {
    const code = 'const answer: number = 42;';
    const { container } = render(
        <CodeBlock language="typescript" className="custom" aria-label="Example">
            {code}
        </CodeBlock>
    );
    const block = screen.getByLabelText('Example');
    const tokens = [...container.querySelectorAll<HTMLSpanElement>('span[style]')];

    assert.equal(block.tagName, 'PRE');
    assert.ok(block.classList.contains('custom'));
    assert.equal(block.textContent, code);
    assert.ok(tokens.length > 0);
    assert.ok(tokens.every(token => token.style.getPropertyValue('--shiki-light')));
    assert.ok(tokens.every(token => token.style.getPropertyValue('--shiki-dark')));
    assert.ok(
        tokens.every(token =>
            token
                .getAttribute('style')
                ?.includes('color:light-dark(var(--shiki-light),var(--shiki-dark))')
        )
    );
    assert.ok(
        tokens.some(
            token =>
                token.style.getPropertyValue('--shiki-light') !==
                token.style.getPropertyValue('--shiki-dark')
        )
    );
});

it('preserves React child serialization and escapes code markup', () => {
    const { container, rerender } = render(
        <CodeBlock language="tsx">
            <button type="button">Example</button>
        </CodeBlock>
    );
    assert.match(container.textContent!, /<button type="button">/);
    assert.equal(container.querySelector('button'), null);

    rerender(<CodeBlock language="jsx">{'<script>alert("example")</script>'}</CodeBlock>);

    assert.equal(container.querySelector('script'), null);
    assert.equal(container.textContent, '<script>alert("example")</script>');
});

it('highlights languages used by Markdown code fences', () => {
    for (const language of ['text', 'css', 'html', 'json', 'sh']) {
        const { container, unmount } = render(
            <CodeBlock language={language}>const value = 42;</CodeBlock>
        );
        assert.equal(container.querySelector('code')?.textContent, 'const value = 42;');
        unmount();
    }
});

it('highlights YAML, Markdown and MDX without additional registration', () => {
    for (const [language, code] of [
        ['yaml', 'name: Idea React'],
        ['yml', 'name: Idea React'],
        ['markdown', 'Hello **world**'],
        ['md', 'Hello **world**'],
        ['mdx', '<Button disabled={true}>Example</Button>']
    ]) {
        const { container, unmount } = render(<CodeBlock language={language}>{code}</CodeBlock>);

        assert.equal(container.querySelector('code')?.textContent, code);
        assert.ok(container.querySelectorAll('span[style]').length > 1);
        unmount();
    }
    assert.throws(
        () => renderToStaticMarkup(<CodeBlock language="csv">name,value</CodeBlock>),
        /csv/
    );
});

it('uses externally registered languages and themes in server and client rendering', () => {
    const code = 'def greet(): return "hello"';

    highlighter.loadLanguageSync(python);
    highlighter.loadThemeSync(vitesseLight, vitesseDark);

    const first = renderToStaticMarkup(
        <CodeBlock language="python" themes={{ light: 'vitesse-light', dark: 'vitesse-dark' }}>
            {code}
        </CodeBlock>
    );
    const defaults = renderToStaticMarkup(<CodeBlock language="python">{code}</CodeBlock>);
    const { container } = render(
        <CodeBlock language="python" themes={{ light: 'vitesse-light', dark: 'vitesse-dark' }}>
            {code}
        </CodeBlock>
    );
    assert.match(first, />def<\/span>/);
    assert.match(first, /--shiki-light:/);
    assert.match(first, /--shiki-dark:/);
    assert.notEqual(first, defaults);
    assert.equal(container.innerHTML, first);
    assert.equal(container.querySelector('pre')?.hasAttribute('themes'), false);
});

it('rejects unregistered theme names', () => {
    assert.throws(
        () =>
            renderToStaticMarkup(
                <CodeBlock language="text" themes={{ light: 'unregistered-theme' }}>
                    Example
                </CodeBlock>
            ),
        /unregistered-theme/
    );
});

it('renders an optional code header', () => {
    const { container } = render(
        <CodeBlock language="tsx" header={<a href="https://example.com/source.tsx">source.tsx</a>}>
            const value = 1;
        </CodeBlock>
    );
    assert.equal(
        screen.getByRole('link', { name: 'source.tsx' }).getAttribute('href'),
        'https://example.com/source.tsx'
    );
    assert.equal(container.querySelector('code')?.textContent, 'const value = 1;');
    assert.equal(container.querySelector('figure')?.className, 'm-0');
    assert.equal(container.querySelector('figcaption')?.classList.contains('border-bottom'), true);
    assert.equal(container.querySelector('figcaption')?.classList.contains('border'), false);
});
