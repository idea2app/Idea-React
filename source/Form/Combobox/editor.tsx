'use client';

import type BootstrapCombobox from 'bootstrap/js/src/combobox.js';
import classNames from 'classnames';
import { ignoreFlowCancellation, latest, waitFor } from 'mobx-restful';
import { Component, ComponentPropsWithRef, createRef, ElementType } from 'react';

import { AsProps, PolymorphicClassProps } from '../../Helper/Polymorphic';
import { splitInputProps } from '../inputProps';
import { FormValidationProps } from '../Primitives';

type InputEvent =
    | 'onBeforeInput'
    | 'onBlur'
    | `onComposition${'End' | 'Start' | 'Update'}`
    | 'onCopy'
    | 'onCut'
    | 'onFocus'
    | 'onInput'
    | 'onInvalid'
    | `onKey${'Down' | 'Press' | 'Up'}`
    | 'onPaste'
    | 'onSelect';

type InputProps = ComponentPropsWithRef<'input'>;

export type ComboboxItemEvent = Event & { value: string; item: HTMLElement };
export type ComboboxChangeEvent = Event & {
    value: string | string[];
    item: HTMLElement | null;
};
export type ComboboxChipSelectEvent = Event & { selected: string[]; items: HTMLElement[] };

type EditorProps = Omit<
    InputProps,
    keyof ComponentPropsWithRef<'div'> | 'ref' | 'type' | 'value' | 'defaultValue' | 'name'
> &
    Pick<
        InputProps,
        | InputEvent
        | `${InputEvent}Capture`
        | 'autoCapitalize'
        | 'enterKeyHint'
        | 'inputMode'
        | 'spellCheck'
        | 'tabIndex'
    >;

export type ComboboxProps = Omit<
    ComponentPropsWithRef<'div'>,
    keyof EditorProps | 'onChange' | 'defaultValue'
> &
    EditorProps &
    FormValidationProps & {
        name?: string;
        value?: string | string[];
        defaultValue?: string | string[];
        placeholder?: string;
        multiple?: boolean;
        allowCustom?: boolean;
        createOnBlur?: boolean;
        separator?: string | null;
        maxItems?: number | null;
        searchNormalize?: boolean;
        input?: string | HTMLInputElement | null;
        disabled?: boolean;
        controlSize?: 'sm' | 'lg';
        form?: string;
        menuClassName?: string;
        onChange?: (value: string | string[], event: ComboboxChangeEvent) => unknown;
        onAdd?: (event: ComboboxItemEvent) => unknown;
        onRemove?: (event: ComboboxItemEvent) => unknown;
        onChipSelect?: (event: ComboboxChipSelectEvent) => unknown;
        onShow?: (event: Event) => unknown;
        onShown?: (event: Event) => unknown;
        onHide?: (event: Event) => unknown;
        onHidden?: (event: Event) => unknown;
    };

const editorEvents = new Set<string>(
    [
        'onBeforeInput',
        'onBlur',
        'onCompositionEnd',
        'onCompositionStart',
        'onCompositionUpdate',
        'onCopy',
        'onCut',
        'onFocus',
        'onInput',
        'onInvalid',
        'onKeyDown',
        'onKeyPress',
        'onKeyUp',
        'onPaste',
        'onSelect'
    ].flatMap(name => [name, `${name}Capture`])
);

const rootAttributes = new Set([
    'accessKey',
    'contentEditable',
    'contextMenu',
    'dir',
    'draggable',
    'hidden',
    'lang',
    'role',
    'slot',
    'title',
    'translate'
]);

export class Combobox<T extends ElementType | undefined = 'div'> extends Component<
    PolymorphicClassProps<T, ComboboxProps>
