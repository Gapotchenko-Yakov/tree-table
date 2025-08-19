import type { ID, Item } from "../types/tree";

export class TreeStore {
    private mapId: Map<ID, Item> = new Map();
    private mapParentToChildren: Map<ID | null, Set<Item>> = new Map();
    private pathCache: Map<ID, Item[]> = new Map();
    private allChildrenCache: Map<ID, Item[]> = new Map();

    constructor(initialItems: Item[]) {
        for (const item of initialItems) {
            this.addItem(item, false);
        }
        this.rebuildCaches();
    }

    /** Добавляет новый элемент */
    addItem(item: Item, rebuildCache = true) {
        if (this.mapId.has(item.id)) {
            throw new Error(`Item with id ${item.id} already exists`);
        }
        this.mapId.set(item.id, item);

        if (!this.mapParentToChildren.has(item.parent)) {
            this.mapParentToChildren.set(item.parent, new Set());
        }
        this.mapParentToChildren.get(item.parent)!.add(item);

        if (rebuildCache) {
            this.rebuildCachesForItem(item);
            let parentId = item.parent;
            while (parentId !== null) {
                const parent = this.mapId.get(parentId);
                if (!parent) break;
                this.allChildrenCache.delete(parentId);
                parentId = parent.parent ?? null;
            }
        }
    }


    /** Обновляет свойства элемента, не меняя родителя */
    updateItem(updatedItem: Item) {
        const existing = this.mapId.get(updatedItem.id);
        if (!existing) return;

        const parentChanged = existing.parent !== updatedItem.parent;
        Object.assign(existing, updatedItem);

        if (parentChanged) {
            this.moveItem(updatedItem.id, updatedItem.parent);
        } else {
            this.rebuildCachesForItem(existing);
        }
    }

    /** Перемещает элемент к новому родителю */
    moveItem(id: ID, newParent: ID | null) {
        const item = this.mapId.get(id);
        if (!item) return;

        // удаляем из старого родителя
        const oldParent = item.parent;
        if (oldParent !== null) {
            this.mapParentToChildren.get(oldParent)?.delete(item);
        }

        // добавляем к новому родителю
        item.parent = newParent;
        if (!this.mapParentToChildren.has(newParent)) {
            this.mapParentToChildren.set(newParent, new Set());
        }
        this.mapParentToChildren.get(newParent)!.add(item);

        // пересчёт кэшей только для перемещенного элемента и его потомков
        this.rebuildCachesForItemAndDescendants(item);
    }

    /** Удаляет элемент и всех его потомков */
    removeItem(id: ID) {
        const allToRemove = [id, ...this.getAllChildren(id).map(c => c.id)];

        // очистка кэшей у родителей
        const parentsToUpdate = new Set<ID>();
        for (const removeId of allToRemove) {
            const item = this.mapId.get(removeId);
            if (item && item.parent !== null) parentsToUpdate.add(item.parent);
        }

        for (const removeId of allToRemove) {
            const item = this.mapId.get(removeId);
            if (!item) continue;

            this.mapParentToChildren.get(item.parent)?.delete(item);
            this.mapId.delete(removeId);
            this.pathCache.delete(removeId);
            this.allChildrenCache.delete(removeId);
        }

        for (const parentId of parentsToUpdate) {
            this.allChildrenCache.delete(parentId);
        }
    }


    /** Прямой элемент по id */
    getItem(id: ID): Item | undefined {
        return this.mapId.get(id);
    }

    /** Прямые дети */
    getChildren(id: ID): Item[] {
        return Array.from(this.mapParentToChildren.get(id) || []);
    }

    /** Все потомки рекурсивно с кэшем */
    getAllChildren(id: ID): Item[] {
        if (this.allChildrenCache.has(id)) return this.allChildrenCache.get(id)!;

        const result: Item[] = [];
        const dfs = (currentId: ID) => {
            const children = this.getChildren(currentId);
            for (const child of children) {
                result.push(child);
                dfs(child.id);
            }
        };
        dfs(id);

        this.allChildrenCache.set(id, result);
        return result;
    }

    /** Путь к корню, включая элемент, с кэшем */
    getAllParents(id: ID): Item[] {
        if (this.pathCache.has(id)) return this.pathCache.get(id)!;

        const path: Item[] = [];
        let current = this.getItem(id);

        while (current) {
            path.unshift(current);
            current = current.parent !== null ? this.getItem(current.parent) : undefined;
        }

        this.pathCache.set(id, path);
        return path;
    }

    /** Все элементы в плоском виде */
    getAll(): Item[] {
        return Array.from(this.mapId.values());
    }

    /** Перестраивает все кэши */
    private rebuildCaches() {
        this.pathCache.clear();
        this.allChildrenCache.clear();
        for (const id of this.mapId.keys()) {
            this.getAllParents(id);
            this.getAllChildren(id);
        }
    }

    /** Перестраивает кэши только для одного элемента */
    private rebuildCachesForItem(item: Item) {
        this.pathCache.delete(item.id);
        this.allChildrenCache.delete(item.id);
        this.getAllParents(item.id);
        this.getAllChildren(item.id);
    }

    /** Перестраивает кэши для элемента и всех его потомков */
    private rebuildCachesForItemAndDescendants(item: Item) {
        this.rebuildCachesForItem(item);
        for (const child of this.getAllChildren(item.id)) {
            this.rebuildCachesForItem(child);
        }
    }
}
