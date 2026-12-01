import assert from 'node:assert/strict';
import { it, mock } from 'node:test';

import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { Tab, TabLifecycleEvent, Tabs } from '../../source/Base/Tab';

const tabs = [
    <Tab key="home" eventKey="home" label="Home">
        Home panel
    </Tab>,
    <Tab key="profile" eventKey="profile" label="Profile">
        Profile panel
    </Tab>,
    <Tab key="disabled" eventKey="disabled" label="Disabled" disabled>
        Disabled panel
    </Tab>,
    <Tab key="contact" eventKey="contact" label="Contact">
        Contact panel
    </Tab>
];

it('renders tab semantics safely during server-side rendering', () => {
    const markup = renderToStaticMarkup(<Tabs id="server-tabs">{tabs}</Tabs>);

    assert.match(markup, /role="tablist"/);
    assert.match(markup, /role="tabpanel"/);
});

it('activates only opted-in, enabled tab panes on initial hash and hash changes', () => {
    window.history.replaceState(null, '', '#hash-tabs-panel-profile');
    const onChange = mock.fn();
    const { unmount } = render(
        <Tabs id="hash-tabs" onChange={onChange}>
            <Tab eventKey="home" label="Home" hash>
                Home panel
            </Tab>
            <Tab eventKey="profile" label="Profile" hash>
                Profile panel
            </Tab>
            <Tab eventKey="disabled" label="Disabled" hash disabled>
                Disabled panel
            </Tab>
        </Tabs>
    );

    assert.equal(
        screen.getByRole('tab', { name: 'Profile' }).getAttribute('aria-selected'),
        'true'
    );

    window.history.replaceState(null, '', '#hash-tabs-panel-disabled');
    fireEvent(window, new Event('hashchange'));

    assert.equal(
        screen.getByRole('tab', { name: 'Profile' }).getAttribute('aria-selected'),
        'true'
    );

    window.history.replaceState(null, '', '#hash-tabs-panel-home');
    fireEvent(window, new Event('hashchange'));

    assert.equal(screen.getByRole('tab', { name: 'Home' }).getAttribute('aria-selected'), 'true');

    unmount();
    window.history.replaceState(null, '', '#hash-tabs-panel-profile');
    fireEvent(window, new Event('hashchange'));

    assert.equal(onChange.mock.callCount(), 2);
    window.history.replaceState(null, '', window.location.pathname);
});

it('matches encoded tab panel IDs in URL fragments', () => {
    window.history.replaceState(null, '', '#encoded-panel-spaced%2520key');
    render(
        <Tabs id="encoded">
            <Tab eventKey="first" label="First">
                First
            </Tab>
            <Tab eventKey="spaced key" label="Second" hash>
                Second
            </Tab>
        </Tabs>
    );

    assert.equal(screen.getByRole('tab', { name: 'Second' }).getAttribute('aria-selected'), 'true');

    window.history.replaceState(null, '', window.location.pathname);
});

it('forwards Nav styling to the tablist without leaking props onto the wrapper', () => {
    const { container, rerender } = render(
        <Tabs id="nav-props" variant="pills" vertical fill justified cardHeader navbar>
            {tabs}
        </Tabs>
    );
    const tablist = screen.getByRole('tablist');

    for (const name of [
        'navbar-nav',
        'nav-pills',
        'nav-pills-vertical',
        'nav-fill',
        'nav-justified'
    ])
        assert.ok(tablist.classList.contains(name), name);
    assert.equal(tablist.getAttribute('aria-orientation'), 'vertical');
    for (const name of ['vertical', 'fill', 'justified', 'cardHeader', 'navbar'])
        assert.equal(container.firstElementChild?.hasAttribute(name), false);

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Home' }), { key: 'ArrowDown' });

    assert.equal(
        screen.getByRole('tab', { name: 'Profile' }).getAttribute('aria-selected'),
        'true'
    );

    rerender(
        <Tabs id="nav-props" orientation="horizontal" cardHeader vertical>
            {tabs}
        </Tabs>
    );

    assert.ok(tablist.classList.contains('card-header-tabs'));
    assert.equal(tablist.classList.contains('flex-column'), false);
    assert.equal(tablist.getAttribute('aria-orientation'), 'horizontal');
});

