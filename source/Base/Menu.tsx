'use client';

import {
    executeAfterTransition,
    getTransitionDurationFromElement
} from 'bootstrap/js/src/util/index.js';
import classNames from 'classnames';
import { action, observable } from 'mobx';
import { observer } from 'mobx-react';
import {
    Component,
    createRef,
    ElementType,
    FocusEvent,
    HTMLAttributes,
    KeyboardEvent,
    MouseEvent,
    PointerEvent as ReactPointerEvent,
    ReactNode
} from 'react';
import { createPortal } from 'react-dom';

import { Icon, IconProps } from '../Extension/Icon';
import { dispatchLifecycle, LifecycleCallback } from '../Helper/Lifecycle';
import { FloatingOptions, FloatingPosition, OverlayContainer } from '../Helper/Overlay';
import { AsProps, polymorphic, PolymorphicClassProps } from '../Helper/Polymorphic';
import { Breakpoint } from '../Layout/Grid';
import { Button, ButtonProps } from './Button';

export type MenuItemProps = ButtonProps & { active?: boolean; selected?: boolean };

export const MenuItem = polymorphic<MenuItemProps>(
    ({ as: RootAs, active, selected, className, ...props }) => (
        <Button
            as={RootAs}
            {...props}
            className={classNames('menu-item', { active, selected }, className)}
            aria-current={active || (selected && props.href) ? 'true' : props['aria-current']}
            aria-pressed={props.href ? props['aria-pressed'] : (selected ?? props['aria-pressed'])}
        />
    )
);
MenuItem.displayName = 'MenuItem';

export interface MenuPanelProps extends HTMLAttributes<HTMLDivElement> {
    theme?: 'light' | 'dark';
    translucent?: boolean;
    scrollable?: boolean;
    show?: boolean;
}

export const MenuPanel = polymorphic<MenuPanelProps>(
    ({ as: Root = 'div', theme, translucent, scrollable, show, className, ...props }) => (
        <Root
            {...props}
            data-bs-theme={theme}
            className={classNames(
                'menu',
                { show },
                translucent && 'menu-translucent',
                scrollable && 'menu-scrollable',
                className
            )}
        />
    )
);
MenuPanel.displayName = 'MenuPanel';

export const MenuItemIcon = polymorphic<IconProps>(({ as: RootAs, className, ...props }) => (
    <Icon as={RootAs} {...props} className={classNames('menu-item-icon', className)} />
));
MenuItemIcon.displayName = 'MenuItemIcon';

export const MenuItemCheck = polymorphic<Omit<IconProps, 'name'>>(
    ({ as: RootAs, className, ...props }) => (
        <Icon
            as={RootAs}
            {...props}
            name="check"
            className={classNames('menu-item-check', className)}
        />
    )
);
MenuItemCheck.displayName = 'MenuItemCheck';

export const MenuText = polymorphic<HTMLAttributes<HTMLSpanElement>>(
    ({ as: Root = 'span', className, ...props }) => (
        <Root {...props} className={classNames('menu-text', className)} />
    )
);
MenuText.displayName = 'MenuText';

export const MenuHeader = polymorphic<HTMLAttributes<HTMLHeadingElement>>(
    ({ as: Root = 'h6', className, ...props }) => (
        <Root {...props} className={classNames('menu-header', className)} />
    )
);
MenuHeader.displayName = 'MenuHeader';

export const MenuDivider = polymorphic<HTMLAttributes<HTMLHRElement>>(
    ({ as: Root = 'hr', className, ...props }) => (
        <Root {...props} className={classNames('menu-divider', className)} />
    )
);
MenuDivider.displayName = 'MenuDivider';

export const MenuItemContent = polymorphic<HTMLAttributes<HTMLSpanElement>>(
    ({ as: Root = 'span', className, ...props }) => (
        <Root {...props} className={classNames('menu-item-content', className)} />
    )
);
MenuItemContent.displayName = 'MenuItemContent';

