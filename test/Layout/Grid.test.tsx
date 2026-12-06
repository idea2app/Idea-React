import assert from 'node:assert/strict';
import { it } from 'node:test';

import { render } from '@testing-library/react';
import { createRef } from 'react';

import { Grid, GridItem } from '../../source/Layout/CSSGrid';
import { Col, Container, Row } from '../../source/Layout/Grid';

it('preserves component names in serialized documentation examples', () => {
    assert.equal(Container.displayName, 'Container');
    assert.equal(Row.displayName, 'Row');
    assert.equal(Col.displayName, 'Col');
});

it('renders an equal-width column from a breakpoint', () => {
    const { container } = render(
        <Row>
            <Col sm>Equal</Col>
        </Row>
    );
    assert.equal(container.querySelector('.row > div')?.className, 'sm:col');
});

it('uses xs to set base column widths', () => {
    const { container } = render(
        <Row>
            <Col xs>Equal</Col>
            <Col xs="auto">Natural</Col>
        </Row>
    );
    assert.deepEqual(
        [...container.querySelectorAll('.row > div')].map(column => column.className),
        ['col', 'col-auto']
    );
});

it('supports responsive column spans, offsets, and ordering', () => {
    const { container } = render(
        <Row>
            <Col
                xs={{ span: 6, order: 'last' }}
                sm={{ offset: 2, order: 'first' }}
                md={{ span: 'auto', offset: 1, order: 3 }}
                lg={{ span: true }}
                xl={{ span: 5 }}
                {...{ '2xl': { span: 4, offset: 0, order: 0 } }}
            >
                Responsive
            </Col>
        </Row>
    );
    assert.equal(
        container.querySelector('.row > div')?.className,
        'col-6 order-last sm:offset-2 sm:order-first md:col-auto md:offset-1 md:order-3 lg:col xl:col-5 2xl:col-4 2xl:offset-0 2xl:order-0'
    );
});

it('keeps auto-layout columns when only offset or order is specified', () => {
    const { container } = render(
        <Row>
            <Col md={{ offset: 2 }} />
            <Col lg={{ order: 'first' }} />
        </Row>
    );
    assert.deepEqual(
        [...container.querySelectorAll('.row > div')].map(column => column.className),
        ['col md:offset-2', 'col lg:order-first']
    );
});

it('uses Bootstrap 6 container, row, and responsive column classes', () => {
    const { container, rerender } = render(
        <Container className="custom" fluid>
            <Row>
                <Col>Auto</Col>
                <Col xs={12} lg={7}>
                    Main
                </Col>
            </Row>
        </Container>
    );
    const root = container.firstElementChild as HTMLElement;

    assert.equal(root.className, 'container-fluid custom');
    assert.equal(root.firstElementChild?.className, 'row');
    assert.deepEqual(
        [...root.querySelectorAll('.row > div')].map(column => column.className),
        ['col', 'col-12 lg:col-7']
    );
    rerender(<Container fluid="lg" />);

    assert.equal((container.firstElementChild as HTMLElement).className, 'lg:container');

    rerender(<Container fluid={false} />);

    assert.equal((container.firstElementChild as HTMLElement).className, 'container');
});

it('sets row columns from xs and breakpoint props', () => {
    const { container } = render(
        <Row xs={1} sm={2} md="auto" className="g-4">
            <Col>One</Col>
        </Row>
    );
    assert.equal(
        container.firstElementChild?.className,
        'row row-cols-1 sm:row-cols-2 md:row-cols-auto g-4'
    );
});

it('preserves gutter utilities and spans on nested rows', () => {
    const { container } = render(
        <Row className="gx-4 gy-3 md:g-0">
            <Col xs={8}>
                <Row className="g-3">
                    <Col xs={6} />
                    <Col xs={6} />
                </Row>
            </Col>
            <Col xs={4} />
        </Row>
    );
    const outer = container.firstElementChild;
    const inner = outer?.firstElementChild?.firstElementChild;

    assert.equal(outer?.className, 'row gx-4 gy-3 md:g-0');
    assert.deepEqual(
        [...outer!.children].map(column => column.className),
        ['col-8', 'col-4']
    );
    assert.equal(inner?.className, 'row g-3');
    assert.deepEqual(
        [...inner!.children].map(column => column.className),
        ['col-6', 'col-6']
    );
});

it('sets grid variables and forwards element props and refs', () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(
        <Grid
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
        <Grid>
            <GridItem xs={{ span: 6, start: 2 }} md={4} lg={{ start: 3 }} />
            <GridItem>Auto</GridItem>
        </Grid>
    );
    const [item, auto] = container.firstElementChild!.children;

    assert.equal(item.className, 'g-col-6 g-start-2 md:g-col-4 lg:g-start-3');
    assert.equal(auto.className, '');
});

it('applies grid utility options at their requested breakpoints', () => {
    const { container } = render(
        <Grid
            tracks={{ xs: 3, md: 4, lg: 'subgrid' }}
            flow={{ xs: 'row', lg: 'dense' }}
            placeItems={{ xs: 'start', md: 'center' }}
            fill={{ md: true }}
        >
            <GridItem fill={{ xs: true, md: true }} />
        </Grid>
    );
    const grid = container.firstElementChild!;

    assert.equal(
        grid.className,
        'grid grid-cols-3 md:grid-cols-4 lg:grid-cols-subgrid grid-auto-flow-row lg:grid-auto-flow-dense place-items-start md:place-items-center md:grid-cols-fill'
    );
    assert.equal(grid.firstElementChild?.className, 'grid-cols-fill md:grid-cols-fill');
});
