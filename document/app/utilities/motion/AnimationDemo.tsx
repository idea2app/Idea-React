'use client';

import { Component, createRef, PropsWithChildren } from 'react';

import { Button } from '../../../../source/Base/Button';
import { Icon } from '../../../../source/Extension/Icon';

export class AnimationDemo extends Component<PropsWithChildren<{ id: string; label: string }>> {
    static displayName = 'AnimationDemo';

    target = createRef<HTMLDivElement>();

    replay = () => {
        for (const animation of this.target.current?.getAnimations({ subtree: true }) ?? [])
            if (animation instanceof CSSAnimation) {
                animation.currentTime = 0;
                animation.play();
            }
    };

    render() {
        const { id, label, children } = this.props;

        return (
            <div className="d-flex align-items-center gap-3">
                <div ref={this.target} id={id} className="flex-grow-1 min-w-0">
                    {children}
                </div>
                <Button
                    size="xs"
                    variant="text"
                    theme="secondary"
                    aria-label={`Replay ${label} animation`}
                    aria-controls={id}
                    onClick={this.replay}
                >
                    <Icon name="arrow-counterclockwise" aria-hidden="true" />
                    Replay
                </Button>
            </div>
        );
    }
}
