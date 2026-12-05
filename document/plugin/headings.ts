import { MdastNode } from './types';

const textOf = (node: MdastNode): string =>
    node.value ?? (node.children || []).map(textOf).join('');

const visit = (node: MdastNode, callback: (node: MdastNode) => void) => {
    callback(node);

    for (const child of node.children || []) visit(child, callback);
};

export const remarkHeadingIds = () => (tree: MdastNode) => {
    const ids = new Set<string>();

    visit(tree, ({ attributes, data }) => {
        const id = attributes?.find(attribute => attribute.name === 'id')?.value;

        if (typeof id === 'string') ids.add(id);
        if (typeof data?.hProperties?.id === 'string') ids.add(data.hProperties.id);
    });

    visit(tree, node => {
        if (node.type !== 'heading' || node.data?.hProperties?.id) return;

        const base =
            textOf(node)
                .toLowerCase()
                .replace(/\W+/g, '-')
                .replace(/^-+|-+$/g, '') || 'section';
        let id = base;
        let suffix = 1;

        while (ids.has(id)) id = `${base}-${suffix++}`;

        ids.add(id);
        node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id } };
    });
};
