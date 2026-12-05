'use client';

import type Datepicker from 'bootstrap/js/src/datepicker.js';
import { action, observable } from 'mobx';
import { observer } from 'mobx-react';
import { Component, createRef, MouseEvent } from 'react';
import { createPortal } from 'react-dom';

import { Button } from '../../../../source/Base/Button';
import { DatePickerButton } from '../../../../source/Form/DatePicker';

@observer
export class CalendarActions extends Component {
    static displayName = 'CalendarActions';

    trigger = createRef<HTMLButtonElement>();
    picker?: Datepicker;
    popup?: HTMLElement;
    observer?: MutationObserver;

    @observable accessor actions: HTMLDivElement | undefined = undefined;

    @action
    mountActions(popup: HTMLElement, picker: Datepicker) {
        if (this.popup === popup) return;

        this.observer?.disconnect();
        this.actions?.remove();

        this.popup = popup;
        this.picker = picker;
        this.actions = document.createElement('div');
        this.actions.className = 'd-grid grid-cols-2 gap-2 mt-3';
        this.attachActions();
        this.observer = new MutationObserver(this.attachActions);
        this.observer.observe(popup, { childList: true });
    }

    attachActions = () => {
        if (this.popup && this.actions && !this.popup.contains(this.actions))
            this.popup.append(this.actions);
    };

    handleShown = async () => {
        const trigger = this.trigger.current;
        if (!trigger) return;

        const { default: Datepicker } = await import('bootstrap/js/src/datepicker.js');
        if (this.trigger.current !== trigger || trigger.getAttribute('aria-expanded') !== 'true')
            return;

        const id = trigger.getAttribute('aria-controls');
        const root = trigger.getRootNode();
        const popup =
            id && (root instanceof Document || root instanceof ShadowRoot)
                ? root.getElementById(id)
                : null;
        const picker = Datepicker.getInstance(trigger);
        if (!popup || !picker) throw new Error('Date picker popup is not available');

        this.mountActions(popup, picker);
    };

    handleAction = ({ currentTarget }: MouseEvent<HTMLButtonElement>) => {
        if (!this.picker) throw new Error('Date picker is not available');

        this.picker.setSelectedDates(currentTarget.value === 'today' ? [new Date()] : []);
        void this.picker.hide();
        this.trigger.current?.focus();
    };

    componentWillUnmount() {
        this.observer?.disconnect();
        this.actions?.remove();
    }

    render() {
        return (
            <>
                <span id="calendarActionsLabel" className="visually-hidden">
                    Appointment date
                </span>
                <DatePickerButton
                    ref={this.trigger}
                    id="calendarActionsTrigger"
                    leadingIcon="calendar-week"
                    variant="outline"
                    theme="secondary"
                    aria-labelledby="calendarActionsLabel calendarActionsTrigger"
                    onShown={this.handleShown}
                >
                    Choose a date…
                </DatePickerButton>
                {this.actions &&
                    createPortal(
                        <>
                            <Button
                                value="today"
                                variant="solid"
                                size="sm"
                                theme="secondary"
                                onClick={this.handleAction}
                            >
                                Today
                            </Button>
                            <Button
                                value="clear"
                                variant="text"
                                size="sm"
                                theme="secondary"
                                onClick={this.handleAction}
                            >
                                Clear
                            </Button>
                        </>,
                        this.actions
                    )}
            </>
        );
    }
}
