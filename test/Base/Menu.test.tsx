import assert from 'node:assert/strict';
import { it, mock } from 'node:test';

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { Button } from '../../source/Base/Button';
import { ButtonGroup } from '../../source/Base/ButtonGroup';
import {
    Menu,
    MenuDivider,
    MenuHeader,
    MenuItem,
    MenuItemCheck,
    MenuItemContent,
    MenuItemDescription,
    MenuItemIcon,
    MenuPanel,
    MenuSubmenu,
    MenuText
} from '../../source/Base/Menu';

it('keeps split triggers inside a nested button group for adjoining border radii', () => {
    render(
        <ButtonGroup aria-label="Split action">
            <Button>Action</Button>
            <Menu label="Toggle menu" split>
                <MenuItem>Item</MenuItem>
            </Menu>
        </ButtonGroup>
    );
    const trigger = screen.getByRole('button', { name: 'Toggle menu' });

    assert.ok(trigger.classList.contains('menu-toggle-split'));
    assert.ok(trigger.parentElement?.classList.contains('btn-group'));
    assert.equal(trigger.parentElement?.parentElement, screen.getByRole('group'));

    fireEvent.click(trigger);

    assert.equal(trigger.getAttribute('aria-expanded'), 'true');
});

it('lets navigation triggers inherit navigation styles instead of button styling', () => {
    render(
        <Menu label="Products" nav>
            <MenuItem href="/products">All products</MenuItem>
        </Menu>
    );
    assert.equal(screen.getByRole('button', { name: 'Products' }).className, 'nav-link');
});

it('defaults to start alignment while honoring explicit alignment and placement', t => {
    const rect = (left: number, top: number, width: number, height: number) => ({
        left,
        top,
        width,
        height,
        right: left + width,
        bottom: top + height,
        x: left,
        y: top,
        toJSON: () => ({})
    });
    t.mock.getter(window, 'innerWidth', () => 1000);
    t.mock.getter(window, 'innerHeight', () => 800);
    t.mock.method(HTMLElement.prototype, 'getBoundingClientRect', function (this: HTMLElement) {
        return this.classList.contains('menu')
            ? rect(0, 0, 120, 80)
            : this.tagName === 'BUTTON'
              ? rect(200, 100, 60, 30)
              : rect(0, 0, 0, 0);
    });
    const { container, rerender } = render(
        <Menu label="Options">
            <MenuItem>Item</MenuItem>
        </Menu>
    );
    const panel = container.querySelector<HTMLElement>('.menu')!;

    assert.equal(panel.dataset.bsPlacement, 'bottom-start');

    fireEvent.click(screen.getByRole('button', { name: 'Options' }));

    assert.equal(panel.dataset.bsPlacement, 'bottom-start');
    assert.equal(panel.style.left, '200px');

    rerender(
        <Menu label="Options" align="end">
            <MenuItem>Item</MenuItem>
        </Menu>
    );
    assert.equal(panel.dataset.bsPlacement, 'bottom-end');
    assert.equal(panel.style.left, '140px');

    rerender(
        <Menu label="Options" align="end" placement="bottom-start">
            <MenuItem>Item</MenuItem>
        </Menu>
    );
    assert.equal(panel.dataset.bsPlacement, 'bottom-start');
    assert.equal(panel.style.left, '200px');
});

it('leaves Enter and Space activation to the native button without double toggling', () => {
    const onOpenChange = mock.fn();
    render(
        <Menu
            label="Keyboard activation"
            toggleProps={{ variant: 'link' }}
            onOpenChange={onOpenChange}
        >
            <MenuItem>Item</MenuItem>
        </Menu>
    );
    const trigger = screen.getByRole('button', { name: 'Keyboard activation' });

    assert.equal(fireEvent.keyDown(trigger, { key: 'Enter' }), true);
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');

    fireEvent.click(trigger, { detail: 0 });
    fireEvent.keyUp(trigger, { key: 'Enter' });

    assert.equal(trigger.getAttribute('aria-expanded'), 'true');

    fireEvent.keyDown(trigger, { key: ' ' });
    fireEvent.keyUp(trigger, { key: ' ' });
    fireEvent.click(trigger, { detail: 0 });

    assert.equal(trigger.getAttribute('aria-expanded'), 'false');
    assert.deepEqual(
        onOpenChange.mock.calls.map(({ arguments: [open] }) => open),
        [true, false]
    );
});

