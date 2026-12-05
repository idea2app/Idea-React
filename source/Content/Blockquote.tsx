import classNames from 'classnames';
import { ComponentPropsWithRef } from 'react';

import { polymorphic } from '../Helper/Polymorphic';

export const Blockquote = polymorphic<ComponentPropsWithRef<'blockquote'>>(
    ({ as: Root = 'blockquote', className, ...props }) => (
        <Root {...props} className={classNames('blockquote', className)} />
    )
);
Blockquote.displayName = 'Blockquote';

export const BlockquoteFooter = polymorphic<ComponentPropsWithRef<'figcaption'>>(
    ({ as: Root = 'figcaption', className, ...props }) => (
        <Root {...props} className={classNames('blockquote-footer', className)} />
    )
);
BlockquoteFooter.displayName = 'BlockquoteFooter';
