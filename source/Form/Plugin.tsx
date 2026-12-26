'use client';

import { ignoreFlowCancellation, latest, waitFor } from 'mobx-restful';
import { Component, createRef } from 'react';

interface Disposable {
    dispose(): void;
}

export abstract class FormPlugin<
    P,
    I extends Disposable,
    E extends HTMLElement = HTMLDivElement
> extends Component<P> {
    protected element = createRef<E>();
    protected instance?: I;

    protected abstract load(): Promise<(element: E) => I>;
    protected abstract configurationChanged(previous: P): boolean;

    protected updatePlugin() {}

    componentDidMount() {
        ignoreFlowCancellation(this.initialize());
    }

    componentDidUpdate(previous: P) {
        if (this.configurationChanged(previous)) {
            this.dispose();
            ignoreFlowCancellation(this.initialize());
        } else this.updatePlugin();
    }

    componentWillUnmount() {
        this.dispose();
    }

    private initialize = latest(function* (this: FormPlugin<P, I, E>) {
        const create = yield* waitFor(this.load());

        const element = this.element.current;
        if (!element) return;

        this.instance = create(element);
        this.updatePlugin();
    });

    protected dispose() {
        this.initialize.cancel();
        this.instance?.dispose();
        this.instance = undefined;
    }
}
