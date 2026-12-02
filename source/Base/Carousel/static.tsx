'use client';

import classNames from 'classnames';
import { ComponentPropsWithRef } from 'react';

import { polymorphic } from '../../Helper/Polymorphic';

export interface CarouselSlideProps extends ComponentPropsWithRef<'div'> {
    interval?: number;
    active?: boolean;
}

export const CarouselSlide = polymorphic<CarouselSlideProps>(
    ({ as: Root = 'div', interval, active, className, children, ...props }) => (
        <Root
            {...props}
            className={classNames('carousel-item', { active }, className)}
            data-bs-interval={interval}
        >
            {children}
        </Root>
    )
);

CarouselSlide.displayName = 'CarouselSlide';