export const MenuItemDescription = polymorphic<HTMLAttributes<HTMLElement>>(
    ({ as: Root = 'small', className, ...props }) => (
        <Root {...props} className={classNames('menu-item-description', className)} />
    )
);
MenuItemDescription.displayName = 'MenuItemDescription';

export interface MenuSubmenuProps extends HTMLAttributes<HTMLDivElement> {
    label: ReactNode;
    className?: string;
}

const CLOSE_SUBMENU = 'idea-menu-close-submenu';

@observer
export class MenuSubmenu<T extends ElementType | undefined = 'div'> extends Component<
    PolymorphicClassProps<T, MenuSubmenuProps>
> {
    static displayName = 'MenuSubmenu';

    declare readonly props: PolymorphicClassProps<T, MenuSubmenuProps>;

    protected get componentProps(): Readonly<MenuSubmenuProps & AsProps> {
        return this.props;
    }

    @observable accessor open = false;
    @observable accessor stacked = false;

    root = createRef<HTMLDivElement>();
    panel = createRef<HTMLDivElement>();
    trigger = createRef<HTMLButtonElement>();
    position = new FloatingPosition();
    pointerType = 'mouse';
    focusOnOpen = false;
    focusOnClose = false;
    resize?: ResizeObserver;

    componentDidMount() {
        this.root.current?.addEventListener(CLOSE_SUBMENU, this.close);
        window.addEventListener('resize', this.syncLayout);
        const parent = this.root.current?.parentElement?.closest<HTMLElement>('.menu');
        if (parent) {
            this.resize = new window.ResizeObserver(this.syncLayout);
            this.resize.observe(parent);
        }
    }

    componentDidUpdate() {
        const { position, panel, trigger, stacked } = this;

        if (!this.open) {
            position.dispose();
            if (this.focusOnClose) {
                this.focusOnClose = false;
                trigger.current?.focus();
            }

            return;
        }
        if (!panel.current || !trigger.current) return;

        if (stacked) position.dispose();
        else if (position.element !== panel.current)
            position.attach(trigger.current, panel.current, {
                placement:
                    getComputedStyle(this.root.current!).direction === 'rtl'
                        ? 'left-start'
                        : 'right-start',
                offset: 2
            });
        else position.update();

        if (this.focusOnOpen) {
            this.focusOnOpen = false;
            this.focusFirst();
        }
    }

    componentWillUnmount() {
        this.root.current?.removeEventListener(CLOSE_SUBMENU, this.close);
        window.removeEventListener('resize', this.syncLayout);
        this.resize?.disconnect();
        this.position.dispose();
    }

    @action
    syncLayout = () => {
        const parent = this.root.current?.parentElement?.closest<HTMLElement>('.menu');
        if (!parent) return;

        const { overflowX, overflowY } = getComputedStyle(parent);
        const scrollable = [overflowX, overflowY].some(value => value && value !== 'visible');
        const stacked =
            window.innerWidth < 576 ||
            !!parent.closest('.menu[data-bs-menu-stacked]') ||
            scrollable ||
            parent.classList.contains('menu-scrollable');

        if (scrollable || parent.classList.contains('menu-scrollable'))
            parent.setAttribute('data-bs-menu-stacked', '');

        this.stacked = stacked;
    };

    @action
    setOpen = (open: boolean, focus = false) => {
        if (open) {
            this.syncLayout();
            for (const sibling of this.root.current?.parentElement?.children ?? [])
                if (sibling !== this.root.current && sibling.matches('.submenu.show'))
                    sibling.dispatchEvent(new Event(CLOSE_SUBMENU));
        } else {
            for (const descendant of this.panel.current?.querySelectorAll('.submenu.show') ?? [])
                descendant.dispatchEvent(new Event(CLOSE_SUBMENU));
        }
        this.focusOnOpen = open && focus;
        this.focusOnClose = !open && focus;
        this.open = open;
    };

    close = () => this.setOpen(false);

    focusFirst = () =>
        this.panel.current
            ?.querySelector<HTMLElement>(
                'a[href]:not([aria-disabled="true"]), button:not(:disabled):not([aria-disabled="true"])'
            )
            ?.focus();

    handleClick = () => {
        this.syncLayout();
        this.setOpen(!this.open, !this.open && this.stacked);
    };

    handleBack = (event: MouseEvent<HTMLButtonElement>) => {
        event.stopPropagation();
        this.setOpen(false, true);
    };

    handlePointerEnter = (event: ReactPointerEvent<HTMLDivElement>) => {
        this.componentProps.onPointerEnter?.(event);
        this.pointerType = event.pointerType;
    };

    handleMouseEnter = (event: MouseEvent<HTMLDivElement>) => {
        this.componentProps.onMouseEnter?.(event);

        this.syncLayout();
        if (!event.defaultPrevented && !this.stacked && this.pointerType === 'mouse')
            this.setOpen(true);
    };

    handleMouseLeave = (event: MouseEvent<HTMLDivElement>) => {
        this.componentProps.onMouseLeave?.(event);

        if (!event.defaultPrevented && !this.stacked && this.pointerType === 'mouse')
            this.setOpen(false);
    };

    handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        this.componentProps.onKeyDown?.(event);

        if (event.defaultPrevented) return;

        const { key, target } = event;
        if (
            key !== 'Escape' &&
            target instanceof Element &&
            target.matches('input, textarea, select, [contenteditable="true"]')
        )
            return;

        const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
        const enter = rtl ? 'ArrowLeft' : 'ArrowRight';
        const exit = rtl ? 'ArrowRight' : 'ArrowLeft';
        const currentMenu = target instanceof Element ? target.closest('.menu') : null;

        if (key === enter && target === this.trigger.current) {
            event.preventDefault();
            event.stopPropagation();
            if (this.open) this.focusFirst();
            else this.setOpen(true, true);
        }
        if ((key === exit || key === 'Escape') && this.open && currentMenu === this.panel.current) {
            event.preventDefault();
            event.stopPropagation();

            this.setOpen(false, true);
        }
    };

    render() {
        const Root: ElementType = this.componentProps.as ?? 'div';

        const { as: _as, label, className, children, ...props } = this.componentProps;
        const { open, stacked } = this;

        return (
            <Root
                {...props}
                ref={this.root}
                className={classNames('submenu', { show: open }, className)}
                onPointerEnter={this.handlePointerEnter}
                onMouseEnter={this.handleMouseEnter}
                onMouseLeave={this.handleMouseLeave}
                onKeyDown={this.handleKeyDown}
            >
                <Button
                    ref={this.trigger}
                    className="menu-item"
                    aria-haspopup="true"
                    aria-expanded={open}
                    onClick={this.handleClick}
                >
                    {label}
                </Button>
                <div
                    ref={this.panel}
                    style={stacked ? undefined : { ...this.position.style }}
                    data-bs-placement={stacked ? undefined : this.position.placement}
                    className={classNames('menu start-100 top-0', { show: open })}
                    hidden={!open}
                >
                    {open && stacked && (
                        <div className="menu-back">
                            <Button className="menu-item" onClick={this.handleBack}>
                                Back
                            </Button>
                        </div>
                    )}
                    {children}
                </div>
            </Root>
        );
    }
}

