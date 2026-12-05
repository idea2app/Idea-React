import assert from 'node:assert/strict';
import { it } from 'node:test';

import { render, screen } from '@testing-library/react';
import { createRef } from 'react';

import { Prose } from '../../source/Content/Prose';

it('applies prose styling to a chosen element while forwarding its attributes and ref', () => {
    const ref = createRef<HTMLElement>();

    render(
        <Prose ref={ref} as="article" aria-label="Guide" className="custom">
            <p>Documentation content</p>
        </Prose>
    );

    const article = screen.getByRole('article', { name: 'Guide' });
    assert.equal(ref.current, article);
    assert.equal(article.className, 'prose custom');
    assert.equal(article.textContent, 'Documentation content');
});
