import classNames from 'classnames';
import { ComponentPropsWithRef, CSSProperties } from 'react';

import { polymorphic } from '../Helper/Polymorphic';
import { Breakpoint } from './Grid';

export type GridResponsive<T> = T | Partial<Record<Breakpoint | 'xs', T>>;
export type GridPlace = 'start' | 'end' | 'center' | 'stretch';
export type GridTracks = 1 | 2 | 3 | 4 | 6 | 'subgrid';
export type GridFlow = 'row' | 'column' | 'dense';

const responsiveClasses = <T extends string | number>(prefix: string, value?: GridResponsive<T>) =>
    value === undefined
        ? []
        : typeof value === 'object'
          ? Object.entries(value).map(([breakpoint, option]) =>
                option === undefined
                    ? undefined
                    : `${breakpoint === 'xs' ? '' : `${breakpoint}:`}${prefix}-${option}`
            )
          : [`${prefix}-${value}`];

type GridFill = boolean | Partial<Record<Breakpoint | 'xs', true>>;

const fillClasses = (value?: GridFill) =>
    typeof value === 'object'
        ? Object.entries(value)
              .filter(([, enabled]) => enabled)
              .map(([breakpoint]) =>
                  breakpoint === 'xs' ? 'grid-cols-fill' : `${breakpoint}:grid-cols-fill`
              )
        : value && 'grid-cols-fill';

export interface GridProps extends ComponentPropsWithRef<'div'> {
    columns?: number;
    rows?: number;
    gap?: CSSProperties['gap'];
    tracks?: GridResponsive<GridTracks>;
    flow?: GridResponsive<GridFlow>;
    placeItems?: GridResponsive<GridPlace>;
    fill?: GridFill;
}

export const Grid = polymorphic<GridProps>(
    ({
        as: Root = 'div',
        columns,
        rows,
        gap,
        tracks,
        flow,
        placeItems,
        fill,
        style,
        className,
        ...props
    }) => (
        <Root
            {...props}
            className={classNames(
                'grid',
                responsiveClasses('grid-cols', tracks),
                responsiveClasses('grid-auto-flow', flow),
                responsiveClasses('place-items', placeItems),
                fillClasses(fill),
                className
            )}
            style={{
                ...style,
                ...(columns !== undefined && { '--bs-columns': columns }),
                ...(rows !== undefined && { '--bs-rows': rows }),
                ...(gap !== undefined && { '--bs-gap': gap })
            }}
        />
    )
);
Grid.displayName = 'Grid';

export interface GridItemOptions {
    span?: number;
    start?: number;
}

export type GridItemSize = number | GridItemOptions;

export interface GridItemProps extends ComponentPropsWithRef<'div'> {
    xs?: GridItemSize;
    sm?: GridItemSize;
    md?: GridItemSize;
    lg?: GridItemSize;
    xl?: GridItemSize;
    '2xl'?: GridItemSize;
    fill?: GridFill;
}

export const GridItem = polymorphic<GridItemProps>(
    ({ as: Root = 'div', xs, sm, md, lg, xl, '2xl': xxl, fill, className, ...props }) => {
        const sizes: [Breakpoint | undefined, GridItemSize | undefined][] = [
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

        return <Root {...props} className={classNames(classes, fillClasses(fill), className)} />;
    }
);
GridItem.displayName = 'GridItem';
