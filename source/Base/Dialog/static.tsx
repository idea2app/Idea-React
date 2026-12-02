import classNames from 'classnames';
import { ComponentPropsWithRef } from 'react';

import { polymorphic } from '../../Helper/Polymorphic';

export const DialogHeader = polymorphic<ComponentPropsWithRef<'div'>>(
    ({ as: Root = 'div', className, ...props }) => (
        <Root {...props} className={classNames('dialog-header', className)} />
    )
);
DialogHeader.displayName = 'DialogHeader';

export const DialogTitle = polymorphic<ComponentPropsWithRef<'h1'>>(
    ({ as: Root = 'h1', className, ...props }) => (
        <Root {...props} className={classNames('dialog-title', className)} />
    )
);
DialogTitle.displayName = 'DialogTitle';

export const DialogBody = polymorphic<ComponentPropsWithRef<'div'>>(
    ({ as: Root = 'div', className, ...props }) => (
        <Root {...props} className={classNames('dialog-body', className)} />
    )
);
DialogBody.displayName = 'DialogBody';

export const DialogFooter = polymorphic<ComponentPropsWithRef<'div'>>(
    ({ as: Root = 'div', className, ...props }) => (
        <Root {...props} className={classNames('dialog-footer', className)} />
    )
);
DialogFooter.displayName = 'DialogFooter';