it('keeps Nav-only styling off the list-group variant', () => {
    render(
        <Tabs id="list-layout" variant="list-group" fill justified cardHeader navbar>
            {tabs}
        </Tabs>
    );
    const tablist = screen.getByRole('tablist');

    assert.equal(tablist.className, 'list-group');
    for (const name of ['as', 'fill', 'justified', 'cardHeader', 'navbar'])
        assert.equal(tablist.hasAttribute(name), false);
});

it('activates tabs with clicks and keyboard while maintaining the tab-panel relationship', () => {
    const onChange = mock.fn();
    render(
        <Tabs id="account-tabs" onChange={onChange}>
            {tabs}
        </Tabs>
    );
    const home = screen.getByRole('tab', { name: 'Home' });
    const profile = screen.getByRole('tab', { name: 'Profile' });

    assert.equal(home.getAttribute('aria-controls'), 'account-tabs-panel-home');
    assert.equal(screen.getByRole('tabpanel', { name: 'Home' }).hidden, false);

    fireEvent.keyDown(home, { key: 'ArrowRight' });

    assert.equal(profile.getAttribute('aria-selected'), 'true');
    assert.equal(screen.getByRole('tabpanel', { name: 'Profile' }).hidden, false);
    assert.equal(onChange.mock.calls[0].arguments[0], 'profile');
});

it('skips disabled tabs and supports vertical, Home, and End keyboard navigation', () => {
    render(
        <Tabs id="settings-tabs" variant="pills" orientation="vertical">
            {tabs}
        </Tabs>
    );
    const home = screen.getByRole('tab', { name: 'Home' });

    assert.equal(screen.getByRole('tablist').getAttribute('aria-orientation'), 'vertical');
    assert.ok(screen.getByRole('tablist').className.includes('nav-pills-vertical'));

    fireEvent.keyDown(home, { key: 'ArrowDown' });

    assert.equal(
        screen.getByRole('tab', { name: 'Profile' }).getAttribute('aria-selected'),
        'true'
    );
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Profile' }), { key: 'End' });

    assert.equal(
        screen.getByRole('tab', { name: 'Contact' }).getAttribute('aria-selected'),
        'true'
    );
    assert.equal(
        (screen.getByRole('tab', { name: 'Disabled' }) as HTMLButtonElement).disabled,
        true
    );
});

