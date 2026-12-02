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
    Children,
    cloneElement,
    Component,
    ComponentPropsWithRef,
    createRef,
    ElementType,
    isValidElement,
    KeyboardEvent,
    MouseEvent,
    ReactNode
} from 'react';

import { dispatchLifecycle, LifecycleCallback } from '../Helper/Lifecycle';
import { AsProps, polymorphic, PolymorphicClassProps } from '../Helper/Polymorphic';
import { ListGroup, ListGroupItem } from './ListGroup';
import { Nav, NavLink, NavProps } from './Nav';

export interface TabProps extends ComponentPropsWithRef<'div'> {
    eventKey: string;
    label: ReactNode;
    disabled?: boolean;
    hash?: boolean;
}

export const Tab = polymorphic<TabProps>(
    ({
        as: Root = 'div',
        eventKey: _eventKey,
        label: _label,
        disabled: _disabled,
        hash,
        ...props
    }) => <Root {...props} data-bs-hash={hash ? '' : undefined} />
);
Tab.displayName = 'Tab';

export interface TabsProps
    extends
        Omit<ComponentPropsWithRef<'div'>, 'onChange'>,
        Pick<NavProps, 'vertical' | 'fill' | 'justified' | 'cardHeader' | 'navbar'> {
    activeKey?: string;
    defaultActiveKey?: string;
    fade?: boolean;
    id: string;
    onChange?: (key: string) => unknown;
    onHide?: LifecycleCallback<TabLifecycleEvent>;
    onHidden?: LifecycleCallback<TabLifecycleEvent>;
    onShow?: LifecycleCallback<TabLifecycleEvent>;
    onShown?: LifecycleCallback<TabLifecycleEvent>;
    orientation?: 'horizontal' | 'vertical';
    variant?: 'tabs' | 'pills' | 'underline' | 'list-group';
}

export type TabLifecycleEvent = Event & { relatedTarget: HTMLElement | null };

@observer
export class Tabs<T extends ElementType | undefined = 'div'> extends Component<
    PolymorphicClassProps<T, TabsProps>
