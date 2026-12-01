'use client';

import classNames from 'classnames';
import { action, observable } from 'mobx';
import { observer } from 'mobx-react';
import {
    ChangeEvent,
    Children,
    cloneElement,
    Component,
    ComponentPropsWithRef,
    createRef,
    ElementType,
    isValidElement,
    MouseEvent,
    PropsWithChildren,
    ReactElement,
    ReactNode
} from 'react';

import {
    Menu,
    MenuHeader,
    MenuItemContent,
    MenuItemDescription,
    MenuLifecycleEvent
} from '../../Base/Menu';
import { Icon } from '../../Extension/Icon';
import { dispatchLifecycle, LifecycleCallback } from '../../Helper/Lifecycle';
import { AsProps, polymorphic, PolymorphicClassProps } from '../../Helper/Polymorphic';
import { FormValidationProps } from '../Primitives';
import { ComboboxChangeEvent, ComboboxItemEvent } from './editor';

export interface ComboboxOptionProps extends ComponentPropsWithRef<'button'> {
    value: string;
    description?: ReactNode;
    icon?: string;
    checkedIcon?: boolean;
    searchText?: string;
}

export const ComboboxOption = polymorphic<ComboboxOptionProps>(
    ({
        as: Root = 'button',
        className,
        value,
        children,
        description,
        icon,
        checkedIcon,
        searchText,
        ...props
    }) => (
        <Root
            {...props}
            type="button"
            role="option"
            aria-selected={props['aria-selected'] ?? false}
            className={classNames('menu-item', className)}
            data-bs-value={value}
            data-search-text={searchText}
            data-label={optionText(children)}
            data-option-hidden={props.hidden || undefined}
        >
            {icon && <Icon name={icon} className="menu-item-icon" />}
            {description ? (
                <MenuItemContent>
                    <span>{children}</span>
                    <MenuItemDescription>{description}</MenuItemDescription>
                </MenuItemContent>
            ) : (
                children
            )}
            {checkedIcon && <Icon name="check-lg" className="menu-item-check" />}
        </Root>
    )
);
ComboboxOption.displayName = 'ComboboxOption';

export interface ComboboxGroupProps extends ComponentPropsWithRef<'div'> {
    label: ReactNode;
}

export const ComboboxGroup = polymorphic<ComboboxGroupProps>(
    ({ as: Root = 'div', label, children, ...props }) => (
        <Root {...props} role="group" aria-label={typeof label === 'string' ? label : undefined}>
            <MenuHeader>{label}</MenuHeader>
            {children}
        </Root>
    )
);
ComboboxGroup.displayName = 'ComboboxGroup';

export interface ButtonComboboxProps
    extends Omit<ComponentPropsWithRef<'div'>, 'onChange' | 'defaultValue'>, FormValidationProps {
    name: string;
    value?: string | string[];
    defaultValue?: string | string[];
    placeholder?: string;
    multiple?: boolean;
    menuClassName?: string;
    disabled?: boolean;
    controlSize?: 'sm' | 'lg';
    search?: boolean;
    searchNormalize?: boolean;
    searchPlaceholder?: string;
    noResultsText?: string;
    onChange?: (value: string | string[], event: ComboboxChangeEvent) => unknown;
    onAdd?: LifecycleCallback<ComboboxItemEvent>;
    onRemove?: LifecycleCallback<ComboboxItemEvent>;
    onShow?: LifecycleCallback;
    onShown?: LifecycleCallback;
    onHide?: LifecycleCallback;
    onHidden?: LifecycleCallback;
}

const optionText = (content: ReactNode): string =>
    Children.toArray(content)
        .map(child =>
            isValidElement<PropsWithChildren>(child)
                ? optionText(child.props.children)
                : String(child)
        )
        .join(' ');

const collectOptions = (children: ReactNode): ReactElement<ComboboxOptionProps>[] =>
    Children.toArray(children).flatMap(child =>
        isValidElement<ComboboxOptionProps>(child) && child.type === ComboboxOption
            ? [child]
            : isValidElement<PropsWithChildren>(child)
              ? collectOptions(child.props.children)
              : []
    );

@observer
export class ButtonCombobox<T extends ElementType | undefined = 'div'> extends Component<
    PolymorphicClassProps<T, ButtonComboboxProps>
