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
    ComponentPropsWithRef,
    createRef,
    ElementType,
    FC,
    MouseEvent,
    ReactNode,
    Ref
} from 'react';
import { Timestamp, uniqueID } from 'web-utility';

import { dispatchLifecycle, LifecycleProps } from '../Helper/Lifecycle';
import { AsProps, polymorphic } from '../Helper/Polymorphic';
import type { ComponentTheme } from './Button';
import { CloseButton } from './CloseButton';

export type ToastPosition =
    | 'top-start'
    | 'top-center'
    | 'top-end'
    | 'middle-start'
    | 'middle-center'
    | 'middle-end'
    | 'bottom-start'
    | 'bottom-center'
    | 'bottom-end';

const TOAST_POSITION_CLASSES: Record<ToastPosition, string> = {
    'top-start': 'top-0 start-0',
    'top-center': 'top-0 start-50 translate-middle-x',
    'top-end': 'top-0 end-0',
    'middle-start': 'top-50 start-0 translate-middle-y',
    'middle-center': 'top-50 start-50 translate-middle',
    'middle-end': 'top-50 end-0 translate-middle-y',
    'bottom-start': 'bottom-0 start-0',
    'bottom-center': 'bottom-0 start-50 translate-middle-x',
    'bottom-end': 'bottom-0 end-0'
};

export interface ToastMessage extends Pick<
    ToastItemProps,
    'theme' | 'translucent' | 'instant' | 'role'
> {
    id?: string;
    title?: ReactNode;
    body: ReactNode;
    delay?: number;
}

interface ToastEntry extends ToastMessage {
    openedAt: number;
    closedAt?: number;
    timer?: ReturnType<typeof setTimeout>;
    resolve?: (value: ToastEntry) => void;
}

export interface ToastContainerProps extends ComponentPropsWithRef<'div'> {
    position?: ToastPosition | 'static';
}

export const ToastContainer = polymorphic<ToastContainerProps>(
    ({
        as: Root = 'div',
        position = 'top-end',
        className,
        'aria-live': ariaLive = 'polite',
        'aria-atomic': ariaAtomic = true,
        ...props
    }) => {
        const isStatic = position === 'static';

        return (
            <Root
                {...props}
                className={classNames(
                    'toast-container',
                    !isStatic && 'position-fixed',
                    !isStatic && 'p-3',
                    isStatic ? 'position-static' : TOAST_POSITION_CLASSES[position],
                    className
                )}
                aria-live={ariaLive}
                aria-atomic={ariaAtomic}
            />
        );
    }
);
ToastContainer.displayName = 'ToastContainer';

export interface ToastItemProps extends ComponentPropsWithRef<'div'>, LifecycleProps {
    theme?: ComponentTheme;
    show?: boolean;
    translucent?: boolean;
    instant?: boolean;
}

interface ToastItemComponentProps extends Omit<ToastItemProps, 'ref'>, AsProps {
    forwardedRef?: Ref<HTMLDivElement>;
}

@observer
class ToastItemComponent extends Component<ToastItemComponentProps> {
    @observable accessor visible = this.props.show ?? true;
    root = createRef<HTMLDivElement>();
    pending?: boolean;
    cancelTransition?: () => void;

    componentDidUpdate(previous: ToastItemComponentProps) {
        const show = this.props.show ?? true;
        if (show !== (previous.show ?? true) && this.applyVisibility(show)) return;

        if (this.pending !== undefined && this.root.current) {
            const visible = this.pending;
            const element = this.root.current;
            this.pending = undefined;
            this.cancelTransition?.();
            this.cancelTransition = executeAfterTransition(
                () => {
                    if (this.visible !== visible || !element.isConnected) return;

                    const callback = visible ? this.props.onShown : this.props.onHidden;
                    dispatchLifecycle(
                        element,
                        `${visible ? 'shown' : 'hidden'}.bs.toast`,
                        callback,
                        {}
                    );
                },
                element,
                !this.props.instant && getTransitionDurationFromElement(element) > 0
            );
        }
    }

    componentWillUnmount() {
        this.cancelTransition?.();
    }