> {
    static displayName = 'Tabs';

    declare readonly props: PolymorphicClassProps<T, TabsProps>;

    protected get componentProps(): Readonly<TabsProps & AsProps> {
        return this.props;
    }

    get tabs() {
        return Children.toArray(this.componentProps.children)
            .filter(child => typeof child !== 'string' || child.trim())
            .map(child => {
                // Server component boundaries may wrap Tab in a lazy client reference.
                if (
                    !isValidElement<TabProps>(child) ||
                    typeof child.props.eventKey !== 'string' ||
                    !('label' in child.props)
                )
                    throw new TypeError('Tabs children must be Tab elements.');

                return child;
            });
    }

    root = createRef<HTMLDivElement>();
    pendingHash?: string;
    pendingLifecycle?: { previous: HTMLElement | null; next: HTMLElement; key: string };
    cancelTransition?: () => void;

    componentDidMount() {
        window.addEventListener('hashchange', this.handleHash);
        this.handleHash();
    }

    componentDidUpdate(previous: TabsProps) {
        if (
            previous.activeKey !== this.componentProps.activeKey &&
            this.componentProps.activeKey !== undefined &&
            this.applySelection(this.componentProps.activeKey)
        )
            return;

        this.scheduleLifecycle();
        this.scrollHashTarget();
    }

    componentWillUnmount() {
        window.removeEventListener('hashchange', this.handleHash);
        this.cancelTransition?.();
    }

    scheduleLifecycle() {
        const pending = this.pendingLifecycle;
        if (!pending) return;

        this.pendingLifecycle = undefined;
        this.cancelTransition?.();
        if (pending.previous)
            dispatchLifecycle(pending.previous, 'hidden.bs.tab', this.componentProps.onHidden, {
                relatedTarget: pending.next
            });
        const pane = document.getElementById(this.panelId(pending.key));
        const target = pane ?? pending.next;

        this.cancelTransition = executeAfterTransition(
            () => this.finishLifecycle(pending),
            target,
            this.componentProps.fade !== false && getTransitionDurationFromElement(target) > 0
        );
    }

    finishLifecycle({ previous, next, key }: NonNullable<Tabs['pendingLifecycle']>) {
        if (this.activeKey !== key || !next.isConnected) return;

        dispatchLifecycle(next, 'shown.bs.tab', this.componentProps.onShown, {
            relatedTarget: previous
        });
    }

    handleHash = () => {
        const target = getHashTarget();
        const tab = this.tabs.find(
            ({ props }) =>
                props.hash &&
                !props.disabled &&
                target?.id === this.panelId(props.eventKey) &&
                this.root.current?.contains(target)
        );
        this.pendingHash = tab?.props.eventKey;
        if (!this.pendingHash) return;

        if (this.pendingHash !== this.activeKey) this.activate(this.pendingHash);
        this.scrollHashTarget();
    };

    scrollHashTarget = () => {
        const { pendingHash } = this;
        const target = getHashTarget();
        if (
            !pendingHash ||
            pendingHash !== this.activeKey ||
            target?.id !== this.panelId(pendingHash) ||
            target.hidden ||
            !this.root.current?.contains(target)
        )
            return;

        this.pendingHash = undefined;
        target.scrollIntoView();
    };

    @observable accessor selectedKey =
        this.componentProps.activeKey ??
            this.componentProps.defaultActiveKey ??
            this.tabs.find(({ props }) => !props.disabled)?.props.eventKey ??
            this.tabs[0]?.props.eventKey ??
            '';

    get activeKey() {
        const key = this.selectedKey;

        return this.tabs.some(({ props }) => props.eventKey === key && !props.disabled)
            ? key
            : (this.tabs.find(({ props }) => !props.disabled)?.props.eventKey ?? '');
    }

    get orientation() {
        return (
            this.componentProps.orientation ??
            (this.componentProps.vertical ? 'vertical' : 'horizontal')
        );
    }

    handleClick = (event: MouseEvent<HTMLDivElement>) => {
        this.componentProps.onClick?.(event);

        if (event.defaultPrevented) return;

        const button = (event.target as Element).closest<HTMLButtonElement>('[data-tab-index]');
        const tab = button && this.tabs[Number(button.dataset.tabIndex)]?.props;

        if (!tab || tab.disabled) return;

        this.activate(tab.eventKey);
    };

    handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        this.componentProps.onKeyDown?.(event);

        if (event.defaultPrevented) return;

        const button = (event.target as Element).closest<HTMLButtonElement>('[data-tab-index]');
        const index = Number(button?.dataset.tabIndex);
        const { tabs } = this;
        if (!button || Number.isNaN(index)) return;

        const horizontal = this.orientation !== 'vertical';
        const previous = horizontal ? event.key === 'ArrowLeft' : event.key === 'ArrowUp';
        const next = horizontal ? event.key === 'ArrowRight' : event.key === 'ArrowDown';
        const enabled = tabs
            .map(({ props }, tabIndex) => (props.disabled ? -1 : tabIndex))
            .filter(tabIndex => tabIndex >= 0);
        const currentPosition = enabled.indexOf(index);
        const destination =
            event.key === 'Home'
                ? enabled[0]
                : event.key === 'End'
                  ? enabled.at(-1)
                  : previous
                    ? enabled[(currentPosition - 1 + enabled.length) % enabled.length]
                    : next
                      ? enabled[(currentPosition + 1) % enabled.length]
                      : undefined;
        if (destination === undefined) return;

        event.preventDefault();
        const tab = tabs[destination];

        this.activate(tab.props.eventKey);
        this.root.current
            ?.querySelector<HTMLButtonElement>(`[data-tab-index="${destination}"]`)
            ?.focus();
    };

    @action
    activate = (key: string) => {
        if (key === this.activeKey) return;

        if (this.componentProps.activeKey === undefined && !this.applySelection(key)) return;
        this.componentProps.onChange?.(key);
    };

    @action
    applySelection = (key: string) => {
        if (
            key === this.activeKey ||
            !this.tabs.some(({ props }) => props.eventKey === key && !props.disabled)
        )
            return false;
        const next = document.getElementById(this.tabId(key));
        if (!next || !this.root.current?.contains(next)) return false;

        const previous = document.getElementById(this.tabId(this.activeKey));
        const hide = previous
            ? dispatchLifecycle(previous, 'hide.bs.tab', this.componentProps.onHide, {
                  relatedTarget: next
              })
            : undefined;
        const show = dispatchLifecycle(next, 'show.bs.tab', this.componentProps.onShow, {
            relatedTarget: previous
        });
        if (hide?.defaultPrevented || show.defaultPrevented) return false;

        this.pendingLifecycle = { previous, next, key };
        this.selectedKey = key;

        return true;
    };

    tabId = (key: string) => `${this.componentProps.id}-tab-${encodeURIComponent(key)}`;

    panelId = (key: string) => `${this.componentProps.id}-panel-${encodeURIComponent(key)}`;

    renderTabs = () => {
        const { variant = 'tabs', fill, justified, cardHeader, navbar } = this.componentProps;
        const { orientation } = this;
        const listGroup = variant === 'list-group';
        const tabListProps = {
            role: 'tablist' as const,
            'aria-label': this.componentProps['aria-label'] ?? 'Tabs',
            'aria-orientation': orientation,
            children: this.tabs.map(({ props: tab }, index) => {
                const active = tab.eventKey === this.activeKey;
                const triggerProps = {
                    id: this.tabId(tab.eventKey),
                    type: 'button' as const,
                    role: 'tab',
                    'data-tab-index': index,
                    'aria-controls': this.panelId(tab.eventKey),
                    'aria-selected': active,
                    'aria-disabled': tab.disabled || undefined,
                    tabIndex: active ? 0 : -1,
                    disabled: tab.disabled,
                    className: classNames({ active }, tab.disabled && 'disabled'),
                    children: tab.label
                };

                return listGroup ? (
                    <ListGroupItem key={tab.eventKey} as="button" {...triggerProps} action />
                ) : (
                    <NavLink key={tab.eventKey} as="button" {...triggerProps} />
                );
            })
        };

        return listGroup ? (
            <ListGroup as="div" {...tabListProps} />
        ) : (
            <Nav
                as="div"
                {...tabListProps}
                variant={variant}
                vertical={orientation === 'vertical'}
                {...{ fill, justified, cardHeader, navbar }}
            />
        );
    };

    renderPanels = () => {
        const { fade = true } = this.componentProps;

        return (
            <div className="tab-content">
                {this.tabs.map(tab => {
                    const { eventKey, className } = tab.props;
                    const active = eventKey === this.activeKey;

                    return cloneElement(tab, {
                        key: eventKey,
                        id: this.panelId(eventKey),
                        role: 'tabpanel',
                        'aria-labelledby': this.tabId(eventKey),
                        'aria-hidden': !active,
                        tabIndex: tab.props.tabIndex ?? 0,
                        className: classNames(
                            'tab-pane',
                            { active, show: active && fade },
                            !fade && 'tab-pane-instant',
                            className
                        ),
                        hidden: !active
                    });
                })}
            </div>
        );
    };

    render() {
        const Root: ElementType = this.componentProps.as ?? 'div';

        const {
            as: _as,
            activeKey: _activeKey,
            className,
            defaultActiveKey: _defaultActiveKey,
            fade: _fade,
            onChange: _onChange,
            onShow: _onShow,
            onShown: _onShown,
            onHide: _onHide,
            onHidden: _onHidden,
            onClick: _onClick,
            onKeyDown: _onKeyDown,
            id: _id,
            orientation: _orientation,
            children: _children,
            variant: _variant,
            vertical: _vertical,
            fill: _fill,
            justified: _justified,
            cardHeader: _cardHeader,
            navbar: _navbar,
            ...props
        } = this.componentProps;

        return (
            <Root
                {...props}
                ref={this.root}
                id={this.componentProps.id}
                className={className}
                onClick={this.handleClick}
                onKeyDown={this.handleKeyDown}
            >
                {this.renderTabs()}
                {this.renderPanels()}
            </Root>
        );
    }
}
