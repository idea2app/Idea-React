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

it('sets the divider width while preserving other styles', () => {
    const markup = renderToStaticMarkup(<VerticalRule width="3px" style={{ color: 'red' }} />);

    assert.match(markup, /--bs-vr-border-width:3px/);
    assert.match(markup, /color:red/);
});

it('converts numeric divider widths to CSS lengths', () => {
    assert.match(renderToStaticMarkup(<VerticalRule width={3} />), /--bs-vr-border-width:3px/);
});
