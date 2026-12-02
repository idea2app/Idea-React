'use client';

import { action, observable } from 'mobx';
import { observer } from 'mobx-react';
import { Component, createRef, PropsWithChildren } from 'react';

import styles from './resizable.module.less';

@observer
export class ResizableExample extends Component<PropsWithChildren> {
    static displayName = 'ResizableExample';

    resizer = createRef<HTMLDivElement>();

    @observable
    accessor width: number | undefined;

    observer?: ResizeObserver;

    @action
    setWidth = ([entry]: ResizeObserverEntry[]) => (this.width = entry.contentRect.width);

    componentDidMount() {
        this.observer = new ResizeObserver(this.setWidth);
        this.observer.observe(this.resizer.current!);
    }

    componentWillUnmount() {
        this.observer?.disconnect();
    }

    render() {
        return (
            <div className="position-relative">
                <div
                    ref={this.resizer}
                    className={`${styles.resizer} border border-1 w-100 max-w-100 overflow-auto`}
                />
                <div
                    className="position-absolute top-0 start-0 w-100"
                    style={{ width: this.width }}
                >
                    {this.props.children}
                </div>
            </div>
        );
    }
}
