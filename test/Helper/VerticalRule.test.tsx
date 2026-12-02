import assert from 'node:assert/strict';
import { it } from 'node:test';

import { renderToStaticMarkup } from 'react-dom/server';

import { VerticalRule } from '../../source/Helper/VerticalRule';

it('renders a vertical divider with forwarded attributes', () => {
    assert.equal(
        renderToStaticMarkup(<VerticalRule as="span" aria-hidden="true" className="custom" />),
        '<span aria-hidden="true" class="vr custom"></span>'
    );
});
