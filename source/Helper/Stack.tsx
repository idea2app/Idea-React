import classNames from 'classnames';
import { ComponentPropsWithRef } from 'react';

import { Breakpoint } from '../Layout/Grid';
import { polymorphic } from './Polymorphic';

export type StackDirection = 'horizontal' | 'vertical';

export interface StackProps extends ComponentPropsWithRef<'div'> {
    direction?: StackDirection;
    gap?: number;
    responsive?: Partial<Record<Breakpoint, StackDirection>>;
}

const stackClass = (direction: StackDirection) =>
    direction === 'horizontal' ? 'hstack' : 'vstack';

export const Stack = polymorphic<StackProps>(
    ({ as: Root = 'div', direction = 'vertical', gap, responsive, className, ...props }) => (
        <Root
            {...props}
            className={classNames(
                stackClass(direction),
                gap !== undefined && `gap-${gap}`,
                responsive &&
                    Object.entries(responsive).map(
                        ([breakpoint, value]) => `${breakpoint}:${stackClass(value)}`
                    ),
                className
            )}
        />
    )
);
Stack.displayName = 'Stack';

export const StackContainer = polymorphic<ComponentPropsWithRef<'div'>>(
    ({ as: Root = 'div', className, ...props }) => (
        <Root {...props} className={classNames('stack-container', className)} />
    )
);
StackContainer.displayName = 'StackContainer';
