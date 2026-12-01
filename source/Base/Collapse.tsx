'use client';

import { getHashTarget } from 'bootstrap/js/src/util/hash-target.js';
import {
    executeAfterTransition,
    getTransitionDurationFromElement
} from 'bootstrap/js/src/util/index.js';
import classNames from 'classnames';
import { action, observable } from 'mobx';
import { observer } from 'mobx-react';
import {
    Component,
    ComponentPropsWithoutRef,
    createRef,
    ElementType,
    HTMLAttributes,
    MouseEvent
} from 'react';

import { dispatchLifecycle, LifecycleProps } from '../Helper/Lifecycle';
import { AsProps, PolymorphicClassProps } from '../Helper/Polymorphic';
import { ButtonProps } from './Button';

const TOGGLE = 'idea-react:collapse-toggle';
const CHANGE = 'idea-react:collapse-change';
const OPEN = 'idea-react:collapse-open';

export interface CollapseProps extends ComponentPropsWithoutRef<'div'>, LifecycleProps {
    horizontal?: boolean;
    instant?: boolean;
    hash?: boolean;
    open?: boolean;
    defaultOpen?: boolean;
    parent?: string;
    onOpenChange?: (open: boolean) => unknown;
}

@observer
export class Collapse<T extends ElementType | undefined = 'div'> extends Component<
    PolymorphicClassProps<T, CollapseProps>
> {
    declare readonly props: PolymorphicClassProps<T, CollapseProps>;

    protected get componentProps(): Readonly<CollapseProps & AsProps> {
        return this.props;
    }

    static displayName = 'Collapse';

    @observable accessor expanded =
        this.componentProps.open ?? this.componentProps.defaultOpen ?? false;

    root = createRef<HTMLDivElement>();
    pendingHash = false;
    hashTransition = false;
    cancelHashScroll?: () => void;
    cancelTransition?: () => void;
    pendingLifecycle?: boolean;

    get isOpen() {
        return this.expanded;
    }

    componentDidMount() {
        this.root.current!.addEventListener(TOGGLE, this.handleToggle);
        document.addEventListener(OPEN, this.handlePeerOpen);
        window.addEventListener('hashchange', this.handleHash);
        this.notify();
        if (this.isOpen) this.notifyOpen();
        this.handleHash();
    }

    componentDidUpdate(previous: CollapseProps) {
        if (
            previous.open !== this.componentProps.open &&
            this.componentProps.open !== undefined &&
            this.applyOpen(this.componentProps.open)
        )
            return;

        if (this.pendingLifecycle !== undefined && this.root.current) {
            const open = this.pendingLifecycle;
            const element = this.root.current;
            this.pendingLifecycle = undefined;
            this.cancelTransition?.();
            this.cancelTransition = executeAfterTransition(
                () => {
                    if (this.isOpen !== open || !element.isConnected) return;

                    const callback = open
                        ? this.componentProps.onShown
                        : this.componentProps.onHidden;
                    dispatchLifecycle(
                        element,
                        `${open ? 'shown' : 'hidden'}.bs.collapse`,
                        callback,
                        {}
                    );
                },
                element,
                !this.componentProps.instant && getTransitionDurationFromElement(element) > 0
            );
        }

        this.notify();
        if (previous.hash !== this.componentProps.hash || previous.id !== this.componentProps.id)
            this.handleHash();
        this.scrollHashTarget();
    }

    componentWillUnmount() {
        this.root.current!.removeEventListener(TOGGLE, this.handleToggle);
        document.removeEventListener(OPEN, this.handlePeerOpen);
        window.removeEventListener('hashchange', this.handleHash);
        this.cancelHashScroll?.();
        this.cancelTransition?.();
    }

    handleHash = () => {
        this.cancelHashScroll?.();
        this.cancelHashScroll = undefined;
        this.pendingHash = Boolean(
            this.componentProps.hash && getHashTarget() === this.root.current
        );
        if (!this.pendingHash) return;

        this.hashTransition = !this.isOpen && !this.componentProps.instant;
        this.setOpen(true);
        this.scrollHashTarget();
    };

    scrollHashTarget = () => {
        if (
            !this.pendingHash ||
            !this.root.current?.classList.contains('show') ||
            getHashTarget() !== this.root.current
        )
            return;

        const element = this.root.current;
        this.pendingHash = false;
        this.cancelHashScroll = executeAfterTransition(
            () => {
                this.cancelHashScroll = undefined;
                if (
                    element.isConnected &&
                    element.classList.contains('show') &&
                    getHashTarget() === element
                )
                    element.scrollIntoView();
            },
            element,
            this.hashTransition
        );
    };

    notify = () => this.root.current!.dispatchEvent(new Event(CHANGE, { bubbles: true }));

    notifyOpen = () => this.root.current!.dispatchEvent(new Event(OPEN, { bubbles: true }));

    setOpen = action((open: boolean) => {
        if (open === this.isOpen) return;

        if (this.componentProps.open === undefined && !this.applyOpen(open)) return;
        this.componentProps.onOpenChange?.(open);
    });

    @action
    applyOpen = (open: boolean) => {
        const element = this.root.current;
        if (!element || open === this.isOpen) return false;

        const callback = open ? this.componentProps.onShow : this.componentProps.onHide;
        const event = dispatchLifecycle(
            element,
            `${open ? 'show' : 'hide'}.bs.collapse`,
            callback,
            {}
        );
        if (event.defaultPrevented) return false;

        this.pendingLifecycle = open;
        this.expanded = open;
        if (open) this.notifyOpen();

        return true;
    };

    handleToggle = (event: Event) => {
        if (event.target === this.root.current) this.setOpen(!this.isOpen);
    };

    handlePeerOpen = ({ target }: Event) => {
        const { parent } = this.componentProps;
        const root = this.root.current;
        const group = parent ? root?.closest(parent) : null;

        if (
            parent &&
            group &&
            target instanceof Element &&
            target !== root &&
            target.closest(parent) === group
        )
            this.setOpen(false);
    };

    render() {
        const Root: ElementType = this.componentProps.as ?? 'div';

        const {
            as: _as,
            open: _open,
            defaultOpen: _defaultOpen,
            parent: _parent,
            onOpenChange: _onOpenChange,
            onShow: _onShow,
            onShown: _onShown,
            onHide: _onHide,
            onHidden: _onHidden,
            horizontal,
            instant,
            hash,
            className,
            ...props
        } = this.componentProps;

        return (
            <Root
                {...props}
                ref={this.root}
                className={classNames(
                    'collapse',
                    {
                        'collapse-horizontal': horizontal,
                        'collapse-instant': instant,
                        show: this.isOpen
                    },
                    className
                )}
                data-bs-hash={hash ? '' : undefined}
            />
        );
    }
}