it('supports list-group styling, instant panes, and controlled selection', () => {
    const onChange = mock.fn();
    const { rerender } = render(
        <Tabs
            id="controlled-tabs"
            variant="list-group"
            fade={false}
            activeKey="home"
            onChange={onChange}
        >
            {tabs}
        </Tabs>
    );
    const home = screen.getByRole('tab', { name: 'Home' });

    assert.ok(home.className.includes('list-group-item'));
    assert.ok(
        screen.getByRole('tabpanel', { name: 'Home' }).className.includes('tab-pane-instant')
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Contact' }));

    assert.equal(onChange.mock.calls[0].arguments[0], 'contact');
    assert.equal(screen.getByRole('tab', { name: 'Home' }).getAttribute('aria-selected'), 'true');

    rerender(
        <Tabs id="controlled-tabs" variant="list-group" fade={false} activeKey="contact">
            {tabs}
        </Tabs>
    );
    assert.equal(screen.getByRole('tabpanel', { name: 'Contact' }).hidden, false);
});

it('emits ordered, cancelable tab events with related targets and waits for the incoming pane', () => {
    const events: string[] = [];
    const shown = mock.fn();
    const hide = mock.fn((event: Event) => {
        events.push('hide');
        event.preventDefault();
    });
    const show = mock.fn(() => events.push('show'));
    const hidden = mock.fn((_event: TabLifecycleEvent) => events.push('hidden'));
    const { rerender } = render(
        <Tabs id="event-tabs" onHide={hide} onShow={show} onHidden={hidden} onShown={shown}>
            {tabs}
        </Tabs>
    );
    const home = screen.getByRole('tab', { name: 'Home' });
    const profile = screen.getByRole('tab', { name: 'Profile' });
    fireEvent.click(profile);

    assert.deepEqual(events, ['hide', 'show']);
    assert.equal(hide.mock.calls[0].arguments[0].target, home);
    assert.equal(home.getAttribute('aria-selected'), 'true');

    events.length = 0;
    rerender(
        <Tabs id="event-tabs" onShow={show} onHidden={hidden} onShown={shown}>
            {tabs}
        </Tabs>
    );
    const pane = document.getElementById('event-tabs-panel-profile')!;
    pane.style.transitionDuration = '1s';
    pane.style.transitionDelay = '0s';
    fireEvent.click(profile);

    assert.deepEqual(events, ['show', 'hidden']);
    assert.equal(hidden.mock.calls[0].arguments[0].target, home);
    assert.equal(shown.mock.callCount(), 0);
    fireEvent.transitionEnd(pane);
    assert.equal(shown.mock.calls[0].arguments[0].target, profile);
    assert.equal(shown.mock.calls[0].arguments[0].relatedTarget, home);
});

it('retains the active controlled tab when a prop-driven show is canceled', () => {
    const show = mock.fn((event: Event) => event.preventDefault());
    const { rerender } = render(
        <Tabs id="controlled-events" activeKey="home" onShow={show}>
            {tabs}
        </Tabs>
    );
    rerender(
        <Tabs id="controlled-events" activeKey="profile" onShow={show}>
            {tabs}
        </Tabs>
    );

    assert.equal(show.mock.callCount(), 1);
    assert.equal(screen.getByRole('tab', { name: 'Home' }).getAttribute('aria-selected'), 'true');
});

it('preserves panel props, refs and rich children without leaking tab metadata', () => {
    const ref = createRef<HTMLDivElement>();
    render(
        <Tabs id="composed" defaultActiveKey="second">
            {false}
            {'\n'}
            <Tab eventKey="first" label={<strong>First</strong>}>
                First panel
            </Tab>
            <Tab ref={ref} eventKey="second" label="Second" className="custom" data-example="panel">
                <a href="/details">Details</a>
            </Tab>
            {null}
        </Tabs>
    );
    const panel = screen.getByRole('tabpanel', { name: 'Second' });

    assert.equal(ref.current, panel);
    assert.ok(panel.classList.contains('custom'));
    assert.ok(panel.classList.contains('tab-pane'));
    assert.equal(panel.getAttribute('data-example'), 'panel');
    assert.equal(panel.getAttribute('eventKey'), null);
    assert.equal(panel.getAttribute('label'), null);
    assert.equal(screen.getByRole('link', { name: 'Details' }).getAttribute('href'), '/details');

    fireEvent.click(screen.getByText('First'));

    assert.equal(screen.getByRole('tabpanel', { name: 'First' }).hidden, false);
});

it('updates selection from changing children and falls back when the active tab is removed', () => {
    const { rerender } = render(<Tabs id="dynamic">{tabs}</Tabs>);

    fireEvent.click(screen.getByRole('tab', { name: 'Profile' }));

    assert.equal(screen.getByRole('tabpanel', { name: 'Profile' }).hidden, false);

    rerender(
        <Tabs id="dynamic">
            <Tab eventKey="contact" label="Contact">
                Updated contact
            </Tab>
        </Tabs>
    );
    assert.equal(
        screen.getByRole('tab', { name: 'Contact' }).getAttribute('aria-selected'),
        'true'
    );
    assert.equal(screen.getByRole('tabpanel').textContent, 'Updated contact');
});

it('honors canceled clicks and keyboard events before changing selection', () => {
    const preventDefault = (event: { preventDefault(): void }) => event.preventDefault();
    const changed = mock.fn();
    render(
        <Tabs id="canceled" onChange={changed} onClick={preventDefault} onKeyDown={preventDefault}>
            {tabs}
        </Tabs>
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Profile' }));
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Home' }), { key: 'End' });

    assert.equal(changed.mock.callCount(), 0);
    assert.equal(screen.getByRole('tab', { name: 'Home' }).getAttribute('aria-selected'), 'true');
});

it('handles empty or fully disabled children without activating a panel', () => {
    const { rerender } = render(<Tabs id="empty" />);

    assert.equal(screen.queryAllByRole('tab').length, 0);

    rerender(
        <Tabs id="empty">
            <Tab eventKey="disabled" label="Disabled" disabled>
                Unavailable
            </Tab>
        </Tabs>
    );
    assert.equal(screen.getByRole('tab').getAttribute('aria-selected'), 'false');
    assert.equal(screen.queryByRole('tabpanel'), null);
});

it('reports unsupported children instead of silently omitting content', () => {
    assert.throws(
        () =>
            renderToStaticMarkup(
                <Tabs id="invalid">
                    <div>Not a tab</div>
                </Tabs>
            ),
        /Tabs children must be Tab elements/
    );
});
