import classNames from 'classnames';
import { HTMLAttributes } from 'react';

import { Icon, IconProps } from '../../Extension/Icon';
import { polymorphic } from '../../Helper/Polymorphic';
import { Button, ButtonProps } from '../Button';

export type MenuItemProps = ButtonProps & { active?: boolean; selected?: boolean };

export const MenuItem = polymorphic<MenuItemProps>(
    ({ as: RootAs, active, selected, className, ...props }) => (
        <Button
            as={RootAs}
            {...props}
            className={classNames('menu-item', { active, selected }, className)}
            aria-current={active || (selected && props.href) ? 'true' : props['aria-current']}
            aria-pressed={props.href ? props['aria-pressed'] : (selected ?? props['aria-pressed'])}
        />
    )
);
MenuItem.displayName = 'MenuItem';

export interface MenuPanelProps extends HTMLAttributes<HTMLDivElement> {
    theme?: 'light' | 'dark';
    translucent?: boolean;
    scrollable?: boolean;
    show?: boolean;
}

export const MenuPanel = polymorphic<MenuPanelProps>(
    ({ as: Root = 'div', theme, translucent, scrollable, show, className, ...props }) => (
        <Root
            {...props}
            data-bs-theme={theme}
            className={classNames(
                'menu',
                { show },
                translucent && 'menu-translucent',
                scrollable && 'menu-scrollable',
                className
            )}
        />
    )
);
MenuPanel.displayName = 'MenuPanel';

export const MenuItemIcon = polymorphic<IconProps>(({ as: RootAs, className, ...props }) => (
    <Icon as={RootAs} {...props} className={classNames('menu-item-icon', className)} />
));
MenuItemIcon.displayName = 'MenuItemIcon';

export const MenuItemCheck = polymorphic<Omit<IconProps, 'name'>>(
    ({ as: RootAs, className, ...props }) => (
        <Icon
            as={RootAs}
            {...props}
            name="check"
            className={classNames('menu-item-check', className)}
        />
    )
);
MenuItemCheck.displayName = 'MenuItemCheck';

export const MenuText = polymorphic<HTMLAttributes<HTMLSpanElement>>(
    ({ as: Root = 'span', className, ...props }) => (
        <Root {...props} className={classNames('menu-text', className)} />
    )
);
MenuText.displayName = 'MenuText';

export const MenuHeader = polymorphic<HTMLAttributes<HTMLHeadingElement>>(
    ({ as: Root = 'h6', className, ...props }) => (
        <Root {...props} className={classNames('menu-header', className)} />
    )
);
MenuHeader.displayName = 'MenuHeader';

export const MenuDivider = polymorphic<HTMLAttributes<HTMLHRElement>>(
    ({ as: Root = 'hr', className, ...props }) => (
        <Root {...props} className={classNames('menu-divider', className)} />
    )
);
MenuDivider.displayName = 'MenuDivider';

export const MenuItemContent = polymorphic<HTMLAttributes<HTMLSpanElement>>(
    ({ as: Root = 'span', className, ...props }) => (
        <Root {...props} className={classNames('menu-item-content', className)} />
    )
);
MenuItemContent.displayName = 'MenuItemContent';

export const MenuItemDescription = polymorphic<HTMLAttributes<HTMLElement>>(
    ({ as: Root = 'small', className, ...props }) => (
        <Root {...props} className={classNames('menu-item-description', className)} />
    )
);
MenuItemDescription.displayName = 'MenuItemDescription';
