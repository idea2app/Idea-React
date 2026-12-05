import classNames from 'classnames';
import { ComponentPropsWithRef, CSSProperties } from 'react';

import { polymorphic } from '../Helper/Polymorphic';
import { Breakpoint } from './Grid';

export interface CSSGridProps extends ComponentPropsWithRef<'div'> {
    columns?: number;
    rows?: number;
    gap?: CSSProperties['gap'];
}

export const CSSGrid = polymorphic<CSSGridProps>(
    ({ as: Root = 'div', columns, rows, gap, style, className, ...props }) => (
        <Root
            {...props}
            className={classNames('grid', className)}
            style={{
                ...style,
                ...(columns !== undefined && { '--bs-columns': columns }),
                ...(rows !== undefined && { '--bs-rows': rows }),
                ...(gap !== undefined && { '--bs-gap': gap })
            }}
        />
    )
);
CSSGrid.displayName = 'CSSGrid';

export interface CSSGridItemOptions {
    span?: number;
    start?: number;
}

export type CSSGridItemSize = number | CSSGridItemOptions;

export interface CSSGridItemProps extends ComponentPropsWithRef<'div'> {
    xs?: CSSGridItemSize;
    sm?: CSSGridItemSize;
    md?: CSSGridItemSize;
    lg?: CSSGridItemSize;
    xl?: CSSGridItemSize;
    '2xl'?: CSSGridItemSize;
}

export const CSSGridItem = polymorphic<CSSGridItemProps>(
    ({ as: Root = 'div', xs, sm, md, lg, xl, '2xl': xxl, className, ...props }) => {
        const sizes: [Breakpoint | undefined, CSSGridItemSize | undefined][] = [
            [undefined, xs],
            ['sm', sm],
            ['md', md],
            ['lg', lg],
            ['xl', xl],
            ['2xl', xxl]
        ];
        const classes = sizes.map(([breakpoint, options]) => {
            if (options === undefined) return [];

            const prefix = breakpoint ? `${breakpoint}:` : '';
            const { span, start } = typeof options === 'object' ? options : { span: options };

            return [
                span !== undefined && `${prefix}g-col-${span}`,
                start !== undefined && `${prefix}g-start-${start}`
            ];
        });

        return <Root {...props} className={classNames(classes, className)} />;
    }
);
CSSGridItem.displayName = 'CSSGridItem';