it('emits cancelable lifecycle events and reports the selection click on hide', async () => {
    const show = mock.fn((event: Event) => event.preventDefault());
    const shown = mock.fn();
    const hide = mock.fn();
    const hidden = mock.fn();
    const { rerender } = render(
        <Menu label="Lifecycle" onShow={show} onShown={shown} onHide={hide} onHidden={hidden}>
            <MenuItem>Action</MenuItem>
        </Menu>
    );
    const trigger = screen.getByRole('button', { name: 'Lifecycle' });
    fireEvent.click(trigger);

    assert.equal(trigger.getAttribute('aria-expanded'), 'false');
    assert.equal(show.mock.calls[0].arguments[0].target, trigger);

    rerender(
        <Menu label="Lifecycle" onShown={shown} onHide={hide} onHidden={hidden}>
            <MenuItem>Action</MenuItem>
        </Menu>
    );
    fireEvent.click(trigger);
    await waitFor(() => assert.equal(shown.mock.callCount(), 1));

    fireEvent.click(screen.getByRole('button', { name: 'Action' }));
    await waitFor(() => assert.equal(hidden.mock.callCount(), 1));
    assert.equal(
        (hide.mock.calls[0].arguments[0] as Event & { clickEvent: MouseEvent }).clickEvent.type,
        'click'
    );
});

it('waits for exit transitions and cancels completion when the menu reopens', async () => {
    const hidden = mock.fn();
    const { container, unmount } = render(
        <Menu label="Animated" onHidden={hidden}>
            <MenuItem>Action</MenuItem>
        </Menu>
    );
    const trigger = screen.getByRole('button', { name: 'Animated' });
    const panel = container.querySelector<HTMLElement>('.menu')!;
    fireEvent.click(trigger);
    panel.style.transitionDuration = '1s';
    panel.style.transitionDelay = '0s';

    fireEvent.click(trigger);
    assert.equal(panel.hidden, false);
    assert.equal(hidden.mock.callCount(), 0);

    fireEvent.click(trigger);
    fireEvent.transitionEnd(panel);
    assert.equal(hidden.mock.callCount(), 0);
    assert.equal(trigger.getAttribute('aria-expanded'), 'true');

    fireEvent.click(trigger);
    fireEvent.transitionEnd(panel);
    assert.equal(hidden.mock.callCount(), 1);
    await waitFor(() => assert.equal(panel.hidden, true));

    fireEvent.click(trigger);
    fireEvent.click(trigger);
    unmount();
    fireEvent.transitionEnd(panel);
    assert.equal(hidden.mock.callCount(), 1);
});

