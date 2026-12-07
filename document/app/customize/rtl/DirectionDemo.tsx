'use client';

import { action, observable } from 'mobx';
import { observer } from 'mobx-react';
import { ChangeEvent, Component } from 'react';

import { FormField, FormLabel } from '../../../../source/Form/Primitives';
import { FormSwitch } from '../../../../source/Form/Switch';

@observer
export class DirectionDemo extends Component {
    static displayName = 'DirectionDemo';

    @observable accessor rtl = false;
    originalDirection: string | null = null;
    originalLanguage: string | null = null;

    @action
    componentDidMount() {
        const root = document.documentElement;

        this.originalDirection = root.getAttribute('dir');
        this.originalLanguage = root.getAttribute('lang');
        this.rtl = root.dir === 'rtl';
    }

    componentWillUnmount() {
        const root = document.documentElement;

        if (this.originalDirection === null) root.removeAttribute('dir');
        else root.setAttribute('dir', this.originalDirection);

        if (this.originalLanguage === null) root.removeAttribute('lang');
        else root.setAttribute('lang', this.originalLanguage);
    }

    @action
    handleChange = ({ currentTarget }: ChangeEvent<HTMLInputElement>) => {
        this.rtl = currentTarget.checked;

        document.documentElement.dir = this.rtl ? 'rtl' : 'ltr';
        document.documentElement.lang = this.rtl ? 'ar' : 'en';
    };

    render() {
        return (
            <FormField>
                <FormSwitch
                    inputId="rtl-direction"
                    checked={this.rtl}
                    onChange={this.handleChange}
                />
                <FormLabel htmlFor="rtl-direction" plain>
                    Enable RTL mode
                </FormLabel>
            </FormField>
        );
    }
}