    @action
    applyVisibility = (visible: boolean) => {
        const element = this.root.current;
        if (!element || visible === this.visible) return false;
        const callback = visible ? this.props.onShow : this.props.onHide;
        const event = dispatchLifecycle(
            element,
            `${visible ? 'show' : 'hide'}.bs.toast`,
            callback,
            {}
        );
        if (event.defaultPrevented) return false;

        this.pending = visible;
        this.visible = visible;

        return true;
    };

    setRef = (element: HTMLDivElement | null) => {
        this.root.current = element;
        const { forwardedRef } = this.props;
        if (typeof forwardedRef === 'function') forwardedRef(element);
        else if (forwardedRef) forwardedRef.current = element;
    };

    render() {
        const {
            as: Root = 'div',
            forwardedRef: _forwardedRef,
            theme,
            show: _show,
            translucent,
            instant,
            role = 'status',
            className,
            onShow: _onShow,
            onShown: _onShown,
            onHide: _onHide,
            onHidden: _onHidden,
            ...props
        } = this.props;

        return (
            <Root
                {...props}
                ref={this.setRef}
                className={classNames(
                    'toast',
                    {
                        show: this.visible,
                        'toast-translucent': translucent,
                        'toast-instant': instant
                    },
                    theme && `theme-${theme}`,
                    className
                )}
                role={role}
            />
        );
    }
}

export const ToastItem = polymorphic<ToastItemProps>(({ ref, ...props }) => (
    <ToastItemComponent {...props} forwardedRef={ref} />
));
ToastItem.displayName = 'ToastItem';

export const ToastHeader = polymorphic<ComponentPropsWithRef<'div'>>(
    ({ as: Root = 'div', className, ...props }) => (
        <Root {...props} className={classNames('toast-header', className)} />
    )
);
ToastHeader.displayName = 'ToastHeader';

export const ToastBody = polymorphic<ComponentPropsWithRef<'div'>>(
    ({ as: Root = 'div', className, ...props }) => (
        <Root {...props} className={classNames('toast-body', className)} />
    )
);
ToastBody.displayName = 'ToastBody';

export class Toast {
    @observable
    accessor messages: ToastEntry[] = [];

    Component: FC<{ position?: ToastPosition }> = observer(({ position }) => (
        <ToastContainer position={position} onClick={this.handleDismiss}>
            {this.messages.map(this.renderMessage)}
        </ToastContainer>
    ));

    renderMessage = ({
        id,
        openedAt,
        title,
        body,
        theme,
        translucent,
        instant,
        role,
        delay = 3000
    }: ToastEntry) => {
        const showHeader = !!title || delay === 0;
        const elapsed = this.TimeScalar.distanceOf<Timestamp>(Date.now(), openedAt).toShortString();

        return (
            <ToastItem
                key={id}
                theme={theme}
                translucent={translucent}
                instant={instant}
                role={role}
            >
                {showHeader && (
                    <ToastHeader>
                        <strong className="me-auto">{title}</strong>
                        <small>{elapsed}</small>
                        <CloseButton data-toast-dismiss={id} />
                    </ToastHeader>
                )}
                <ToastBody>{body}</ToastBody>
            </ToastItem>
        );
    };

    handleDismiss = ({ target }: MouseEvent<HTMLDivElement>) => {
        if (!(target instanceof Element)) return;

        const id = target.closest<HTMLElement>('[data-toast-dismiss]')?.dataset.toastDismiss;
        if (id) this.close(id);
    };

    constructor(public TimeScalar = Timestamp) {
        this.Component.displayName = 'ToastComponent';
    }

    @action
    open(message: ToastMessage) {
        const id = message.id ?? uniqueID();
        this.close(id);

        const openedAt = Date.now();
        const { promise, resolve } = Promise.withResolvers<ToastEntry>();
        const timer =
            message.delay === 0
                ? undefined
                : setTimeout(() => this.close(id), message.delay ?? 3000);

        const item: ToastEntry = { ...message, id, openedAt, resolve, timer };

        this.messages = [...this.messages, item];

        return promise;
    }

    @action
    close(id: string) {
        const message = this.messages.find(message => message.id === id);
        if (!message) return;

        const { resolve, timer, ...item } = message;

        clearTimeout(timer);
        resolve?.({ ...item, closedAt: Date.now() } as ToastEntry);

        this.messages = this.messages.filter(message => message.id !== id);
    }
}
