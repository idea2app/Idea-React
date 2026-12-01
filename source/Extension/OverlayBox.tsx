'use client';

import {
    executeAfterTransition,
    getTransitionDurationFromElement
} from 'bootstrap/js/src/util/index.js';
import classNames from 'classnames';
import { action, observable } from 'mobx';
import { observer } from 'mobx-react';
import {
    cloneElement,
    Component,
    createRef,
    ElementType,
    FocusEvent,
    HTMLAttributes,
    isValidElement,
    KeyboardEvent,
    MouseEvent,
    ReactElement,
    ReactNode
} from 'react';
import { createPortal } from 'react-dom';
import { uniqueID } from 'web-utility';

import { Popover } from '../Base/Popover';
import { Tooltip } from '../Base/Tooltip';
import { dispatchLifecycle, LifecycleCallback } from '../Helper/Lifecycle';
import {
    FloatingOptions,
    FloatingPosition,
    OverlayContainer,
    OverlayPlacement
} from '../Helper/Overlay';
import { AsProps, PolymorphicClassProps } from '../Helper/Polymorphic';

export type OverlayTrigger = 'click' | 'focus' | 'hover';

export interface OverlayBoxProps extends Omit<
    HTMLAttributes<HTMLSpanElement>,
    'children' | 'title'
> {
    title: ReactNode;
    detail?: ReactNode;
    placement?: OverlayPlacement;
    responsivePlacement?: FloatingOptions['responsivePlacement'];
    container?: OverlayContainer;
    offset?: FloatingOptions['offset'];
    padding?: number;
    flip?: boolean;
    trigger?: OverlayTrigger | OverlayTrigger[];
    delay?: number | { show: number; hide: number };
    overlayClassName?: string;
    onShow?: LifecycleCallback;
    onShown?: LifecycleCallback;
    onHide?: LifecycleCallback;
    onHidden?: LifecycleCallback;
    onInserted?: LifecycleCallback;
    // The trigger must be a single element so it can receive aria-describedby.
    // eslint-disable-next-line no-restricted-syntax
    children: ReactElement<{ 'aria-describedby'?: string }>;
}

@observer
export class OverlayBox<T extends ElementType | undefined = 'span'> extends Component<
    PolymorphicClassProps<T, OverlayBoxProps>
