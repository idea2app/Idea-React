import classNames from 'classnames';
import { ComponentPropsWithRef } from 'react';

import { Icon } from '../Extension/Icon';
import { polymorphic } from './Polymorphic';

export interface IconLinkProps extends ComponentPropsWithRef<'a'> {
    icon?: string;
    iconPosition?: 'start' | 'end';
    hover?: boolean;
}

export const IconLink = polymorphic<IconLinkProps>(
    ({ as: Root = 'a', icon, iconPosition = 'start', hover, className, children, ...props }) => (
        <Root {...props} className={classNames('icon-link', hover && 'icon-link-hover', className)}>
            {icon && iconPosition === 'start' && <Icon name={icon} className="bi lh-1" />}
            {children}
            {icon && iconPosition === 'end' && <Icon name={icon} className="bi lh-1" />}
        </Root>
    )
);
IconLink.displayName = 'IconLink';
