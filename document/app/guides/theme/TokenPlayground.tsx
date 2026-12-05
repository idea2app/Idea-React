'use client';

import { action, computed, observable } from 'mobx';
import { observer } from 'mobx-react';
import { ChangeEvent, Component, CSSProperties } from 'react';

import { Alert } from '../../../../source/Base/Alert';
import { Button } from '../../../../source/Base/Button';
import { Card } from '../../../../source/Base/Card';
import { FormControl, FormSelect } from '../../../../source/Form/Control';
import { FormLabel } from '../../../../source/Form/Primitives';
import { Stack } from '../../../../source/Helper/Stack';

@observer
export class TokenPlayground extends Component {
    static displayName = 'TokenPlayground';

    @observable accessor radius = '0.5';
    @observable accessor spacer = '1';
    @observable accessor color = 'blue';
    @observable accessor scope = 'all';

    @computed
    get tokens() {
        const { radius, spacer, color, scope } = this;
        const primary = `var(--bs-${color}-500)`;
        const tokens: CSSProperties & Record<`--bs-${string}`, string> = {
            '--bs-radius-5': `${radius}rem`,
            '--bs-radius-7': `${Number(radius) * 1.5}rem`,
            '--bs-spacer': `${spacer}rem`,
            '--bs-spacer-6': `${Number(spacer) * 1.25}rem`,
            '--bs-primary-base': primary,
            '--bs-primary-bg': primary
        };

        if (scope === 'all') {
            tokens['--bs-primary-fg'] =
                `light-dark(var(--bs-${color}-600), var(--bs-${color}-400))`;
            tokens['--bs-primary-fg-emphasis'] =
                `light-dark(var(--bs-${color}-800), var(--bs-${color}-200))`;
            tokens['--bs-primary-bg-subtle'] =
                `light-dark(var(--bs-${color}-100), var(--bs-${color}-900))`;
            tokens['--bs-primary-bg-muted'] =
                `light-dark(var(--bs-${color}-200), var(--bs-${color}-800))`;
            tokens['--bs-primary-border'] =
                `light-dark(var(--bs-${color}-300), var(--bs-${color}-600))`;
            tokens['--bs-primary-focus-ring'] =
                `light-dark(color-mix(in oklch, ${primary} 50%, var(--bs-bg-body)), color-mix(in oklch, ${primary} 75%, var(--bs-bg-body)))`;
            tokens['--bs-primary-contrast'] = 'var(--bs-white)';
        }

        return tokens;
    }

    @action
    handleRadius = ({ currentTarget }: ChangeEvent<HTMLSelectElement>) =>
        (this.radius = currentTarget.value);

    @action
    handleSpacer = ({ currentTarget }: ChangeEvent<HTMLSelectElement>) =>
        (this.spacer = currentTarget.value);

    @action
    handleColor = ({ currentTarget }: ChangeEvent<HTMLSelectElement>) =>
        (this.color = currentTarget.value);

    @action
    handleScope = ({ currentTarget }: ChangeEvent<HTMLSelectElement>) =>
        (this.scope = currentTarget.value);

    render() {
        return (
            <Stack className="gap-4">
                <div className="d-flex flex-wrap gap-3">
                    <div>
                        <FormLabel htmlFor="token-radius">Radius</FormLabel>
                        <FormSelect
                            id="token-radius"
                            value={this.radius}
                            onChange={this.handleRadius}
                        >
                            {['0', '0.25', '0.5', '0.75', '1', '1.25', '1.5'].map(value => (
                                <option key={value} value={value}>
                                    {value}rem
                                </option>
                            ))}
                        </FormSelect>
                    </div>
                    <div>
                        <FormLabel htmlFor="token-spacer">Spacer</FormLabel>
                        <FormSelect
                            id="token-spacer"
                            value={this.spacer}
                            onChange={this.handleSpacer}
                        >
                            {['0.75', '1', '1.25', '1.5'].map(value => (
                                <option key={value} value={value}>
                                    {value}rem
                                </option>
                            ))}
                        </FormSelect>
                    </div>
                    <div>
                        <FormLabel htmlFor="token-color">Primary</FormLabel>
                        <FormSelect id="token-color" value={this.color} onChange={this.handleColor}>
                            {['blue', 'purple', 'pink', 'orange', 'green'].map(value => (
                                <option key={value} value={value}>
                                    {value}
                                </option>
                            ))}
                        </FormSelect>
                    </div>
                    <div>
                        <FormLabel htmlFor="token-scope">Remint</FormLabel>
                        <FormSelect id="token-scope" value={this.scope} onChange={this.handleScope}>
                            <option value="base">Base</option>
                            <option value="all">All</option>
                        </FormSelect>
                    </div>
                </div>

                <Stack className="gap-5" style={this.tokens}>
                    <div className="d-flex flex-wrap gap-2 align-items-center">
                        <Button theme="primary" variant="solid">
                            Button
                        </Button>
                        <FormControl
                            className="w-auto"
                            defaultValue="Input"
                            aria-label="Example input"
                        />
                    </div>
                    <Alert theme="primary" className="mb-0">
                        A token change reaches multiple components.
                    </Alert>
                    <Card theme="primary" subtle body>
                        <h3 className="fs-md">Card</h3>
                        <p className="mb-0">
                            Padding follows the spacer; corners follow the radius.
                        </p>
                    </Card>
                </Stack>
            </Stack>
        );
    }
}
