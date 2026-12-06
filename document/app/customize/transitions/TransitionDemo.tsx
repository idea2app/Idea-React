'use client';

import { action, observable } from 'mobx';
import { observer } from 'mobx-react';
import { Component } from 'react';

import { Button } from '../../../../source/Base/Button';
import { ToastBody, ToastItem } from '../../../../source/Base/Toast';
import * as style from './style.module.less';

@observer
export class TransitionDemo extends Component {
    static displayName = 'TransitionDemo';

    @observable accessor visible = true;

    @action
    toggle = () => (this.visible = !this.visible);

    render() {
        return (
            <>
                <ToastItem id="transition-toast" show={this.visible} className={style.slide}>
                    <ToastBody>This toast slides as it fades.</ToastBody>
                </ToastItem>
                <Button
                    className="mt-3"
                    variant="solid"
                    theme="primary"
                    aria-controls="transition-toast"
                    aria-expanded={this.visible}
                    onClick={this.toggle}
                >
                    {this.visible ? 'Hide toast' : 'Show toast'}
                </Button>
            </>
        );
    }
}
