import assert from 'node:assert/strict';
import { it, mock } from 'node:test';

import { act, fireEvent, render, screen } from '@testing-library/react';

import { Collapse, CollapseToggle } from '../../source/Base/Collapse';

it('keeps multiple triggers and multiple horizontal targets synchronized', () => {
    render(
        <>
            <CollapseToggle target=".panels">Both</CollapseToggle>
            <CollapseToggle target="#first" href="#first">
                First
            </CollapseToggle>
            <Collapse id="first" className="panels" horizontal>
                First panel
            </Collapse>
            <Collapse id="second" className="panels">
                Second panel
            </Collapse>
        </>
    );
    const both = screen.getByRole('button', { name: 'Both' });
    const first = screen.getByRole('button', { name: 'First' });

    assert.equal(both.getAttribute('aria-expanded'), 'false');
    assert.equal(both.getAttribute('aria-controls'), 'first second');
    assert.equal(screen.getByText('First panel').className, 'collapse collapse-horizontal panels');

    fireEvent.click(both);

    assert.equal(both.getAttribute('aria-expanded'), 'true');
    assert.equal(first.getAttribute('aria-expanded'), 'true');
    assert.match(screen.getByText('Second panel').className, /show/);

    fireEvent.click(first);

    assert.equal(first.getAttribute('aria-expanded'), 'false');
    assert.equal(both.getAttribute('aria-expanded'), 'true');
});

