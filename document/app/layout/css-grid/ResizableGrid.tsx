'use client';

import { action, observable } from 'mobx';
import { observer } from 'mobx-react';
import { ChangeEvent, Component, createRef, PropsWithChildren } from 'react';

import { FormRange } from '../../../../source/Form/Range';

type ResizableGridProps = PropsWithChildren<{ id: string }>;

@observer
export class ResizableGrid extends Component<ResizableGridProps> {
    static displayName = 'ResizableGrid';

    root = createRef<HTMLDivElement>();

    @observable accessor width = 768;
    @observable accessor actualWidth = 0;

    resizeObserver?: ResizeObserver;

    @action
    resize = ({ currentTarget }: ChangeEvent<HTMLInputElement>) =>
        (this.width = Number(currentTarget.value));

    @action
    measure = ([entry]: ResizeObserverEntry[]) => (this.actualWidth = entry.contentRect.width);

    componentDidMount() {
        this.resizeObserver = new ResizeObserver(this.measure);
        this.resizeObserver.observe(this.root.current!);
    }

    componentWillUnmount() {
        this.resizeObserver?.disconnect();
    }

    render() {
        const { id, children } = this.props;
        const { width, actualWidth } = this;
        const breakpoint =
            actualWidth >= 1536
                ? '2xl'
                : actualWidth >= 1280
                  ? 'xl'
                  : actualWidth >= 1024
                    ? 'lg'
                    : actualWidth >= 768
                      ? 'md'
                      : actualWidth >= 576
                        ? 'sm'
                        : 'xs';

        return (
            <div>
                <label htmlFor={id}>
                    Grid width: {Math.round(actualWidth)}px ({breakpoint})
                </label>
                <FormRange id={id} min={320} max={1536} value={width} onChange={this.resize} />
                <div ref={this.root} className="max-w-100" style={{ width }}>
                    {children}
                </div>
            </div>
        );
    }
}
