import assert from 'node:assert/strict';
import { it } from 'node:test';

import { render } from '@testing-library/react';
import { createRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { Link } from '../../source/Helper/Link';

it('renders a decorative icon before link text', () => {
    assert.equal(
        renderToStaticMarkup(
            <Link href="/docs" icon="box">
                Docs
            </Link>
        ),
        '<a href="/docs" class="icon-link"><span class="bi-box bi lh-1" aria-hidden="true"></span>Docs</a>'
    );
});

it('supports trailing icons, hover and polymorphic roots', () => {
    assert.equal(
        renderToStaticMarkup(
            <Link
                as="button"
                type="button"
                icon="arrow-right"
                iconPosition="end"
                hover
                className="custom"
            >
                Next
            </Link>
        ),
        '<button type="button" class="icon-link icon-link-hover custom">Next<span class="bi-arrow-right bi lh-1" aria-hidden="true"></span></button>'
    );
});

it('allows custom content without inserting an icon', () => {
    assert.equal(
        renderToStaticMarkup(
            <Link href="/docs">
                <span>Custom</span>
            </Link>
        ),
        '<a href="/docs" class=""><span>Custom</span></a>'
    );
});

it('combines link utilities and preserves styles', () => {
    const markup = renderToStaticMarkup(
        <Link
            href="/docs"
            stretched
            theme="success"
            opacity={30}
            hoverOpacity={80}
            decoration="none"
            underline={{ color: 'success', opacity: 30, offset: 2, thickness: 1 }}
            hoverUnderline={{ opacity: 80, offset: 3, thickness: 2 }}
            linkColor="#198754"
            iconGap="1rem"
            iconSize="2em"
            iconTransition="transform 1s"
            iconTransform="translateX(1em)"
            iconUnderlineOffset=".5em"
            style={{ color: 'red' }}
        >
            Docs
        </Link>
    );

    assert.match(markup, /stretched-link theme-success link-30 hover:link-80 text-decoration-none/);
    assert.match(
        markup,
        /underline-success underline-opacity-30 underline-offset-2 underline-thickness-1/
    );
    assert.match(
        markup,
        /hover:underline-opacity-80 hover:underline-offset-3 hover:underline-thickness-2/
    );
    assert.match(markup, /--bs-icon-link-gap:1rem/);
    assert.match(markup, /--bs-link-color:#198754/);
    assert.match(markup, /--bs-icon-link-icon-size:2em/);
    assert.match(markup, /--bs-icon-link-icon-transition:transform 1s/);
    assert.match(markup, /--bs-icon-link-transform:translateX\(1em\)/);
    assert.match(markup, /--bs-icon-link-underline-offset:.5em/);
    assert.match(markup, /color:red/);
});

it('forwards refs for plain links', () => {
    const ref = createRef<HTMLAnchorElement>();
    const { getByRole } = render(
        <Link ref={ref} href="/docs">
            Docs
        </Link>
    );

    assert.equal(ref.current, getByRole('link'));
    assert.equal(ref.current?.className, '');
});

it('converts numeric icon dimensions to CSS lengths', () => {
    const markup = renderToStaticMarkup(<Link iconGap={2} iconSize={16} iconUnderlineOffset={1} />);

    assert.match(markup, /--bs-icon-link-gap:2px/);
    assert.match(markup, /--bs-icon-link-icon-size:16px/);
    assert.match(markup, /--bs-icon-link-underline-offset:1px/);
});