> {
    declare readonly props: PolymorphicClassProps<T, ButtonComboboxProps>;

    protected get componentProps(): Readonly<ButtonComboboxProps & AsProps> {
        return this.props;
    }

    static displayName = 'ButtonCombobox';

    @observable accessor query = '';
    @observable accessor current =
        this.componentProps.defaultValue ?? (this.componentProps.multiple ? [] : '');
    @observable accessor visibleOptionCount = 0;
    @observable accessor selectedLabel = '';

    private menu = createRef<Menu>();
    private root = createRef<HTMLDivElement>();
    private optionObserver?: MutationObserver;

    get values() {
        const value = this.componentProps.value ?? this.current;

        return Array.isArray(value) ? value : value ? [value] : [];
    }

    componentDidMount() {
        this.updateAccessibility();
        this.optionObserver = new MutationObserver(this.updateAccessibility);

        const panel = this.menu.current?.panel.current;

        if (panel)
            this.optionObserver.observe(panel, {
                childList: true,
                subtree: true,
                characterData: true
            });
    }

    componentDidUpdate() {
        this.updateAccessibility();
    }

    componentWillUnmount() {
        this.optionObserver?.disconnect();
    }

    @action
    private updateAccessibility = () => {
        const panel = this.menu.current?.panel.current;
        const options = [...(panel?.querySelectorAll<HTMLButtonElement>('[data-bs-value]') ?? [])];
        const selected: string[] = [];
        let visible = 0;

        for (const option of options) {
            const value = option.dataset.bsValue ?? '';
            const text = option.dataset.searchText ?? option.textContent ?? '';
            const matches =
                option.dataset.optionHidden !== 'true' &&
                this.normalize(text).includes(this.normalize(this.query));
            const isSelected = this.values.includes(value);

            option.setAttribute('role', 'option');
            option.setAttribute('aria-selected', String(isSelected));
            option.classList.toggle('selected', isSelected);
            option.hidden = !matches;
            option.style.display = matches ? '' : 'none';

            if (matches) visible++;
            if (isSelected) selected.push(option.dataset.label ?? option.textContent ?? '');
        }
        for (const group of panel?.querySelectorAll<HTMLElement>('[role="group"]') ?? []) {
            const matches = [...group.querySelectorAll<HTMLButtonElement>('[data-bs-value]')].some(
                ({ hidden }) => !hidden
            );
            group.hidden = !matches;
            group.style.display = matches ? '' : 'none';
        }
        this.visibleOptionCount = visible;
        this.selectedLabel =
            this.componentProps.multiple && selected.length > 1
                ? `${selected.length} selected`
                : (selected[0] ?? '');

        panel?.setAttribute('role', 'listbox');
        panel?.setAttribute('aria-multiselectable', String(Boolean(this.componentProps.multiple)));
        panel?.setAttribute(
            'aria-label',
            this.componentProps['aria-label'] ?? this.componentProps.placeholder ?? 'Options'
        );
        this.menu.current?.trigger.current?.setAttribute('aria-haspopup', 'listbox');
    };

    @action
    private setCurrent = (value: string | string[]) => (this.current = value);

    @action
    private handleSearch = ({ currentTarget: { value } }: ChangeEvent<HTMLInputElement>) =>
        (this.query = value);

    private handleOptionSelect = (event: MouseEvent<HTMLDivElement>) => {
        const { target, defaultPrevented } = event;
        if (defaultPrevented || this.componentProps.disabled || !(target instanceof Element))
            return;

        const option = target.closest<HTMLButtonElement>('[data-bs-value]');
        if (!option || option.disabled || option.getAttribute('aria-disabled') === 'true') return;

        const next = option.dataset.bsValue ?? '';
        const type = this.componentProps.multiple && this.values.includes(next) ? 'remove' : 'add';
        const root = this.root.current;
        if (!root) return;

        const before = dispatchLifecycle(
            root,
            `${type}.bs.combobox`,
            this.componentProps[type === 'add' ? 'onAdd' : 'onRemove'],
            {
                value: next,
                item: option
            }
        );
        if (before.defaultPrevented) {
            event.preventDefault();

            return;
        }

        const value = this.componentProps.multiple
            ? this.values.includes(next)
                ? this.values.filter(item => item !== next)
                : [...this.values, next]
            : next;
        if (this.componentProps.value === undefined) this.setCurrent(value);
        const change = dispatchLifecycle(root, 'change.bs.combobox', undefined, {
            value,
            item: option
        });
        this.componentProps.onChange?.(value, change);
    };

    private handleMenuLifecycle = (event: MenuLifecycleEvent) => {
        const root = this.root.current;
        if (!root) return;

        const [type] = event.type.split('.');
        const callback =
            type === 'show'
                ? this.componentProps.onShow
                : type === 'shown'
                  ? this.componentProps.onShown
                  : type === 'hide'
                    ? this.componentProps.onHide
                    : this.componentProps.onHidden;
        const forwarded = dispatchLifecycle(root, `${type}.bs.combobox`, callback, {});
        if (forwarded.defaultPrevented) event.preventDefault();
    };

    private normalize = (value: string) => {
        const text = value.toLocaleLowerCase();

        return this.componentProps.searchNormalize
            ? text.normalize('NFD').replace(/\p{M}/gu, '')
            : text;
    };

    private matches = (option: ReactElement<ComboboxOptionProps>) =>
        this.normalize(option.props.searchText ?? optionText(option.props.children)).includes(
            this.normalize(this.query)
        );

    private renderChild = (child: ReactNode): ReactNode => {
        if (!isValidElement<PropsWithChildren>(child)) return child;

        if (child.type === ComboboxOption) {
            const option = child as ReactElement<ComboboxOptionProps>;
            const selected = this.values.includes(option.props.value);

            return cloneElement(option, {
                hidden: option.props.hidden || !this.matches(option),
                className: classNames(option.props.className, selected && 'selected'),
                'aria-selected': selected,
                role: 'option'
            });
        }
        const options = collectOptions(child.props.children);

        return cloneElement(child, {
            ...(child.type === ComboboxGroup && { hidden: !options.some(this.matches) }),
            children: Children.map(child.props.children, this.renderChild)
        });
    };

    private renderHiddenInput = (value: string) => (
        <input
            key={value}
            type="hidden"
            name={this.componentProps.name}
            value={value}
            disabled={this.componentProps.disabled}
        />
    );

    render() {
        const Root: ElementType = this.componentProps.as ?? 'div';

        const {
            as: _as,
            className,
            id,
            name: _name,
            value: _value,
            defaultValue: _defaultValue,
            placeholder = 'Select an item…',
            disabled,
            multiple,
            onChange: _onChange,
            onAdd: _onAdd,
            onRemove: _onRemove,
            onShow: _onShow,
            onShown: _onShown,
            onHide: _onHide,
            onHidden: _onHidden,
            onClick,
            menuClassName,
            children,
            controlSize,
            search,
            searchNormalize: _searchNormalize,
            searchPlaceholder = 'Search…',
            noResultsText = 'No results found',
            validation,
            ...props
        } = this.componentProps;
        const options = collectOptions(children);
        const selected = options.filter(option => this.values.includes(option.props.value));
        const hasSelection = selected.length > 0 || Boolean(this.selectedLabel);
        const label =
            multiple && selected.length > 1
                ? `${selected.length} selected`
                : (selected[0]?.props.children ?? this.selectedLabel);
        const noResults = this.visibleOptionCount === 0;

        return (
            <Root {...props} ref={this.root} className={classNames('combobox', className)}>
                <Menu
                    ref={this.menu}
                    className="w-100"
                    id={id ? `${id}-combobox` : undefined}
                    label={
                        <>
                            <span
                                className={classNames(
                                    'combobox-value',
                                    !hasSelection && 'combobox-placeholder'
                                )}
                            >
                                {hasSelection ? label : placeholder}
                            </span>
                            <Icon name="chevron-down" className="combobox-caret" />
                        </>
                    }
                    toggleProps={{
                        id,
                        className: classNames(
                            'form-control combobox-toggle',
                            controlSize && `form-control-${controlSize}`,
                            validation && `is-${validation}`
                        ),
                        variant: false,
                        disabled,
                        'aria-haspopup': 'listbox',
                        'aria-label': this.componentProps['aria-label'] ?? placeholder,
                        'aria-labelledby': this.componentProps['aria-labelledby'],
                        'aria-describedby': this.componentProps['aria-describedby'],
                        'aria-invalid': validation
                            ? validation === 'invalid'
                            : this.componentProps['aria-invalid']
                    }}
                    autoClose={!multiple}
                    menuClassName={classNames(menuClassName, 'combobox-menu')}
                    onClick={onClick}
                    onItemSelect={this.handleOptionSelect}
                    onShow={this.handleMenuLifecycle}
                    onShown={this.handleMenuLifecycle}
                    onHide={this.handleMenuLifecycle}
                    onHidden={this.handleMenuLifecycle}
                >
                    {search && (
                        <div className="combobox-search">
                            <input
                                type="search"
                                className="form-control combobox-search-input"
                                aria-label={searchPlaceholder}
                                placeholder={searchPlaceholder}
                                autoComplete="off"
                                value={this.query}
                                onChange={this.handleSearch}
                            />
                        </div>
                    )}
                    {Children.map(children, this.renderChild)}
                    {search && noResults && (
                        <div className="combobox-empty" role="status">
                            {noResultsText}
                        </div>
                    )}
                </Menu>

                {this.values.length || multiple
                    ? this.values.map(this.renderHiddenInput)
                    : this.renderHiddenInput('')}
            </Root>
        );
    }
}
