import classNames from 'classnames';
import { ComponentPropsWithRef, CSSProperties } from 'react';

import { polymorphic } from './Polymorphic';

export interface VerticalRuleProps extends ComponentPropsWithRef<'div'> {
    width?: CSSProperties['width'];
}

export const VerticalRule = polymorphic<VerticalRuleProps>(
    ({ as: Root = 'div', width, style, className, ...props }) => (
        <Root
            {...props}
            className={classNames('vr', className)}
            style={{
                ...style,
                ...(width !== undefined && {
                    '--bs-vr-border-width': typeof width === 'number' ? `${width}px` : width
                })
            }}
        />
    )
);
VerticalRule.displayName = 'VerticalRule';
