export type LifecycleCallback<E extends Event = Event> = (event: E) => unknown;

export interface LifecycleProps {
    onShow?: LifecycleCallback;
    onShown?: LifecycleCallback;
    onHide?: LifecycleCallback;
    onHidden?: LifecycleCallback;
}

export function dispatchLifecycle<D extends object>(
    target: Element,
    type: string,
    callback: LifecycleCallback<Event & D> | undefined,
    detail: D
) {
    const event = Object.assign(new Event(type, { bubbles: true, cancelable: true }), detail);

    target.dispatchEvent(event);
    callback?.(event);

    return event;
}
