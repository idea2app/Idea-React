'use client';

import { action, observable } from 'mobx';
import { observer } from 'mobx-react';
import { Component, MouseEvent } from 'react';

import { Button } from '../../../../source/Base/Button';
import { DatePickerButton } from '../../../../source/Form/DatePicker';
import { FormLabel } from '../../../../source/Form/Primitives';

const localDate = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

@observer
export class DatePresets extends Component {
    static displayName = 'DatePresets';

    @observable
    accessor dates: string[] = [];

    @observable
    accessor version = 0;

    @action
    handlePreset = ({ currentTarget }: MouseEvent<HTMLButtonElement>) => {
        const end = new Date();
        const start = new Date(end);
        start.setDate(end.getDate() - Number(currentTarget.value) + 1);
        this.dates = [localDate(start), localDate(end)];
        this.version++;
    };

    render() {
        return (
            <div className="d-flex flex-column align-items-start gap-2">
                <FormLabel as="span" id="reportDatesLabel" className="mb-0">
                    Report dates
                </FormLabel>
                <DatePickerButton
                    key={this.version}
                    leadingIcon="calendar-week"
                    selectionMode="multiple-ranged"
                    selectedDates={this.dates}
                    theme="secondary"
                    variant="outline"
                    options={{ locale: 'en-US' }}
                    aria-labelledby="reportDatesLabel"
                >
                    MM/DD/YYYY – MM/DD/YYYY
                </DatePickerButton>
                <div
                    className="d-flex flex-wrap gap-2"
                    role="group"
                    aria-label="Report date presets"
                >
                    {[
                        ['1', 'Today'],
                        ['7', 'Last 7 days'],
                        ['30', 'Last 30 days']
                    ].map(([value, label]) => (
                        <Button
                            key={value}
                            value={value}
                            size="sm"
                            theme="secondary"
                            variant="outline"
                            onClick={this.handlePreset}
                        >
                            {label}
                        </Button>
                    ))}
                </div>
            </div>
        );
    }
}
