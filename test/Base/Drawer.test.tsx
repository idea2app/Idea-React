import assert from 'node:assert/strict';
import { it, mock } from 'node:test';

import { act, fireEvent, render, screen } from '@testing-library/react';
import Swipe from 'bootstrap/js/src/util/swipe.js';

import { Drawer, DrawerHeader, DrawerTitle } from '../../source/Base/Drawer';

it('renders a Bootstrap 6 drawer without dialog styles and dismisses from its close button', () => {
    const onDismiss = mock.fn();
    render(
        <Drawer title="Menu" placement="start" bodyClassName="mb-2" open onDismiss={onDismiss}>
            <p>Drawer content</p>
        </Drawer>
    );
    const drawer = screen.getByRole('dialog', { name: 'Menu' });

    assert.equal(drawer.className, 'drawer drawer-start');
    assert.equal(drawer.getAttribute('tabindex'), '-1');
    assert.equal((drawer as HTMLDialogElement).open, true);
    assert.equal(document.activeElement, drawer);
    assert.equal(screen.getByRole('heading', { name: 'Menu' }).className, 'drawer-title');
    assert.equal(screen.getByText('Drawer content').parentElement?.className, 'drawer-body mb-2');

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    assert.equal(onDismiss.mock.callCount(), 1);
    assert.equal((drawer as HTMLDialogElement).open, false);
});

it('dismisses only swipes toward the drawer edge from the header', t => {
    t.mock.method(Swipe, 'isSupported', () => true);
    const onDismiss = mock.fn();
    const { container } = render(
        <Drawer title="Swipe" placement="end" open onDismiss={onDismiss}>
            Body
        </Drawer>
    );
    const header = container.querySelector('.drawer-header')!;
    const body = screen.getByText('Body');

    fireEvent.pointerDown(body, { pointerType: 'touch', pointerId: 1, clientX: 0 });
    fireEvent.pointerUp(body, { pointerType: 'touch', pointerId: 1, clientX: 80 });
    fireEvent.pointerDown(header, { pointerType: 'touch', pointerId: 2, clientX: 80 });
    fireEvent.pointerUp(header, { pointerType: 'touch', pointerId: 2, clientX: 0 });

    assert.equal(onDismiss.mock.callCount(), 0);

    fireEvent.pointerDown(header, { pointerType: 'touch', pointerId: 3, clientX: 0 });
    fireEvent.pointerUp(header, { pointerType: 'touch', pointerId: 3, clientX: 80 });

    assert.equal(onDismiss.mock.callCount(), 1);
    assert.equal(container.querySelector('dialog')?.open, false);
});

it('uses RTL and vertical placement when determining the dismiss direction', t => {
    t.mock.method(Swipe, 'isSupported', () => true);
    const onDismiss = mock.fn();
    const first = render(
        <Drawer
            title="RTL"
            placement="end"
            style={{ direction: 'rtl' }}
            open
            onDismiss={onDismiss}
        />
    );
    const header = first.container.querySelector('.drawer-header')!;

    fireEvent.pointerDown(header, { pointerType: 'touch', pointerId: 1, clientX: 80 });
    fireEvent.pointerUp(header, { pointerType: 'touch', pointerId: 1, clientX: 0 });

    assert.equal(onDismiss.mock.callCount(), 1);

    first.unmount();

    const second = render(<Drawer title="Bottom" placement="bottom" open onDismiss={onDismiss} />);
    const bottomHeader = second.container.querySelector('.drawer-header')!;

    fireEvent.pointerDown(bottomHeader, { pointerType: 'touch', pointerId: 2, clientY: 0 });
    fireEvent.pointerUp(bottomHeader, { pointerType: 'touch', pointerId: 2, clientY: 80 });

    assert.equal(onDismiss.mock.callCount(), 2);
});

it('supports sheet, translucent, instant and fullscreen drawer shapes', () => {
    render(<Drawer title="Sheet" animation="instant" sheet translucent fullscreen open />);

    const drawer = screen.getByRole('dialog', { name: 'Sheet' });

    assert.equal(
        drawer.className,
        'drawer drawer-end drawer-sheet drawer-translucent drawer-instant drawer-fullscreen'
    );
});