export type MenuLifecycleEvent = Event & {
    relatedTarget: HTMLButtonElement;
    clickEvent?: globalThis.MouseEvent;
};

export interface MenuProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
    label: ReactNode;
    autoClose?: boolean | 'inside' | 'outside';
    align?: 'start' | 'end';
    menuClassName?: string;
    placement?: MenuPlacement;
    responsivePlacement?: Partial<Record<Breakpoint, MenuPlacement>>;
    theme?: 'light' | 'dark';
    translucent?: boolean;
    scrollable?: boolean;
    container?: OverlayContainer | boolean;
    split?: boolean;
    nav?: boolean;
    offset?: FloatingOptions['offset'];
    padding?: number;
    flip?: boolean;
    toggleProps?: Omit<
        Extract<ButtonProps, { href?: never }>,
        'children' | 'onClick' | 'onKeyDown'
    >;
    onOpenChange?: (open: boolean) => unknown;
    onItemSelect?: (event: MouseEvent<HTMLDivElement>) => unknown;
    onShow?: LifecycleCallback<MenuLifecycleEvent>;
    onShown?: LifecycleCallback<MenuLifecycleEvent>;
    onHide?: LifecycleCallback<MenuLifecycleEvent>;
    onHidden?: LifecycleCallback<MenuLifecycleEvent>;
}

