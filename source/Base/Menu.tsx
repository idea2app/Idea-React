'use client';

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

import { Icon, IconProps } from '../Extension/Icon';
import { FloatingOptions, FloatingPosition } from '../Helper/Overlay';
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
    @observable accessor responsiveDirection: MenuPlacement | undefined;

    root = createRef<HTMLDivElement>();
    trigger = createRef<HTMLButtonElement>();
    panel = createRef<HTMLDivElement>();
    media: { query: MediaQueryList; placement: MenuPlacement }[] = [];
    position = new FloatingPosition();
    menuResize?: ResizeObserver;

    componentDidMount() {
        document.addEventListener('pointerdown', this.handleOutside);
        window.addEventListener('resize', this.syncMenuLayout);
        this.observePlacement();
    }

    componentDidUpdate({ responsivePlacement }: MenuProps) {
        if (responsivePlacement !== this.componentProps.responsivePlacement)
            this.observePlacement();
        const { trigger, panel, position, componentProps: props } = this;
        if (!this.open) {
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
        if (position.element !== panel.current)
            position.attach(trigger.current, panel.current, options);
        else {
            position.options = options;
            position.update();
        }
        if (!this.menuResize) {
            this.menuResize = new window.ResizeObserver(this.syncMenuLayout);
            this.menuResize.observe(panel.current);
        }
        this.syncMenuLayout();
    }

    componentWillUnmount() {
        document.removeEventListener('pointerdown', this.handleOutside);
        window.removeEventListener('resize', this.syncMenuLayout);
        this.menuResize?.disconnect();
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
    setOpen = (open: boolean) => {
        if (this.open === open) return;
        if (!open)
            for (const submenu of this.panel.current?.querySelectorAll('.submenu.show') ?? [])
                submenu.dispatchEvent(new Event(CLOSE_SUBMENU));
        this.open = open;
        this.componentProps.onOpenChange?.(open);
    };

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
            !this.root.current?.contains(target)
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

            return this.trigger.current?.focus();
        }
        if (key === 'Tab') return this.setOpen(false);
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

    handleBlur = (event: FocusEvent<HTMLDivElement>) => {
        const { onBlur, autoClose = true } = this.componentProps;
        onBlur?.(event);

        const { defaultPrevented, currentTarget, relatedTarget } = event;
        if (
            !defaultPrevented &&
            autoClose !== false &&
            autoClose !== 'inside' &&
            !currentTarget.contains(relatedTarget)
        )
            this.setOpen(false);
    };

    handleToggle = () => this.setOpen(!this.open);

    handleSelect = ({ target, defaultPrevented }: MouseEvent<HTMLDivElement>) => {
        const { autoClose = true } = this.componentProps;
        if (
            autoClose &&
            !defaultPrevented &&
            autoClose !== 'outside' &&
            target instanceof Element &&
            !target.closest('.submenu > .menu-item') &&
            target.closest('a[href], button:not(:disabled)')
        )
            this.setOpen(false);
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
            split,
            nav,
            offset: _offset,
            padding: _padding,
            flip: _flip,
            menuClassName,
            toggleProps,
            onOpenChange: _onOpenChange,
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
                <div
                    ref={this.panel}
                    id={id ? `${id}-menu` : undefined}
                    role="presentation"
                    data-bs-placement={direction ?? `bottom-${align}`}
                    style={{ ...this.position.style }}
                    className={classNames(
                        'menu',
                        placementClasses,
                        translucent && 'menu-translucent',
                        scrollable && 'menu-scrollable',
                        { show: open },
                        menuClassName
                    )}
                    hidden={!open}
                    onClick={this.handleSelect}
                >
                    {children}
                </div>
            </Root>
        );
    }
}
