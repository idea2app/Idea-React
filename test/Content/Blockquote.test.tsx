import assert from 'node:assert/strict';
import { it } from 'node:test';

import { render } from '@testing-library/react';
import { createRef } from 'react';

import { Blockquote, BlockquoteFooter } from '../../source/Content/Blockquote';

it('preserves figure semantics, attributes, and refs for attributed quotes', () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(
        <Blockquote ref={ref} as="figure" className="text-center" aria-label="Quote">
            <blockquote>Quoted text</blockquote>
            <BlockquoteFooter>Author</BlockquoteFooter>
        </Blockquote>
    );
    const figure = container.firstElementChild as HTMLElement;

    assert.equal(ref.current, figure);
    assert.equal(figure.tagName, 'FIGURE');
    assert.equal(figure.className, 'blockquote text-center');
    assert.equal(figure.getAttribute('aria-label'), 'Quote');
    assert.equal(figure.querySelector('figcaption')?.className, 'blockquote-footer');
});