export type MenuPlacement =
    | 'top-start'
    | 'top-end'
    | 'bottom-start'
    | 'bottom-end'
    | 'left-start'
    | 'left-end'
    | 'right-start'
    | 'right-end';

const MENU_PLACEMENT_CLASSES: Record<MenuPlacement, string[]> = {
    'top-start': ['bottom-100', 'start-0'],
    'top-end': ['bottom-100', 'end-0'],
    'bottom-start': ['top-100', 'start-0'],
    'bottom-end': ['top-100', 'end-0'],
    'left-start': ['end-100', 'top-0'],
    'left-end': ['end-100', 'bottom-0'],
    'right-start': ['start-100', 'top-0'],
    'right-end': ['start-100', 'bottom-0']
};

const MENU_BREAKPOINT_WIDTHS: Record<Breakpoint, number> = {
    sm: 576,
    md: 768,
    lg: 1024,
    xl: 1280,
    '2xl': 1536
};

function isVisible(item: HTMLElement, panel: HTMLElement) {
    for (let element: HTMLElement | null = item; element && element !== panel;) {
        const { display, visibility } = getComputedStyle(element);

        if (display === 'none' || visibility === 'hidden' || visibility === 'collapse')
            return false;

        element = element.parentElement;
    }

    return true;
}

@observer
export class Menu<T extends ElementType | undefined = 'div'> extends Component<
    PolymorphicClassProps<T, MenuProps>
