import assert from 'node:assert/strict';
import { it } from 'node:test';

import { render } from '@testing-library/react';
import { createRef } from 'react';

import { CSSGrid, CSSGridItem } from '../../source/Layout/CSSGrid';

it('sets grid variables and forwards element props and refs', () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(
        <CSSGrid
            ref={ref}
            as="section"
            aria-label="Grid"
            columns={3}
            rows={2}
            gap="1rem 2rem"
            style={{ color: 'red' }}
            className="custom"
        />
    );
    const grid = container.firstElementChild as HTMLElement;

    assert.equal(ref.current, grid);
    assert.equal(grid.tagName, 'SECTION');
    assert.equal(grid.className, 'grid custom');
    assert.equal(grid.getAttribute('aria-label'), 'Grid');
    assert.equal(grid.style.getPropertyValue('--bs-columns'), '3');
    assert.equal(grid.style.getPropertyValue('--bs-rows'), '2');
    assert.equal(grid.style.getPropertyValue('--bs-gap'), '1rem 2rem');
    assert.equal(grid.style.color, 'red');
});

it('sets responsive spans and starts without changing auto-sized items', () => {
    const { container } = render(
        <CSSGrid>
            <CSSGridItem xs={{ span: 6, start: 2 }} md={4} lg={{ start: 3 }} />
            <CSSGridItem>Auto</CSSGridItem>
        </CSSGrid>
    );
    const [item, auto] = container.firstElementChild!.children;

    assert.equal(item.className, 'g-col-6 g-start-2 md:g-col-4 lg:g-start-3');
    assert.equal(auto.className, '');
});