it('preserves menu interactions and logical tab order in a different container', async () => {
    const target = document.createElement('div');
    document.body.append(target);

    const { container, unmount } = render(
        <div data-bs-theme="dark" style={{ direction: 'rtl' }}>
            <Menu label="Portaled menu" container={target} autoClose="outside">
                <div style={{ display: 'none' }}>
                    <MenuItem>Hidden</MenuItem>
                </div>
                <MenuItem>First</MenuItem>
                <MenuItem>Last</MenuItem>
            </Menu>
        </div>
    );
    const trigger = screen.getByRole('button', { name: 'Portaled menu' });
    const panel = target.querySelector<HTMLElement>('.menu')!;

    fireEvent.click(trigger);

    const first = screen.getByRole('button', { name: 'First' });
    const last = screen.getByRole('button', { name: 'Last' });

    assert.equal(panel.dataset.bsTheme, 'dark');
    assert.equal(panel.style.direction, 'rtl');

    const context = container.firstElementChild as HTMLElement;
    context.dataset.bsTheme = 'light';
    context.style.direction = 'ltr';
    await waitFor(() => {
        assert.equal(panel.dataset.bsTheme, 'light');
        assert.equal(panel.style.direction, 'ltr');
    });

    trigger.focus();
    assert.equal(fireEvent.keyDown(trigger, { key: 'Tab' }), false);
    assert.equal(document.activeElement, first);
    assert.equal(trigger.getAttribute('aria-expanded'), 'true');

    assert.equal(fireEvent.keyDown(first, { key: 'Tab', shiftKey: true }), false);
    assert.equal(document.activeElement, trigger);

    last.focus();
    fireEvent.keyDown(last, { key: 'Tab' });
    assert.equal(document.activeElement, trigger);
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');

    fireEvent.click(trigger);
    fireEvent.pointerDown(first);
    assert.equal(trigger.getAttribute('aria-expanded'), 'true');

    fireEvent.keyDown(first, { key: 'Escape' });
    assert.equal(document.activeElement, trigger);
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');

    unmount();
    assert.equal(target.querySelector('.menu'), null);
    target.remove();
});

it('moves an open menu when its container changes', () => {
    const first = document.createElement('div');
    const second = document.createElement('div');
    document.body.append(first, second);

    const { rerender, unmount } = render(
        <Menu label="Move menu" container={first}>
            <MenuItem>Action</MenuItem>
        </Menu>
    );
    const trigger = screen.getByRole('button', { name: 'Move menu' });
    fireEvent.click(trigger);

    rerender(
        <Menu label="Move menu" container={second}>
            <MenuItem>Action</MenuItem>
        </Menu>
    );
    assert.equal(first.querySelector('.menu'), null);
    assert.ok(second.querySelector('.menu.show'));
    assert.equal(trigger.getAttribute('aria-expanded'), 'true');

    fireEvent.pointerDown(document.body);
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');

    unmount();
    first.remove();
    second.remove();
});

