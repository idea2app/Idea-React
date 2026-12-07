'use client';

import { action, observable } from 'mobx';
import { observer } from 'mobx-react';
import { Component } from 'react';

import { Button } from '../../../../source/Base/Button';
import { Fade } from '../../../../source/Base/Fade';
import * as style from './style.module.less';

@observer
export class FadeDemo extends Component<{ custom?: boolean }> {
    static displayName = 'FadeDemo';

    @observable accessor visible = true;

    @action
    toggle = () => (this.visible = !this.visible);

    render() {
        const { custom = false } = this.props;
        const id = custom ? 'custom-fade-example' : 'fade-example';

        return (
            <>
                <Fade in={this.visible} className={custom ? style.customFade : ''}>
                    <div id={id} className="p-3 border rounded" aria-hidden={!this.visible}>
                        {custom ? 'A slower fade transition.' : 'A default fade transition.'}
                    </div>
                </Fade>
                <Button
                    className="mt-3"
                    variant="solid"
                    theme="primary"
                    aria-controls={id}
                    aria-expanded={this.visible}
                    onClick={this.toggle}
                >
                    {`${this.visible ? 'Hide' : 'Show'} ${custom ? 'slower' : 'default'} fade`}
                </Button>
            </>
        );
    }
}