> {
    declare readonly props: PolymorphicClassProps<T, ComboboxProps>;

    static displayName = 'Combobox';

    private field = createRef<HTMLDivElement>();
    private menu = createRef<HTMLDivElement>();
    private instance?: BootstrapCombobox;
    private providedInput?: HTMLInputElement | null;
    private observer?: MutationObserver;
    private chipObserver?: MutationObserver;
    private initialValues?: string[];
    private resetTimeouts = new Set<number>();

    private get options(): Readonly<ComboboxProps & AsProps> {
        return this.props;
    }

    private get plugin() {
        if (!this.instance) throw new Error('Combobox is not initialized.');

        return this.instance;
    }

    componentDidMount() {
        ignoreFlowCancellation(this.initialize());
    }

    componentDidUpdate(previous: Readonly<ComboboxProps>) {
        const {
            multiple,
            allowCustom,
            createOnBlur,
            separator,
            maxItems,
            searchNormalize,
            name,
            input
        } = this.options;

        if (
            previous.multiple !== multiple ||
            previous.allowCustom !== allowCustom ||
            previous.createOnBlur !== createOnBlur ||
            previous.separator !== separator ||
            previous.maxItems !== maxItems ||
            previous.searchNormalize !== searchNormalize ||
            previous.name !== name ||
            previous.input !== input
        ) {
            const preserve = Boolean(this.instance);
            this.dispose();
            ignoreFlowCancellation(this.initialize(preserve));

            return;
        }
        if (this.options.value !== undefined) this.selectValues(this.options.value);

        this.instance?.update();
        this.updateReadOnly();
    }

    componentWillUnmount() {
        this.dispose();
    }

    getValues = () => this.plugin.getValues();
    getSelectedValues = () => this.plugin.getSelectedValues();
    add = (value: string) => this.plugin.add(value);
    remove = (value: string | HTMLElement) => this.plugin.remove(value);
    clear = () => this.plugin.clear();
    focus = () => this.field.current?.querySelector('input')?.focus();
    show = () => this.plugin.show();
    hide = () => this.plugin.hide();
    toggle = () => this.plugin.toggle();
    update = () => this.plugin.update();
    selectChip = (
        chip: HTMLElement,
        options?: { addToSelection?: boolean; rangeSelect?: boolean }
    ) => this.plugin.selectChip(chip, options);
    clearSelection = () => this.plugin.clearSelection();
    removeSelected = () => this.plugin.removeSelected();

    private initialize = latest(function* (this: Combobox<T>, preserve = false) {
        const [{ default: Plugin }, { getElement }] = yield* waitFor(
            Promise.all([
                import('bootstrap/js/src/combobox.js'),
                import('bootstrap/js/src/util/index.js')
            ])
        );
        const field = this.field.current;
        if (!field || !this.menu.current) return;

        const {
            value,
            defaultValue,
            multiple,
            allowCustom,
            createOnBlur,
            separator,
            maxItems,
            searchNormalize,
            name,
            input
        } = this.options;

        const selection = value ?? (preserve ? undefined : defaultValue);
        if (selection !== undefined) this.selectValues(selection);

        this.instance = new Plugin(field, {
            multiple: multiple ?? false,
            allowCustom: allowCustom ?? false,
            createOnBlur: createOnBlur ?? false,
            separator: separator ?? null,
            maxItems: maxItems ?? null,
            searchNormalize: searchNormalize ?? false,
            name: name ?? null,
            input: input ?? null
        });
        this.providedInput = input ? (getElement(input) as HTMLInputElement | null) : null;
        this.initialValues ??= this.instance.getValues();

        if (this.options.autoComplete !== undefined)
            field.querySelector('input')?.setAttribute('autocomplete', this.options.autoComplete);

        field.addEventListener('add.bs.combobox', this.handleItem);
        field.addEventListener('remove.bs.combobox', this.handleItem);
        field.addEventListener('change.bs.combobox', this.handleChange);
        field.addEventListener('select.bs.combobox', this.handleChipSelect);
        field.addEventListener('show.bs.combobox', this.handleVisibility);
        field.addEventListener('shown.bs.combobox', this.handleVisibility);
        field.addEventListener('hide.bs.combobox', this.handleVisibility);
        field.addEventListener('hidden.bs.combobox', this.handleVisibility);
        this.updateReadOnly();
        document.addEventListener('reset', this.handleReset);

        this.observer = new MutationObserver(this.handleOptionsChanged);
        this.observer.observe(this.menu.current, { childList: true, subtree: true });

        this.chipObserver = new MutationObserver(this.updateReadOnly);
        this.chipObserver.observe(field, {
            attributes: true,
            attributeFilter: ['disabled'],
            childList: true,
            subtree: true
        });
    });

    private dispose() {
        this.initialize.cancel();

        for (const timeout of this.resetTimeouts) window.clearTimeout(timeout);
        this.resetTimeouts.clear();
        this.observer?.disconnect();
        this.chipObserver?.disconnect();

        document.removeEventListener('reset', this.handleReset);
        this.field.current?.removeEventListener('add.bs.combobox', this.handleItem);
        this.field.current?.removeEventListener('remove.bs.combobox', this.handleItem);
        this.field.current?.removeEventListener('change.bs.combobox', this.handleChange);
        this.field.current?.removeEventListener('select.bs.combobox', this.handleChipSelect);
        this.field.current?.removeEventListener('show.bs.combobox', this.handleVisibility);
        this.field.current?.removeEventListener('shown.bs.combobox', this.handleVisibility);
        this.field.current?.removeEventListener('hide.bs.combobox', this.handleVisibility);
        this.field.current?.removeEventListener('hidden.bs.combobox', this.handleVisibility);

        this.instance?.dispose();
        this.instance = undefined;
        this.providedInput = null;
    }

    private selectValues(value: string | string[]) {
        const menu = this.menu.current;
        if (!menu) return;

        const values = Array.isArray(value) ? value : value ? [value] : [];
        const items = [...menu.querySelectorAll<HTMLElement>('.menu-item[data-bs-value]')];

        if (this.options.allowCustom)
            for (const item of values) {
                if (items.some(({ dataset }) => dataset.bsValue === item)) continue;

                const option = document.createElement('button');
                option.type = 'button';
                option.className = 'menu-item';
                option.dataset.bsValue = item;
                option.textContent = item;

                menu.append(option);
                items.push(option);
            }
        for (const item of items)
            item.classList.toggle('selected', values.includes(item.dataset.bsValue ?? ''));
    }

    private handleOptionsChanged = () => {
        if (this.options.value !== undefined) this.selectValues(this.options.value);

        this.instance?.update();
        this.updateReadOnly();
    };

    private handleItem = (event: Event) => {
        const itemEvent = event as ComboboxItemEvent;

        if (event.type === 'add.bs.combobox') this.options.onAdd?.(itemEvent);
        else this.options.onRemove?.(itemEvent);

        if (this.options.readOnly) event.preventDefault();
    };

    private handleChipSelect = (event: Event) =>
        this.options.onChipSelect?.(event as ComboboxChipSelectEvent);

    private handleVisibility = (event: Event) => {
        const { onShow, onShown, onHide, onHidden } = this.options;

        const callbacks: Partial<Record<string, (event: Event) => unknown>> = {
            'show.bs.combobox': onShow,
            'shown.bs.combobox': onShown,
            'hide.bs.combobox': onHide,
            'hidden.bs.combobox': onHidden
        };
        callbacks[event.type]?.(event);
    };

    private updateReadOnly = () => {
        if (!this.options.readOnly) return;

        for (const button of this.field.current?.querySelectorAll<HTMLButtonElement>(
            '.chip-dismiss'
        ) ?? [])
            if (!button.disabled) button.disabled = true;
    };

    private handleReset = (event: Event) => {
        const form = this.providedInput
            ? this.providedInput.form
            : this.field.current?.querySelector('input')?.form;
        if (event.target !== form) return;

        const timeout = window.setTimeout(() => {
            this.resetTimeouts.delete(timeout);

            const value = this.options.value ?? this.initialValues;
            if (event.defaultPrevented || value === undefined) return;

            this.selectValues(value);
            this.instance?.update();
            this.updateReadOnly();
        });
        this.resetTimeouts.add(timeout);
    };

    private handleChange = (event: Event) => {
        const changeEvent = event as ComboboxChangeEvent;
        const { instance } = this;

        this.options.onChange?.(changeEvent.value, changeEvent);

        if (this.options.value !== undefined)
            queueMicrotask(() => {
                if (instance !== this.instance || this.options.value === undefined) return;

                this.selectValues(this.options.value);
                this.instance?.update();
                this.updateReadOnly();
            });
    };

    render() {
        const {
            as: Root = 'div',
            className,
            name: _name,
            value: _value,
            defaultValue: _defaultValue,
            autoComplete = 'off',
            multiple,
            allowCustom: _allowCustom,
            createOnBlur: _createOnBlur,
            separator: _separator,
            maxItems: _maxItems,
            searchNormalize: _searchNormalize,
            input: _input,
            controlSize,
            menuClassName,
            onChange: _onChange,
            onAdd: _onAdd,
            onRemove: _onRemove,
            onChipSelect: _onChipSelect,
            onShow: _onShow,
            onShown: _onShown,
            onHide: _onHide,
            onHidden: _onHidden,
            validation,
            children,
            ...props
        } = this.options;
        const { inputProps, rootProps } = splitInputProps(props);

        for (const [name, value] of Object.entries(inputProps))
            if (rootAttributes.has(name) || (name.startsWith('on') && !editorEvents.has(name))) {
                rootProps[name] = value;
                delete inputProps[name];
            }

        return (
            <Root {...rootProps} className={className}>
                <div
                    ref={this.field}
                    className={classNames(
                        multiple ? 'combobox-control' : 'combobox',
                        multiple && controlSize && `form-control-${controlSize}`,
                        multiple && validation && `is-${validation}`
                    )}
                >
                    <input
                        {...inputProps}
                        autoComplete={autoComplete}
                        className={classNames(
                            'combobox-input',
                            multiple ? 'form-ghost' : 'form-control',
                            !multiple && controlSize && `form-control-${controlSize}`,
                            !multiple && validation && `is-${validation}`
                        )}
                        aria-invalid={
                            validation ? validation === 'invalid' : inputProps['aria-invalid']
                        }
                    />
                </div>
                <div ref={this.menu} className={classNames('menu', menuClassName)}>
                    {children}
                </div>
            </Root>
        );
    }
}
