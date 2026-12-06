import classNames from 'classnames';
import { ComponentPropsWithRef, CSSProperties } from 'react';

import { ComponentTheme } from '../Base/Button';
import { Icon } from '../Extension/Icon';
import { polymorphic } from './Polymorphic';

export type LinkOpacity = 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 | 100;
export interface LinkUnderline {
    color?: Exclude<ComponentTheme, 'dark' | 'light'>;
    opacity?: LinkOpacity;
    offset?: 1 | 2 | 3;
    thickness?: 1 | 2 | 3 | 4 | 5;
}

export interface LinkProps extends ComponentPropsWithRef<'a'> {
    icon?: string;
    iconPosition?: 'start' | 'end';
    hover?: boolean;
    stretched?: boolean;
    theme?: Exclude<ComponentTheme, 'dark' | 'light'>;
    opacity?: LinkOpacity;
    hoverOpacity?: LinkOpacity;
    decoration?: 'none' | 'underline' | 'line-through';
    underline?: LinkUnderline;
    hoverUnderline?: Omit<LinkUnderline, 'color'>;
    linkColor?: CSSProperties['color'];
    iconGap?: CSSProperties['gap'];
    iconSize?: CSSProperties['width'];
    iconTransition?: CSSProperties['transition'];
    iconTransform?: CSSProperties['transform'];
    iconUnderlineOffset?: CSSProperties['textUnderlineOffset'];
}

const underlineClasses = (value?: LinkUnderline, prefix = '') =>
    value && [
        value.color && `${prefix}underline-${value.color}`,
        value.opacity !== undefined && `${prefix}underline-opacity-${value.opacity}`,
        value.offset !== undefined && `${prefix}underline-offset-${value.offset}`,
        value.thickness !== undefined && `${prefix}underline-thickness-${value.thickness}`
    ];

const length = (value: string | number) => (typeof value === 'number' ? `${value}px` : value);

export const Link = polymorphic<LinkProps>(
    ({
        as: Root = 'a',
        icon,
        iconPosition = 'start',
        hover,
        stretched,
        theme,
        opacity,
        hoverOpacity,
        decoration,
        underline,
        hoverUnderline,
        linkColor,
        iconGap,
        iconSize,
        iconTransition,
        iconTransform,
        iconUnderlineOffset,
        className,
        style,
        children,
        ...props
    }) => (
        <Root
            {...props}
            className={classNames(
                (icon || hover) && 'icon-link',
                hover && 'icon-link-hover',
                stretched && 'stretched-link',
                theme && `theme-${theme}`,
                opacity !== undefined && `link-${opacity}`,
                hoverOpacity !== undefined && `hover:link-${hoverOpacity}`,
                decoration && `text-decoration-${decoration}`,
                underlineClasses(underline),
                underlineClasses(hoverUnderline, 'hover:'),
                className
            )}
            style={{
                ...style,
                ...(linkColor !== undefined && { '--bs-link-color': linkColor }),
                ...(iconGap !== undefined && { '--bs-icon-link-gap': length(iconGap) }),
                ...(iconSize !== undefined && { '--bs-icon-link-icon-size': length(iconSize) }),
                ...(iconTransition !== undefined && {
                    '--bs-icon-link-icon-transition': iconTransition
                }),
                ...(iconTransform !== undefined && { '--bs-icon-link-transform': iconTransform }),
                ...(iconUnderlineOffset !== undefined && {
                    '--bs-icon-link-underline-offset': length(iconUnderlineOffset)
                })
            }}
        >
            {icon && iconPosition === 'start' && <Icon name={icon} className="bi lh-1" />}
            {children}
            {icon && iconPosition === 'end' && <Icon name={icon} className="bi lh-1" />}
        </Root>
    )
);
Link.displayName = 'Link';
