import assert from 'node:assert/strict';
import { it } from 'node:test';

import { renderToStaticMarkup } from 'react-dom/server';

import { Stack, StackContainer } from '../../source/Helper/Stack';

it('renders a vertical stack by default and preserves layout attributes', () => {
    assert.equal(
        renderToStaticMarkup(
            <Stack gap={3} aria-label="Vertical items">
                <span>First</span>
                <span>Second</span>
            </Stack>
        ),
        '<div aria-label="Vertical items" class="vstack gap-3"><span>First</span><span>Second</span></div>'
    );
});

it('supports container-responsive directions without leaking options to the DOM', () => {
    assert.equal(
        renderToStaticMarkup(
            <StackContainer as="section">
                <Stack gap={2} responsive={{ sm: 'horizontal', lg: 'vertical' }} />
            </StackContainer>
        ),
        '<section class="stack-container"><div class="vstack gap-2 sm:hstack lg:vstack"></div></section>'
    );
});

it('supports horizontal layout and polymorphic root elements', () => {
    assert.equal(
        renderToStaticMarkup(
            <Stack as="section" direction="horizontal" gap={2}>
                <span>First</span>
                <span>Second</span>
            </Stack>
        ),
        '<section class="hstack gap-2"><span>First</span><span>Second</span></section>'
    );
});
