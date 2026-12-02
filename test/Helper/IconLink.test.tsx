import assert from 'node:assert/strict';
import { it } from 'node:test';

import { renderToStaticMarkup } from 'react-dom/server';

import { IconLink } from '../../source/Helper/IconLink';

it('renders a decorative icon before link text', () => {
    assert.equal(
        renderToStaticMarkup(
            <IconLink href="/docs" icon="box">
                Docs
            </IconLink>
        ),
        '<a href="/docs" class="icon-link"><span class="bi-box bi lh-1" aria-hidden="true"></span>Docs</a>'
    );
});

it('supports trailing icons, hover and polymorphic roots', () => {
    assert.equal(
        renderToStaticMarkup(
            <IconLink
                as="button"
                type="button"
                icon="arrow-right"
                iconPosition="end"
                hover
                className="custom"
            >
                Next
            </IconLink>
        ),
        '<button type="button" class="icon-link icon-link-hover custom">Next<span class="bi-arrow-right bi lh-1" aria-hidden="true"></span></button>'
    );
});

it('allows custom icon content without inserting an icon', () => {
    assert.equal(
        renderToStaticMarkup(
            <IconLink href="/docs">
                <span>Custom</span>
            </IconLink>
        ),
        '<a href="/docs" class="icon-link"><span>Custom</span></a>'
    );
});
