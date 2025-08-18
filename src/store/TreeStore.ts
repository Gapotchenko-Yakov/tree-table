export type ID = string | number;

export interface Item {
    id: ID;
    parent: ID | null;
    label: string;
    [key: string]: any;
}

export class TreeStore {
    private mapId: Map<ID, Item> = new Map();
    private mapParentToChildren: Map<ID | null, Item[]> = new Map();
    private pathCache: Map<ID, Item[]> = new Map();

    constructor(initialItems: Item[]) {
        initialItems.forEach(item => this.addItem(item, false));
        this.rebuildPathCache();
    }

    /** Добавляет новый элемент. Если rebuildCache = true, пересчитываем пути */
    addItem(item: Item, rebuildCache = true) {
        if (this.mapId.has(item.id)) {
            throw new Error(`Item with id ${item.id} already exists`);
        }
        this.mapId.set(item.id, item);

        if (!this.mapParentToChildren.has(item.parent)) {
            this.mapParentToChildren.set(item.parent, []);
        }
        this.mapParentToChildren.get(item.parent)!.push(item);

        if (rebuildCache) this.rebuildPathCache();
    }

    /** Обновляет свойства элемента, не меняя родителя */
    updateItem(updatedItem: Item) {
        const existing = this.mapId.get(updatedItem.id);
        if (!existing) return;

        Object.assign(existing, updatedItem);
        this.rebuildPathCache();
    }

    /** Перемещает элемент к новому родителю */
    moveItem(id: ID, newParent: ID | null) {
        const item = this.mapId.get(id);
        if (!item) return;

        const oldParent = item.parent;
        if (oldParent !== null) {
            const siblings = this.mapParentToChildren.get(oldParent);
            if (siblings) {
                this.mapParentToChildren.set(
                    oldParent,
                    siblings.filter(c => c.id !== id)
                );
            }
        }

        item.parent = newParent;

        if (!this.mapParentToChildren.has(newParent)) {
            this.mapParentToChildren.set(newParent, []);
        }
        this.mapParentToChildren.get(newParent)!.push(item);

        this.rebuildPathCache();
    }

    /** Удаляет элемент и всех его потомков */
    removeItem(id: ID) {
        const toRemove = [id, ...this.getAllChildren(id).map(c => c.id)];

        for (const removeId of toRemove) {
            const item = this.mapId.get(removeId);
            if (!item) continue;

            // удаляем из mapParentToChildren
            const siblings = this.mapParentToChildren.get(item.parent);
            if (siblings) {
                this.mapParentToChildren.set(
                    item.parent,
                    siblings.filter(c => c.id !== removeId)
                );
            }

            this.mapId.delete(removeId);
            this.pathCache.delete(removeId);
        }
    }

    /** Получить элемент по id */
    getItem(id: ID): Item | undefined {
        return this.mapId.get(id);
    }

    /** Прямые дети */
    getChildren(id: ID): Item[] {
        return this.mapParentToChildren.get(id) || [];
    }

    /** Все потомки рекурсивно */
    getAllChildren(id: ID): Item[] {
        const result: Item[] = [];
        const stack: ID[] = [id];

        while (stack.length) {
            const currentId = stack.pop()!;
            const children = this.getChildren(currentId);
            children.forEach(child => {
                result.push(child);
                stack.push(child.id);
            });
        }

        return result;
    }

    /** Все родители до корня, включая элемент, с кэшированием */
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

    /** Получить все элементы в плоском виде */
    getAll(): Item[] {
        return Array.from(this.mapId.values());
    }

    /** Перестраивает весь кэш путей */
    private rebuildPathCache() {
        this.pathCache.clear();
        for (const id of this.mapId.keys()) {
            this.getAllParents(id);
        }
    }
}