export interface CollapseToggleProps
    extends
        HTMLAttributes<HTMLElement>,
        Pick<ButtonProps, 'variant' | 'theme' | 'size' | 'disabled' | 'icon' | 'styled'> {
    target: string;
    href?: string;
    type?: 'button' | 'submit' | 'reset';
    navbarToggler?: boolean;
}

@observer
export class CollapseToggle<T extends ElementType | undefined = 'button'> extends Component<
    PolymorphicClassProps<T, CollapseToggleProps>
> {
    declare readonly props: PolymorphicClassProps<T, CollapseToggleProps>;

    protected get componentProps(): Readonly<PolymorphicClassProps<T, CollapseToggleProps>> {
        return this.props;
    }

    static displayName = 'CollapseToggle';

    @observable accessor expanded = false;
    @observable accessor controls = '';

    get targets() {
        return [...document.querySelectorAll<HTMLElement>(this.componentProps.target)];
    }

    componentDidMount() {
        document.addEventListener(CHANGE, this.refresh);
        this.refresh();
    }

    componentDidUpdate(previous: CollapseToggleProps) {
        if (previous.target !== this.componentProps.target) this.refresh();
    }

    componentWillUnmount() {
        document.removeEventListener(CHANGE, this.refresh);
    }

    refresh = action(() => {
        const { targets } = this;

        this.expanded = targets.some(element => element.classList.contains('show'));
        this.controls = targets
            .map(({ id }) => id)
            .filter(Boolean)
            .join(' ');
    });

    handleClick = (event: MouseEvent<HTMLElement>) => {
        this.componentProps.onClick?.(event);

        if (event.defaultPrevented) return;

        event.preventDefault();
        if (this.componentProps.disabled) return;

        for (const target of this.targets) target.dispatchEvent(new Event(TOGGLE));
    };

    render() {
        const {
            as: RootAs,
            target: _target,
            href,
            type = 'button',
            variant,
            theme,
            size,
            disabled,
            icon,
            styled,
            navbarToggler,
            className,
            children,
            ...props
        } = this.componentProps;
        const Root: ElementType = RootAs ?? (href ? 'a' : 'button');
        const nativeButton = Root === 'button';
        const content = navbarToggler ? (
            <span className="navbar-toggler-icon" aria-hidden="true" />
        ) : (
            children
        );
        const rootClassName = classNames(
            variant === false ? undefined : variant ? `btn-${variant}` : icon ? undefined : 'btn',
            theme && `theme-${theme}`,
            size && `btn-${size}`,
            {
                'btn-icon': icon || navbarToggler,
                'btn-styled': styled,
                disabled,
                'navbar-toggler': navbarToggler
            },
            className
        );

        return (
            <Root
                {...props}
                type={nativeButton ? type : undefined}
                href={disabled ? undefined : href}
                disabled={nativeButton || typeof Root !== 'string' ? disabled : undefined}
                aria-disabled={(!nativeButton && disabled) || undefined}
                tabIndex={!nativeButton && disabled ? -1 : props.tabIndex}
                className={rootClassName}
                role={props.role ?? 'button'}
                aria-controls={this.controls || undefined}
                aria-expanded={this.expanded}
                onClick={this.handleClick}
            >
                {content}
            </Root>
        );
    }
}
