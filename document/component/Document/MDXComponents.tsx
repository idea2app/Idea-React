import { ComponentProps } from 'react';

import { Table, TableProps } from '../../../source/Content/Tables';
import { CodeCard, DocumentCodeFence } from './Example';
import { createHeadingIds, documentTitle, Heading } from './Heading';

const MDXTable = (props: TableProps) => <Table {...props} responsive />;

export const useMDXComponents = (components = {}) => {
    const nextId = createHeadingIds();

    return {
        CodeCard,
        h1: Object.assign(
            (props: ComponentProps<'h1'>) => <Heading {...props} as="h1" nextId={nextId} />,
            {
                [documentTitle]: true
            }
        ),
        h2: (props: ComponentProps<'h2'>) => <Heading {...props} as="h2" nextId={nextId} />,
        h3: (props: ComponentProps<'h3'>) => <Heading {...props} as="h3" nextId={nextId} />,
        h4: (props: ComponentProps<'h4'>) => <Heading {...props} as="h4" nextId={nextId} />,
        h5: (props: ComponentProps<'h5'>) => <Heading {...props} as="h5" nextId={nextId} />,
        h6: (props: ComponentProps<'h6'>) => <Heading {...props} as="h6" nextId={nextId} />,
        table: MDXTable,
        pre: DocumentCodeFence,
        ...components
    };
};
