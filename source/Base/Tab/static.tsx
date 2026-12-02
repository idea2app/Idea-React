'use client';

import { ComponentPropsWithRef, ReactNode } from 'react';

import { polymorphic } from '../../Helper/Polymorphic';

export interface TabProps extends ComponentPropsWithRef<'div'> {
    eventKey: string;
    label: ReactNode;
    disabled?: boolean;
    hash?: boolean;
}

export const Tab = polymorphic<TabProps>(
    ({
        as: Root = 'div',
        eventKey: _eventKey,
        label: _label,
        disabled: _disabled,
        hash,
        ...props
    }) => <Root {...props} data-bs-hash={hash ? '' : undefined} />
);
Tab.displayName = 'Tab';