it('flips and shifts menus at viewport edges and releases geometry observers', t => {
    const makeRect = (left: number, top: number, width: number, height: number) => ({
        left,
        top,
        width,
        height,
        right: left + width,
        bottom: top + height,
        x: left,
        y: top,
        toJSON: () => ({})
    });

    t.mock.getter(window, 'innerWidth', () => 400);
    t.mock.getter(window, 'innerHeight', () => 300);
    t.mock.method(HTMLElement.prototype, 'getBoundingClientRect', function (this: HTMLElement) {
        return this.classList.contains('menu')
            ? makeRect(0, 0, 120, 80)
            : makeRect(370, 270, 20, 20);
    });
    const disconnect = t.mock.method(window.ResizeObserver.prototype, 'disconnect');
    const remove = t.mock.method(window, 'removeEventListener');
    const { container, unmount } = render(
        <Menu label="Collision" placement="bottom-start" offset={[5, 10]}>
            <MenuItem>Item</MenuItem>
        </Menu>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Collision' }));

    const panel = container.querySelector<HTMLElement>('.menu')!;

    assert.equal(panel.dataset.bsPlacement, 'top-start');
    assert.equal(panel.style.left, '272px');
    assert.equal(panel.style.top, '180px');

    unmount();

    assert.equal(disconnect.mock.callCount(), 2);
    assert.ok(remove.mock.calls.some(({ arguments: [name] }) => name === 'resize'));
});

it('flips nested submenus away from the right viewport edge on wide screens', t => {
    const makeRect = (left: number, top: number, width: number, height: number) => ({
        left,
        top,
        width,
        height,
        right: left + width,
        bottom: top + height,
        x: left,
        y: top,
        toJSON: () => ({})
    });
    t.mock.getter(window, 'innerWidth', () => 1000);
    t.mock.method(HTMLElement.prototype, 'getBoundingClientRect', function (this: HTMLElement) {
        return this.classList.contains('menu')
            ? makeRect(0, 0, 100, 80)
            : makeRect(950, 100, 30, 20);
    });
    const { container } = render(
        <Menu label="Parent">
            <MenuSubmenu label="Nested">
                <MenuItem>Nested action</MenuItem>
            </MenuSubmenu>
        </Menu>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Parent' }));
    fireEvent.click(screen.getByRole('button', { name: 'Nested' }));

    const submenu = container.querySelector<HTMLElement>('.submenu > .menu')!;

    assert.equal(submenu.dataset.bsPlacement, 'left-start');
    assert.equal(submenu.style.left, '848px');
});

it('supports placement, responsive placement, split toggles and translucent scrolling panels', t => {
    let matches = false;
    let listener: (() => unknown) | undefined;

    const remove = mock.fn();
    t.mock.method(window, 'matchMedia', () => ({
        get matches() {
            return matches;
        },
        addEventListener: (_type: string, callback: () => unknown) => (listener = callback),
        removeEventListener: remove
    }));
    const { container, unmount } = render(
        <Menu
            label="Options"
            placement="top-start"
            flip={false}
            responsivePlacement={{ lg: 'right-end' }}
            theme="dark"
            split
            translucent
            scrollable
        >
            <MenuItem active selected>
                <MenuItemIcon name="copy" />
                Copy
                <MenuItemCheck />
            </MenuItem>
        </Menu>
    );
    const toggle = screen.getByRole('button', { name: 'Options' });

    assert.ok(toggle.classList.contains('menu-toggle-split'));
    assert.equal(container.firstElementChild?.getAttribute('data-bs-theme'), 'dark');

    fireEvent.click(toggle);

    const item = screen.getByRole('button', { name: 'Copy' });
    const panel = container.querySelector('.menu')!;

    assert.ok(item.classList.contains('active'));
    assert.equal(item.getAttribute('aria-pressed'), 'true');
    assert.ok(panel.classList.contains('bottom-100'));
    assert.ok(panel.classList.contains('menu-translucent'));
    assert.ok(panel.classList.contains('menu-scrollable'));
    assert.ok(item.querySelector('.menu-item-icon'));
    assert.ok(item.querySelector('.menu-item-check'));

    matches = true;
    act(() => listener?.());

    assert.ok(panel.classList.contains('start-100'));
    assert.ok(!panel.classList.contains('bottom-100'));
    assert.equal(panel.getAttribute('data-bs-placement'), 'right-end');

    unmount();

    assert.equal(remove.mock.callCount(), 1);
});

it('does not intercept editing keys inside custom forms', () => {
    render(
        <Menu label="Options">
            <input aria-label="Search" />
        </Menu>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Options' }));

    const input = screen.getByRole('textbox', { name: 'Search' });
    input.focus();

    fireEvent.keyDown(input, { key: 'Home' });

    assert.equal(document.activeElement, input);
});

const items = (
    <>
        <MenuItem href="/docs">Docs</MenuItem>
        <MenuItem disabled>Disabled</MenuItem>
        <MenuItem>Action</MenuItem>
    </>
);

it('toggles with a real button and closes on selection or outside interaction', () => {
    const onOpenChange = mock.fn();

    const { container } = render(
        <Menu id="example" label="Explore" onOpenChange={onOpenChange}>
            {items}
        </Menu>
    );
    const trigger = screen.getByRole('button', { name: 'Explore' });

    assert.equal(trigger.getAttribute('aria-controls'), 'example-menu');

    fireEvent.click(trigger);
    assert.equal(trigger.getAttribute('aria-expanded'), 'true');
    assert.equal(container.querySelector('.menu')?.classList.contains('show'), true);

    const docsLink = screen.getByRole('link', { name: 'Docs' });

    assert.equal(docsLink.tagName, 'A');
    assert.equal(docsLink.getAttribute('href'), '/docs');

    fireEvent.click(screen.getByRole('button', { name: 'Action' }));
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');

    fireEvent.click(trigger);
    fireEvent.pointerDown(document.body);
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');
    assert.deepEqual(
        onOpenChange.mock.calls.map(({ arguments: [open] }) => open),
        [true, false, true, false]
    );
});

it('supports keyboard navigation, skips disabled items and restores focus on Escape', async () => {
    render(<Menu label="Explore">{items}</Menu>);

    const trigger = screen.getByRole('button', { name: 'Explore' });

    await act(() => fireEvent.keyDown(trigger, { key: 'ArrowDown' }));
    assert.equal(document.activeElement, screen.getByRole('link', { name: 'Docs' }));

    await act(() => fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' }));
    assert.equal(document.activeElement, screen.getByRole('button', { name: 'Action' }));

    await act(() => fireEvent.keyDown(document.activeElement!, { key: 'Home' }));
    assert.equal(document.activeElement, screen.getByRole('link', { name: 'Docs' }));

    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    assert.equal(document.activeElement, trigger);
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');
});

it('honors outside-only and disabled auto-close and removes document listeners', t => {
    const remove = t.mock.method(document, 'removeEventListener');
    const { rerender, unmount } = render(
        <Menu label="Explore" autoClose="outside">
            {items}
        </Menu>
    );
    const trigger = screen.getByRole('button', { name: 'Explore' });
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole('button', { name: 'Action' }));

    assert.equal(trigger.getAttribute('aria-expanded'), 'true');

    rerender(
        <Menu label="Explore" autoClose={false}>
            {items}
        </Menu>
    );
    fireEvent.pointerDown(document.body);

    assert.equal(trigger.getAttribute('aria-expanded'), 'true');

    unmount();
    assert.ok(
        remove.mock.calls.some(
            ({ arguments: [type, listener] }) =>
                type === 'pointerdown' && typeof listener === 'function'
        )
    );
});

it('closes on Tab and safely handles an empty menu during keyboard navigation', async () => {
    render(<Menu label="Empty" />);

    const trigger = screen.getByRole('button', { name: 'Empty' });
    await act(() => fireEvent.keyDown(trigger, { key: 'ArrowDown' }));
    assert.equal(trigger.getAttribute('aria-expanded'), 'true');

    fireEvent.keyDown(trigger, { key: 'Tab' });
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');
    assert.deepEqual(new Menu({ label: 'Unmounted' }).items(), []);
});

it('renders menu content parts with Bootstrap 6 classes', () => {
    const { container } = render(
        <MenuPanel className="show position-static">
            <MenuHeader>Menu header</MenuHeader>
            <MenuText>Menu item text</MenuText>
            <MenuItem>
                <MenuItemContent>
                    Publish now
                    <MenuItemDescription>Make this page visible immediately</MenuItemDescription>
                </MenuItemContent>
            </MenuItem>
            <MenuDivider />
        </MenuPanel>
    );
    assert.equal(container.firstElementChild?.className, 'menu show position-static');
    assert.equal(screen.getByRole('heading', { name: 'Menu header' }).className, 'menu-header');
    assert.equal(screen.getByText('Menu item text').className, 'menu-text');
    assert.equal(screen.getByText('Publish now').className, 'menu-item-content');
    assert.equal(
        screen.getByText('Make this page visible immediately').className,
        'menu-item-description'
    );
    assert.equal(screen.getByRole('separator').className, 'menu-divider');
});

it('opens nested submenus with click, hover, and keyboard input', async () => {
    render(
        <Menu label="Actions">
            <MenuSubmenu label="File">
                <MenuItem href="/new">New</MenuItem>
            </MenuSubmenu>
        </Menu>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Actions' }));

    const trigger = screen.getByRole('button', { name: 'File' });
    const submenu = trigger.closest('.submenu')!;

    assert.equal(trigger.getAttribute('aria-haspopup'), 'true');
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');

    fireEvent.mouseEnter(submenu);
    assert.equal(trigger.getAttribute('aria-expanded'), 'true');

    fireEvent.mouseLeave(submenu);
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');

    await act(() => fireEvent.keyDown(trigger, { key: 'ArrowRight' }));
    assert.equal(trigger.getAttribute('aria-expanded'), 'true');
    assert.equal(document.activeElement, screen.getByRole('link', { name: 'New' }));

    fireEvent.keyDown(document.activeElement!, { key: 'ArrowLeft' });
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');

    fireEvent.click(trigger);
    assert.equal(trigger.getAttribute('aria-expanded'), 'true');

    fireEvent.click(trigger);
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');
});

it('stacks nested submenus on narrow screens and restores focus with Back', t => {
    t.mock.getter(window, 'innerWidth', () => 390);
    const { container } = render(
        <Menu label="Actions">
            <MenuSubmenu label="File">
                <MenuSubmenu label="More">
                    <MenuItem>Deep action</MenuItem>
                </MenuSubmenu>
            </MenuSubmenu>
        </Menu>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Actions' }));
    const file = screen.getByRole('button', { name: 'File' });
    const wrapper = file.closest('.submenu')!;

    fireEvent.mouseEnter(wrapper);
    assert.equal(file.getAttribute('aria-expanded'), 'false');

    fireEvent.click(file);
    const more = screen.getByRole('button', { name: 'More' });
    const firstPanel = wrapper.querySelector<HTMLElement>('.menu')!;

    assert.equal(file.getAttribute('aria-expanded'), 'true');
    assert.equal(firstPanel.style.position, '');
    assert.equal(document.activeElement, firstPanel.querySelector('.menu-back button'));

    fireEvent.click(more);
    const deepPanel = more.parentElement!.querySelector<HTMLElement>('.menu')!;
    const deepBack = deepPanel.querySelector<HTMLButtonElement>('.menu-back button')!;

    assert.equal(document.activeElement, deepBack);

    fireEvent.click(deepBack);
    assert.equal(more.getAttribute('aria-expanded'), 'false');
    assert.equal(document.activeElement, more);

    fireEvent.click(firstPanel.querySelector<HTMLButtonElement>('.menu-back button')!);
    assert.equal(file.getAttribute('aria-expanded'), 'false');
    assert.equal(document.activeElement, file);
    assert.equal(container.querySelector('.menu.show')?.hasAttribute('hidden'), false);
});

it('stacks scrollable menus on wide screens and clears submenus when the menu closes', t => {
    t.mock.getter(window, 'innerWidth', () => 1000);
    const { container } = render(
        <Menu label="Actions" scrollable>
            <MenuSubmenu label="File">
                <MenuItem>Action</MenuItem>
            </MenuSubmenu>
        </Menu>
    );
    const menu = screen.getByRole('button', { name: 'Actions' });
    fireEvent.click(menu);
    const file = screen.getByRole('button', { name: 'File' });

    fireEvent.mouseEnter(file.parentElement!);
    assert.equal(file.getAttribute('aria-expanded'), 'false');

    fireEvent.click(file);
    assert.ok(container.querySelector('.menu-scrollable[data-bs-menu-stacked]'));
    assert.ok(screen.getByRole('button', { name: 'Back' }));

    fireEvent.click(menu);
    fireEvent.click(menu);

    assert.equal(file.getAttribute('aria-expanded'), 'false');
    assert.equal(container.querySelector('.submenu > .menu')?.hasAttribute('hidden'), true);
});

it('switches an open submenu between flyout and stacked layouts on resize', t => {
    let width = 1000;
    t.mock.getter(window, 'innerWidth', () => width);
    const { container } = render(
        <Menu label="Actions">
            <MenuSubmenu label="File">
                <MenuItem>Action</MenuItem>
            </MenuSubmenu>
        </Menu>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Actions' }));
    fireEvent.click(screen.getByRole('button', { name: 'File' }));
    const panel = container.querySelector<HTMLElement>('.submenu > .menu')!;

    assert.equal(panel.style.position, 'absolute');
    assert.equal(panel.querySelector('.menu-back'), null);

    width = 390;
    act(() => window.dispatchEvent(new Event('resize')));

    assert.equal(panel.style.position, '');
    assert.ok(panel.querySelector('.menu-back button'));

    width = 1000;
    act(() => window.dispatchEvent(new Event('resize')));

    assert.equal(panel.style.position, 'absolute');
    assert.equal(panel.querySelector('.menu-back'), null);
});

it('reverses submenu arrow keys and flyout placement in RTL without intercepting input keys', async t => {
    t.mock.getter(window, 'innerWidth', () => 1000);
    t.mock.method(HTMLElement.prototype, 'getBoundingClientRect', () => ({
        left: 400,
        top: 100,
        width: 100,
        height: 40,
        right: 500,
        bottom: 140,
        x: 400,
        y: 100,
        toJSON: () => ({})
    }));
    render(
        <Menu label="Actions">
            <MenuSubmenu label="File" style={{ direction: 'rtl' }}>
                <input aria-label="Search" />
                <MenuItem>Action</MenuItem>
            </MenuSubmenu>
        </Menu>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Actions' }));
    const file = screen.getByRole('button', { name: 'File' });

    await act(() => fireEvent.keyDown(file, { key: 'ArrowLeft' }));
    assert.equal(file.getAttribute('aria-expanded'), 'true');
    assert.equal(document.activeElement, screen.getByRole('button', { name: 'Action' }));
    assert.equal(
        file.parentElement?.querySelector('.menu')?.getAttribute('data-bs-placement'),
        'left-start'
    );

    const search = screen.getByRole('textbox', { name: 'Search' });
    search.focus();
    assert.equal(fireEvent.keyDown(search, { key: 'ArrowRight' }), true);
    assert.equal(file.getAttribute('aria-expanded'), 'true');

    fireEvent.keyDown(screen.getByRole('button', { name: 'Action' }), { key: 'ArrowRight' });
    assert.equal(file.getAttribute('aria-expanded'), 'false');
    assert.equal(document.activeElement, file);

    await act(() => fireEvent.keyDown(file, { key: 'ArrowLeft' }));
    search.focus();
    fireEvent.keyDown(search, { key: 'Escape' });

    assert.equal(file.getAttribute('aria-expanded'), 'false');
    assert.equal(document.activeElement, file);
    assert.equal(
        screen.getByRole('button', { name: 'Actions' }).getAttribute('aria-expanded'),
        'true'
    );
});

it('closes open sibling submenus and cleans up listeners on unmount', t => {
    t.mock.getter(window, 'innerWidth', () => 1000);
    const remove = t.mock.method(window, 'removeEventListener');
    const { unmount } = render(
        <Menu label="Actions">
            <MenuSubmenu label="File">
                <MenuItem>New</MenuItem>
            </MenuSubmenu>
            <MenuSubmenu label="Edit">
                <MenuItem>Copy</MenuItem>
            </MenuSubmenu>
        </Menu>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Actions' }));
    const file = screen.getByRole('button', { name: 'File' });
    const edit = screen.getByRole('button', { name: 'Edit' });
    fireEvent.click(file);
    fireEvent.click(edit);

    assert.equal(file.getAttribute('aria-expanded'), 'false');
    assert.equal(edit.getAttribute('aria-expanded'), 'true');

    unmount();
    assert.ok(remove.mock.calls.filter(({ arguments: [name] }) => name === 'resize').length >= 3);
});
