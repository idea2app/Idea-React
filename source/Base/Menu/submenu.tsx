'use client';

import classNames from 'classnames';
import { action, observable } from 'mobx';
import { observer } from 'mobx-react';
import {
    Component,
    createRef,
    ElementType,
    HTMLAttributes,
    KeyboardEvent,
    MouseEvent,
    PointerEvent as ReactPointerEvent,
    ReactNode
} from 'react';

import { FloatingPosition } from '../../Helper/Overlay';
import { AsProps, PolymorphicClassProps } from '../../Helper/Polymorphic';
import { Button } from '../Button';

export interface MenuSubmenuProps extends HTMLAttributes<HTMLDivElement> {
    label: ReactNode;
    className?: string;
}

export const CLOSE_SUBMENU = 'idea-menu-close-submenu';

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
        } else
            for (const descendant of this.panel.current?.querySelectorAll('.submenu.show') ?? [])
                descendant.dispatchEvent(new Event(CLOSE_SUBMENU));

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
