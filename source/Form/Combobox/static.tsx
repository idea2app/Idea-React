'use client';

import classNames from 'classnames';
import {
    Children,
    ComponentPropsWithRef,
    isValidElement,
    PropsWithChildren,
    ReactNode
} from 'react';

import { MenuHeader, MenuItemContent, MenuItemDescription } from '../../Base/Menu';
import { Icon } from '../../Extension/Icon';
import { polymorphic } from '../../Helper/Polymorphic';

export interface ComboboxOptionProps extends ComponentPropsWithRef<'button'> {
    value: string;
    description?: ReactNode;
    icon?: string;
    checkedIcon?: boolean;
    searchText?: string;
}

export const optionText = (content: ReactNode): string =>
    Children.toArray(content)
        .map(child =>
            isValidElement<PropsWithChildren>(child)
                ? optionText(child.props.children)
                : String(child)
        )
        .join(' ');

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
