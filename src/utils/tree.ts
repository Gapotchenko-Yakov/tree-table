import type { TreeStore } from "../store/TreeStore";
import type { Item, TreeNode } from "../types/tree";

// Преобразование TreeStore -> AG Grid tree
export const buildTreeFromRoot = (store: TreeStore): TreeNode[] => {
    const result: TreeNode[] = [];

    const buildNode = (item: Item, parentPath: string[]): TreeNode => {
        const children = store.getChildren(item.id);
        const node: TreeNode = {
            ...item,
            path: [...parentPath, item.label],
            hasChildren: children.length > 0,
        };

        result.push(node);
        children.forEach(child => buildNode(child, node.path));
        return node;
    };

    // Начинаем с корней
    store.getAll().filter(i => i.parent === null).forEach(root => buildNode(root, []));
    return result;
};