> {
    declare readonly props: PolymorphicClassProps<T, OverlayBoxProps>;

    protected get componentProps(): Readonly<OverlayBoxProps & AsProps> {
        return this.props;
    }

    static displayName = 'OverlayBox';

    @observable accessor open = false;
    @observable accessor closing = false;

    id = uniqueID();
    root = createRef<HTMLSpanElement>();
    overlay = createRef<HTMLDivElement>();
    position = new FloatingPosition();
    timer?: ReturnType<typeof setTimeout>;
    cancelTransition?: () => void;
    pendingLifecycle?: { open: boolean; inserted: boolean; name: 'tooltip' | 'popover' };
    pendingHidden?: 'tooltip' | 'popover';

    @action
    setOpen = (open: boolean) => {
        if (open === this.open) return;
        const trigger = this.root.current?.firstElementChild;
        if (!(trigger instanceof Element)) return;

        const name = this.componentProps.detail == null ? 'tooltip' : 'popover';
        const callback = open ? this.componentProps.onShow : this.componentProps.onHide;
        const event = dispatchLifecycle(
            trigger,
            `${open ? 'show' : 'hide'}.bs.${name}`,
            callback,
            {}
        );
        if (event.defaultPrevented) return;

        this.pendingLifecycle = { open, inserted: open && !this.closing, name };
        this.pendingHidden = undefined;
        this.closing = !open;
        this.open = open;
    };

    @action
    finishHide = (name: 'tooltip' | 'popover') => {
        this.pendingHidden = name;
        this.closing = false;
    };

    hide = () => {
        clearTimeout(this.timer);
        this.setOpen(false);
    };

    setOpenAfterDelay = (open: boolean) => {
        clearTimeout(this.timer);

        const { delay } = this.componentProps;
        const timeout = typeof delay === 'number' ? delay : delay?.[open ? 'show' : 'hide'];

        if (!timeout) return this.setOpen(open);

        this.timer = setTimeout(() => this.setOpen(open), timeout);
    };

    componentWillUnmount() {
        document.removeEventListener('pointerdown', this.handleOutside);
        clearTimeout(this.timer);
        this.cancelTransition?.();
        this.position.dispose();
    }

    componentDidMount() {
        document.addEventListener('pointerdown', this.handleOutside);
    }

    componentDidUpdate(previous: OverlayBoxProps) {
        const { open, root, overlay, props, position } = this;
        const {
            placement = 'top',
            responsivePlacement,
            offset = props.detail == null ? 8 : 12,
            padding,
            flip,
            container
        } = props;

        if (!open && !this.closing) {
            position.dispose();
            if (this.pendingHidden) {
                const trigger = root.current?.firstElementChild;
                const name = this.pendingHidden;
                this.pendingHidden = undefined;
                if (trigger instanceof Element)
                    dispatchLifecycle(
                        trigger,
                        `hidden.bs.${name}`,
                        this.componentProps.onHidden,
                        {}
                    );
            }

            return;
        }
        if (!root.current || !overlay.current) return;
        if (
            position.element !== overlay.current ||
            previous.placement !== props.placement ||
            previous.responsivePlacement !== responsivePlacement ||
            previous.offset !== props.offset ||
            previous.padding !== padding ||
            previous.flip !== flip ||
            previous.container !== container
        )
            position.attach(root.current, overlay.current, {
                placement,
                responsivePlacement,
                offset,
                padding,
                flip
            });
        else position.update();

        const pending = this.pendingLifecycle;
        const trigger = root.current.firstElementChild;
        if (!pending || !(trigger instanceof Element)) return;
        this.pendingLifecycle = undefined;
        this.cancelTransition?.();
        if (pending.inserted)
            dispatchLifecycle(
                trigger,
                `inserted.bs.${pending.name}`,
                this.componentProps.onInserted,
                {}
            );
        const element = overlay.current;
        this.cancelTransition = executeAfterTransition(
            () => {
                if (this.open !== pending.open || !trigger.isConnected) return;

                if (pending.open)
                    dispatchLifecycle(
                        trigger,
                        `shown.bs.${pending.name}`,
                        this.componentProps.onShown,
                        {}
                    );
                else this.finishHide(pending.name);
            },
            element,
            getTransitionDurationFromElement(element) > 0
        );
    }

    contains = (target: EventTarget | null) =>
        target instanceof Node &&
        (!!this.root.current?.contains(target) || !!this.overlay.current?.contains(target));

    hasTrigger = (trigger: OverlayTrigger) => {
        const triggers: OverlayTrigger[] = this.componentProps.trigger
            ? Array.isArray(this.componentProps.trigger)
                ? this.componentProps.trigger
                : [this.componentProps.trigger]
            : ['hover', 'focus'];

        return triggers.includes(trigger);
    };

    handleMouseEnter = (event: MouseEvent<HTMLSpanElement>) => {
        this.componentProps.onMouseEnter?.(event);

        if (!event.defaultPrevented && this.hasTrigger('hover')) this.setOpenAfterDelay(true);
    };

    handleMouseLeave = (event: MouseEvent<HTMLSpanElement>) => {
        this.componentProps.onMouseLeave?.(event);

        if (
            !event.defaultPrevented &&
            this.hasTrigger('hover') &&
            !this.contains(event.relatedTarget) &&
            !this.contains(document.activeElement)
        )
            this.setOpenAfterDelay(false);
    };

    handleFocus = (event: FocusEvent<HTMLSpanElement>) => {
        this.componentProps.onFocus?.(event);

        if (!event.defaultPrevented && this.hasTrigger('focus')) this.setOpenAfterDelay(true);
    };

    handleBlur = (event: FocusEvent<HTMLSpanElement>) => {
        this.componentProps.onBlur?.(event);

        if (
            !event.defaultPrevented &&
            this.hasTrigger('focus') &&
            !this.contains(event.relatedTarget)
        )
            this.setOpenAfterDelay(false);
    };

    handleClick = (event: MouseEvent<HTMLSpanElement>) => {
        this.componentProps.onClick?.(event);

        if (
            !event.defaultPrevented &&
            this.hasTrigger('click') &&
            !(event.target instanceof Node && this.overlay.current?.contains(event.target))
        )
            this.setOpenAfterDelay(!this.open);
    };

    handleOutside = ({ target }: PointerEvent) => {
        if (target instanceof Node && !this.contains(target)) this.hide();
    };

    handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
        this.componentProps.onKeyDown?.(event);

        if (!event.defaultPrevented && event.key === 'Escape' && this.open) {
            event.preventDefault();
            this.hide();
        }
    };

    render() {
        const Root: ElementType = this.componentProps.as ?? 'span';

        const {
            as: _as,
            title,
            detail,
            placement = 'top',
            responsivePlacement: _responsivePlacement,
            container,
            offset: _offset,
            padding: _padding,
            flip: _flip,
            trigger: _trigger,
            delay: _delay,
            overlayClassName,
            children,
            className = '',
            onMouseEnter: _onMouseEnter,
            onMouseLeave: _onMouseLeave,
            onFocus: _onFocus,
            onBlur: _onBlur,
            onClick: _onClick,
            onKeyDown: _onKeyDown,
            onShow: _onShow,
            onShown: _onShown,
            onHide: _onHide,
            onHidden: _onHidden,
            onInserted: _onInserted,
            ...props
        } = this.componentProps;
        const id = this.open ? this.id : undefined;
        const direction = this.position.element
            ? (this.position.placement.split('-')[0] as OverlayPlacement)
            : placement;
        const overlayClass = classNames('w-max', overlayClassName);
        const overlay =
            detail != null ? (
                <Popover
                    ref={this.overlay}
                    id={id}
                    style={{ ...this.position.style }}
                    arrowStyle={{ ...this.position.arrowStyle }}
                    className={overlayClass}
                    show={this.open}
                    hidden={false}
                    title={title}
                    placement={direction}
                >
                    {detail}
                </Popover>
            ) : (
                <Tooltip
                    ref={this.overlay}
                    id={id}
                    style={{ ...this.position.style }}
                    arrowStyle={{ ...this.position.arrowStyle }}
                    className={overlayClass}
                    show={this.open}
                    hidden={false}
                    placement={direction}
                >
                    {title}
                </Tooltip>
            );
        const target =
            (this.open || this.closing) && container
                ? typeof container === 'string'
                    ? document.querySelector<HTMLElement>(container)
                    : typeof container === 'function'
                      ? container()
                      : container
                : undefined;
        if ((this.open || this.closing) && container && !target)
            throw new Error('Overlay container was not found');

        const trigger = isValidElement(children)
            ? cloneElement(children, {
                  'aria-describedby':
                      [children.props['aria-describedby'], id].filter(Boolean).join(' ') ||
                      undefined
              })
            : children;

        return (
            <Root
                {...props}
                ref={this.root}
                className={`position-relative d-inline-block ${className}`}
                onMouseEnter={this.handleMouseEnter}
                onMouseLeave={this.handleMouseLeave}
                onFocus={this.handleFocus}
                onBlur={this.handleBlur}
                onClick={this.handleClick}
                onKeyDown={this.handleKeyDown}
            >
                {trigger}

                {(this.open || this.closing) && (target ? createPortal(overlay, target) : overlay)}
            </Root>
        );
    }
}