it('supports controlled open state, change callbacks, cancellation and parent exclusivity', () => {
    const onOpenChange = mock.fn();

    const { rerender } = render(
        <>
            <CollapseToggle target="#controlled">Toggle controlled</CollapseToggle>
            <Collapse id="controlled" open={false} onOpenChange={onOpenChange}>
                Controlled
            </Collapse>
        </>
    );
    fireEvent.click(screen.getByRole('button'));

    assert.equal(onOpenChange.mock.calls[0].arguments[0], true);
    assert.equal(screen.getByText('Controlled').className, 'collapse');

    rerender(
        <div id="group">
            <CollapseToggle target="#one">One</CollapseToggle>
            <CollapseToggle target="#two">Two</CollapseToggle>
            <Collapse id="one" parent="#group" defaultOpen>
                Panel one
            </Collapse>
            <Collapse id="two" parent="#group">
                Panel two
            </Collapse>
        </div>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Two' }));

    assert.equal(screen.getByText('Panel one').className, 'collapse');
    assert.equal(screen.getByText('Panel two').className, 'collapse show');
    assert.equal(
        screen.getByRole('button', { name: 'One' }).getAttribute('aria-expanded'),
        'false'
    );
});

it('cancels controlled changes before rendering and waits for completion events', () => {
    const show = mock.fn((event: Event) => event.preventDefault());
    const shown = mock.fn();
    const hidden = mock.fn();
    const { rerender } = render(
        <Collapse open={false} onShow={show} onShown={shown} onHidden={hidden}>
            Panel
        </Collapse>
    );
    const panel = screen.getByText('Panel');
    panel.style.transitionDuration = '1s';
    panel.style.transitionDelay = '0s';
    rerender(
        <Collapse open onShow={show} onShown={shown} onHidden={hidden}>
            Panel
        </Collapse>
    );

    assert.equal(panel.classList.contains('show'), false);
    assert.equal(show.mock.calls[0].arguments[0].target, panel);

    rerender(
        <Collapse open={false} onShown={shown} onHidden={hidden}>
            Panel
        </Collapse>
    );
    rerender(
        <Collapse open onShown={shown} onHidden={hidden}>
            Panel
        </Collapse>
    );

    assert.equal(panel.classList.contains('show'), true);
    assert.equal(shown.mock.callCount(), 0);
    fireEvent.transitionEnd(panel);
    assert.equal(shown.mock.callCount(), 1);

    rerender(
        <Collapse open={false} onShown={shown} onHidden={hidden}>
            Panel
        </Collapse>
    );
    assert.equal(hidden.mock.callCount(), 0);
    fireEvent.transitionEnd(panel);
    assert.equal(hidden.mock.callCount(), 1);
});

it('does not notify a canceled uncontrolled change or complete an interrupted transition', () => {
    const shown = mock.fn();
    const hidden = mock.fn();
    const changed = mock.fn();
    const { rerender, unmount } = render(
        <>
            <CollapseToggle target="#events">Toggle</CollapseToggle>
            <Collapse id="events" onShow={event => event.preventDefault()} onOpenChange={changed}>
                Panel
            </Collapse>
        </>
    );
    const panel = screen.getByText('Panel');
    const toggle = screen.getByRole('button');
    fireEvent.click(toggle);
    assert.equal(changed.mock.callCount(), 0);

    rerender(
        <>
            <CollapseToggle target="#events">Toggle</CollapseToggle>
            <Collapse id="events" onShown={shown} onHidden={hidden} onOpenChange={changed}>
                Panel
            </Collapse>
        </>
    );
    panel.style.transitionDuration = '1s';
    panel.style.transitionDelay = '0s';
    fireEvent.click(toggle);
    fireEvent.click(toggle);
    fireEvent.transitionEnd(panel);

    assert.equal(shown.mock.callCount(), 0);
    assert.equal(hidden.mock.callCount(), 1);
    fireEvent.click(toggle);
    unmount();
    fireEvent.transitionEnd(panel);
    assert.equal(shown.mock.callCount(), 0);
});

it('allows consumer click cancellation and releases document listeners on unmount', () => {
    const onOpenChange = mock.fn();

    const { unmount } = render(
        <>
            <CollapseToggle target="#cancelled" onClick={event => event.preventDefault()}>
                Cancelled
            </CollapseToggle>
            <Collapse id="cancelled" onOpenChange={onOpenChange}>
                Panel
            </Collapse>
        </>
    );
    fireEvent.click(screen.getByRole('button'));

    assert.equal(onOpenChange.mock.callCount(), 0);

    unmount();
    document.dispatchEvent(new Event('idea-react:collapse-change'));

    assert.equal(onOpenChange.mock.callCount(), 0);
});

it('does not group unrelated panels when the parent selector matches no container', () => {
    render(
        <>
            <Collapse id="outside-one" parent="#not-present" defaultOpen>
                Outside one
            </Collapse>
            <Collapse id="outside-two" parent="#not-present" defaultOpen>
                Outside two
            </Collapse>
        </>
    );
    assert.equal(screen.getByText('Outside one').className, 'collapse show');
    assert.equal(screen.getByText('Outside two').className, 'collapse show');
});

it('opens an opted-in hash target and supports instant transitions', () => {
    window.history.replaceState(null, '', '#hash-collapse');
    const changed = mock.fn();
    const { unmount } = render(
        <Collapse id="hash-collapse" hash instant onOpenChange={changed}>
            Hash panel
        </Collapse>
    );

    assert.equal(screen.getByText('Hash panel').className, 'collapse collapse-instant show');
    assert.equal(changed.mock.callCount(), 1);

    unmount();
    window.history.replaceState(null, '', '#other');
    fireEvent(window, new Event('hashchange'));

    assert.equal(changed.mock.callCount(), 1);
    window.history.replaceState(null, '', window.location.pathname);
});

it('does not open a collapse from a hash unless it opts in', () => {
    window.history.replaceState(null, '', '#plain-collapse');
    render(<Collapse id="plain-collapse">Plain panel</Collapse>);

    assert.equal(screen.getByText('Plain panel').className, 'collapse');

    window.history.replaceState(null, '', window.location.pathname);
});

it('waits for the transition before scrolling and cancels stale hash targets', t => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const scroll = t.mock.method(HTMLElement.prototype, 'scrollIntoView', () => undefined);
    window.history.replaceState(null, '', '#animated-collapse');
    render(
        <Collapse id="animated-collapse" style={{ transitionDuration: '0.1s' }} hash>
            Animated panel
        </Collapse>
    );

    assert.equal(scroll.mock.callCount(), 0);

    window.history.replaceState(null, '', '#other');
    fireEvent(window, new Event('hashchange'));
    act(() => t.mock.timers.tick(200));

    assert.equal(scroll.mock.callCount(), 0);

    window.history.replaceState(null, '', '#animated-collapse');
    fireEvent(window, new Event('hashchange'));

    assert.equal(scroll.mock.callCount(), 1);
    window.history.replaceState(null, '', window.location.pathname);
});