> {
    static displayName = 'Menu';

    declare readonly props: PolymorphicClassProps<T, MenuProps>;

    protected get componentProps(): Readonly<MenuProps & AsProps> {
        return this.props;
    }

    @observable accessor open = false;
    @observable accessor closing = false;
    @observable accessor responsiveDirection: MenuPlacement | undefined;
    @observable accessor portalContainer: HTMLElement | undefined = undefined;
    @observable accessor portalTheme: string | undefined = undefined;
    @observable accessor portalDirection: 'ltr' | 'rtl' | undefined = undefined;

    root = createRef<HTMLDivElement>();
    trigger = createRef<HTMLButtonElement>();
    panel = createRef<HTMLDivElement>();
    media: { query: MediaQueryList; placement: MenuPlacement }[] = [];
    position = new FloatingPosition();
    menuResize?: ResizeObserver;
    themeObserver?: MutationObserver;
    cancelTransition?: () => void;
    pendingLifecycle?: { open: boolean; clickEvent?: globalThis.MouseEvent };

    componentDidMount() {
        document.addEventListener('pointerdown', this.handleOutside);
        window.addEventListener('resize', this.syncMenuLayout);
        this.observePlacement();
        this.resolveContainer();
    }

    componentDidUpdate({ responsivePlacement, container }: MenuProps) {
        if (responsivePlacement !== this.componentProps.responsivePlacement)
            this.observePlacement();
        if (container !== this.componentProps.container) this.resolveContainer();

        const { trigger, panel, position, componentProps: props } = this;
        if (this.pendingLifecycle && trigger.current && panel.current) {
            const pending = this.pendingLifecycle;
            this.pendingLifecycle = undefined;
            this.cancelTransition?.();
            this.cancelTransition = executeAfterTransition(
                () => {
                    if (this.open !== pending.open || !this.trigger.current) return;

                    const eventName = pending.open ? 'shown' : 'hidden';
                    const callback = pending.open
                        ? this.componentProps.onShown
                        : this.componentProps.onHidden;
                    if (!pending.open) this.finishClosing();
                    dispatchLifecycle(this.trigger.current, `${eventName}.bs.menu`, callback, {
                        relatedTarget: this.trigger.current,
                        clickEvent: pending.clickEvent
                    });
                },
                panel.current,
                getTransitionDurationFromElement(panel.current) > 0
            );
        }
        if (!this.open && !this.closing) {
            position.dispose();
            this.menuResize?.disconnect();
            this.menuResize = undefined;
            panel.current?.removeAttribute('data-bs-menu-constrained');
            panel.current?.removeAttribute('data-bs-menu-stacked');

            return;
        }
        if (!trigger.current || !panel.current) return;

        const { placement, align, offset, padding, flip } = props;

        const options: FloatingOptions = {
            placement: this.responsiveDirection ?? placement ?? `bottom-${align ?? 'start'}`,
            offset,
            padding,
            flip
        };
        if (position.element !== panel.current) {
            this.menuResize?.disconnect();
            this.menuResize = undefined;
            position.attach(trigger.current, panel.current, options);
        } else {
            position.options = options;
            position.update();
        }
        if (!this.menuResize) {
            this.menuResize = new window.ResizeObserver(this.syncMenuLayout);
            this.menuResize.observe(panel.current);
        }
        this.syncMenuLayout();
    }

    @action
    resolveContainer = () => {
        const { container } = this.componentProps;
        const target =
            container === true
                ? document.body
                : typeof container === 'string'
                  ? document.querySelector<HTMLElement>(container)
                  : typeof container === 'function'
                    ? container()
                    : container || undefined;
        if (container && !target) throw new Error('Menu container was not found');

        this.themeObserver?.disconnect();
        this.portalContainer = target || undefined;

        if (target && this.root.current) {
            this.themeObserver = new MutationObserver(this.syncPortalContext);
            for (
                let ancestor: HTMLElement | null = this.root.current;
                ancestor;
                ancestor = ancestor.parentElement
            )
                this.themeObserver.observe(ancestor, {
                    attributes: true,
                    attributeFilter: ['class', 'data-bs-theme', 'dir', 'style']
                });
            this.syncPortalContext();
        }
    };

    @action
    syncPortalContext = () => {
        const root = this.root.current;
        if (!root) return;

        this.portalTheme = root.closest<HTMLElement>('[data-bs-theme]')?.dataset.bsTheme;
        this.portalDirection = getComputedStyle(root).direction === 'rtl' ? 'rtl' : 'ltr';
    };

    componentWillUnmount() {
        document.removeEventListener('pointerdown', this.handleOutside);
        window.removeEventListener('resize', this.syncMenuLayout);
        this.menuResize?.disconnect();
        this.themeObserver?.disconnect();
        this.cancelTransition?.();
        this.position.dispose();

        for (const { query } of this.media)
            query.removeEventListener('change', this.handlePlacement);
    }

    observePlacement = () => {
        for (const { query } of this.media)
            query.removeEventListener('change', this.handlePlacement);

        this.media = (Object.keys(MENU_BREAKPOINT_WIDTHS) as Breakpoint[]).flatMap(breakpoint => {
            const placement = this.componentProps.responsivePlacement?.[breakpoint];
            if (!placement) return [];

            const query = window.matchMedia(`(min-width: ${MENU_BREAKPOINT_WIDTHS[breakpoint]}px)`);
            query.addEventListener('change', this.handlePlacement);

            return [{ query, placement }];
        });
        this.handlePlacement();
    };

    @action
    handlePlacement = () =>
        (this.responsiveDirection = [...this.media]
            .reverse()
            .find(({ query }) => query.matches)?.placement);

    @action
    setOpen = (open: boolean, clickEvent?: globalThis.MouseEvent) => {
        if (this.open === open) return;
        const trigger = this.trigger.current;
        if (!trigger) return;

        const eventName = open ? 'show' : 'hide';
        const callback = open ? this.componentProps.onShow : this.componentProps.onHide;
        const event = dispatchLifecycle(trigger, `${eventName}.bs.menu`, callback, {
            relatedTarget: trigger,
            clickEvent
        });
        if (event.defaultPrevented) return;

        if (!open)
            for (const submenu of this.panel.current?.querySelectorAll('.submenu.show') ?? [])
                submenu.dispatchEvent(new Event(CLOSE_SUBMENU));
        this.pendingLifecycle = { open, clickEvent };
        this.closing = !open;
        this.open = open;
        this.componentProps.onOpenChange?.(open);
    };

    @action
    finishClosing = () => (this.closing = false);

    syncMenuLayout = () => {
        const panel = this.panel.current;
        if (!this.open || !panel) return;

        const constrained = panel.scrollHeight > panel.clientHeight;
        if (!panel.querySelector('.submenu.show') || constrained)
            panel.toggleAttribute('data-bs-menu-constrained', constrained);

        const { overflowX, overflowY } = getComputedStyle(panel);
        const stacked = [overflowX, overflowY].some(value => value && value !== 'visible');
        panel.toggleAttribute('data-bs-menu-stacked', stacked);
    };

    handleOutside = ({ target }: PointerEvent) => {
        const { autoClose = true } = this.componentProps;
        if (
            autoClose !== false &&
            autoClose !== 'inside' &&
            target instanceof Node &&
            !this.root.current?.contains(target) &&
            !this.panel.current?.contains(target)
        )
            this.setOpen(false);
    };

    items(panel: HTMLElement | null = this.panel.current) {
        return [
            ...(panel?.querySelectorAll<HTMLElement>(
                'a[href]:not([aria-disabled="true"]), button:not(:disabled):not([aria-disabled="true"])'
            ) ?? [])
        ].filter(item => !item.closest('[hidden]') && item.closest('.menu') === panel);
    }

    handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        this.componentProps.onKeyDown?.(event);

        const { key, defaultPrevented } = event;
        if (defaultPrevented) return;

        if (key === 'Escape' && this.open) {
            event.preventDefault();
            this.setOpen(false);
            this.trigger.current?.focus();

            return;
        }
        if (key === 'Tab') {
            if (this.open && this.portalContainer) this.handlePortaledTab(event);
            else this.setOpen(false);

            return;
        }
        if (
            event.target instanceof Element &&
            event.target.matches('input, textarea, select, [contenteditable="true"]')
        )
            return;

        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) return;

        event.preventDefault();
        this.setOpen(true);

        queueMicrotask(() => {
            const panel =
                event.target instanceof Element
                    ? event.target.closest<HTMLElement>('.menu')
                    : undefined;
            const items = this.items(panel ?? this.panel.current);
            const index = items.findIndex(item => item === document.activeElement);

            let next = key === 'Home' ? 0 : items.length - 1;

            if (key === 'ArrowDown') next = (index + 1) % items.length;
            if (key === 'ArrowUp') next = index <= 0 ? items.length - 1 : index - 1;
            items[next]?.focus();
        });
    };

    handlePortaledTab = (event: KeyboardEvent<HTMLDivElement>) => {
        const panel = this.panel.current;
        const trigger = this.trigger.current;
        if (!panel || !trigger) return;

        const stops = [
            ...panel.querySelectorAll<HTMLElement>(
                'a[href], button, input, select, textarea, [tabindex], [contenteditable="true"]'
            )
        ].filter(
            item =>
                (item.tabIndex >= 0 ||
                    (item.isContentEditable && !item.hasAttribute('tabindex'))) &&
                !item.matches(':disabled') &&
                !item.closest('[hidden], [inert]') &&
                isVisible(item, panel)
        );
        stops.sort((a, b) => {
            const first = a.tabIndex > 0 ? a.tabIndex : Infinity;
            const second = b.tabIndex > 0 ? b.tabIndex : Infinity;

            return first - second || 0;
        });
        const [first] = stops;

        if (event.target === trigger && !event.shiftKey && first) {
            event.preventDefault();
            first.focus();
        } else if (event.target === first && event.shiftKey) {
            event.preventDefault();
            trigger.focus();
        } else if (event.target === stops.at(-1) && !event.shiftKey) {
            trigger.focus();
            this.setOpen(false);
        } else if (event.target === trigger && event.shiftKey) this.setOpen(false);
    };

    handleBlur = (event: FocusEvent<HTMLDivElement>) => {
        const { onBlur, autoClose = true } = this.componentProps;
        onBlur?.(event);

        const { defaultPrevented, currentTarget, relatedTarget } = event;
        if (
            !defaultPrevented &&
            autoClose !== false &&
            autoClose !== 'inside' &&
            !currentTarget.contains(relatedTarget) &&
            !this.panel.current?.contains(relatedTarget)
        )
            this.setOpen(false);
    };

    handleToggle = () => this.setOpen(!this.open);

    handleClick = (event: MouseEvent<HTMLDivElement>) => {
        this.componentProps.onClick?.(event);

        if (
            !event.defaultPrevented &&
            event.target instanceof Node &&
            this.panel.current?.contains(event.target)
        )
            this.handleSelect(event);
    };

    handleSelect = (event: MouseEvent<HTMLDivElement>) => {
        this.componentProps.onItemSelect?.(event);

        const { autoClose = true } = this.componentProps;
        const { target, defaultPrevented, nativeEvent } = event;
        if (
            autoClose &&
            !defaultPrevented &&
            autoClose !== 'outside' &&
            target instanceof Element &&
            !target.closest('.submenu > .menu-item') &&
            target.closest('a[href], button:not(:disabled)')
        )
            this.setOpen(false, nativeEvent);
    };

    render() {
        const Root: ElementType = this.componentProps.as ?? 'div';

        const {
            as: _as,
            label,
            autoClose: _autoClose,
            align = 'start',
            placement,
            responsivePlacement: _responsivePlacement,
            theme,
            translucent,
            scrollable,
            container: _container,
            split,
            nav,
            offset: _offset,
            padding: _padding,
            flip: _flip,
            menuClassName,
            toggleProps,
            onOpenChange: _onOpenChange,
            onItemSelect: _onItemSelect,
            onShow: _onShow,
            onShown: _onShown,
            onHide: _onHide,
            onHidden: _onHidden,
            onClick: _onClick,
            onKeyDown: _onKeyDown,
            onBlur: _onBlur,
            children,
            className,
            id,
            ...props
        } = this.componentProps;
        const { open } = this;
        const preferred = this.responsiveDirection ?? placement;
        const direction = this.position.element
            ? (this.position.placement as MenuPlacement)
            : preferred;
        const placementClasses = direction
            ? MENU_PLACEMENT_CLASSES[direction]
            : ['top-100', align === 'end' ? 'end-0' : 'start-0'];
        const panel = (
            <div
                ref={this.panel}
                id={id ? `${id}-menu` : undefined}
                role="presentation"
                className={classNames(
                    'menu',
                    placementClasses,
                    translucent && 'menu-translucent',
                    scrollable && 'menu-scrollable',
                    { show: open },
                    menuClassName
                )}
                style={{
                    ...this.position.style,
                    direction: this.portalContainer ? this.portalDirection : undefined
                }}
                data-bs-theme={this.portalContainer ? this.portalTheme : undefined}
                data-bs-placement={direction ?? `bottom-${align}`}
                hidden={!open && !this.closing}
            >
                {children}
            </div>
        );

        return (
            <Root
                {...props}
                ref={this.root}
                id={id}
                data-bs-theme={theme}
                className={classNames(
                    split ? 'btn-group' : 'd-inline-block',
                    'position-relative',
                    className
                )}
                onKeyDown={this.handleKeyDown}
                onBlur={this.handleBlur}
                onClick={this.handleClick}
            >
                <Button
                    variant={nav ? false : undefined}
                    {...toggleProps}
                    ref={this.trigger}
                    aria-expanded={open}
                    aria-haspopup="true"
                    className={classNames(
                        toggleProps?.className,
                        split && 'menu-toggle-split',
                        nav && 'nav-link'
                    )}
                    aria-controls={id ? `${id}-menu` : undefined}
                    onClick={this.handleToggle}
                >
                    {label}
                </Button>
                {this.portalContainer ? createPortal(panel, this.portalContainer) : panel}
            </Root>
        );
    }
}