it('forwards drawer lifecycle events and respects a canceled dismissal', () => {
    const hide = mock.fn((event: Event) => event.preventDefault());
    const dismiss = mock.fn();
    const { container } = render(
        <Drawer open title="Details" onHide={hide} onDismiss={dismiss}>
            Content
        </Drawer>
    );
    const element = container.querySelector('dialog')!;
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    assert.equal(element.open, true);
    assert.equal(hide.mock.calls[0].arguments[0].type, 'hide.bs.drawer');
    assert.equal(dismiss.mock.callCount(), 0);
});

it('switches responsive drawers between inline content and a closed mobile panel', t => {
    let matches = true;
    let listener: (() => unknown) | undefined;

    const remove = mock.fn();
    t.mock.method(window, 'matchMedia', () => ({
        get matches() {
            return matches;
        },
        addEventListener: (_type: string, callback: () => unknown) => {
            listener = callback;
        },
        removeEventListener: remove
    }));
    const { container, unmount } = render(<Drawer title="Responsive" responsive="lg" />);
    const drawer = container.querySelector('dialog')!;

    assert.equal(drawer.className, 'lg:drawer drawer-end');
    assert.equal(drawer.open, false);

    matches = false;
    act(() => listener?.());

    assert.equal(drawer.open, false);

    unmount();

    assert.equal(remove.mock.callCount(), 1);
});

it('keeps an open modal drawer when responsive dismissal is canceled', t => {
    let matches = false;
    let listener: (() => unknown) | undefined;
    t.mock.method(window, 'matchMedia', () => ({
        get matches() {
            return matches;
        },
        addEventListener: (_type: string, callback: () => unknown) => {
            listener = callback;
        },
        removeEventListener: () => undefined
    }));
    const hide = mock.fn((event: Event) => event.preventDefault());
    const { container, rerender } = render(
        <Drawer title="Responsive" responsive="lg" open onHide={hide} />
    );
    const element = container.querySelector('dialog')!;
    matches = true;
    act(() => listener?.());

    assert.equal(hide.mock.callCount(), 1);
    assert.equal(element.open, true);

    const hidden = mock.fn();
    rerender(<Drawer title="Responsive" responsive="lg" open onHidden={hidden} />);
    act(() => listener?.());
    assert.equal(element.open, false);
    fireEvent(element, new Event('close'));

    assert.equal(hidden.mock.callCount(), 1);
    assert.equal(element.open, false);

    matches = false;
    act(() => listener?.());

    assert.equal(element.open, true);
});

it('renders exported drawer header and title parts', () => {
    render(
        <DrawerHeader className="custom">
            <DrawerTitle>Title</DrawerTitle>
        </DrawerHeader>
    );
    assert.equal(screen.getByRole('heading', { name: 'Title' }).className, 'drawer-title');
    assert.equal(screen.getByText('Title').parentElement?.className, 'drawer-header custom');
});

it('supports a dark color mode and footer content', () => {
    render(
        <Drawer title="Menu" theme="dark" footer={<button type="button">Done</button>} open>
            Content
        </Drawer>
    );
    const drawer = screen.getByRole('dialog', { name: 'Menu' });

    assert.equal(drawer.dataset.bsTheme, 'dark');
    assert.equal(
        screen.getByRole('button', { name: 'Done' }).parentElement?.className,
        'drawer-footer'
    );
});

it('supports scrolling with or without a modal backdrop', t => {
    const show = t.mock.method(HTMLDialogElement.prototype, 'show');
    const showModal = t.mock.method(HTMLDialogElement.prototype, 'showModal');
    const first = render(<Drawer title="Scrollable modal" scroll open />);

    assert.equal(showModal.mock.callCount(), 1);
    assert.equal(document.body.style.overflow, '');

    first.unmount();
    render(<Drawer title="Scrollable non-modal" backdrop={false} scroll open />);

    assert.equal(show.mock.callCount(), 1);
});

it('uses the shared backdrop override for modal drawers without a backdrop', () => {
    const { container } = render(<Drawer title="No backdrop" backdrop={false} open />);

    assert.ok(container.querySelector('dialog')?.classList.contains('dialog-no-backdrop'));
});
