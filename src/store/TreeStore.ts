export type ID = string | number;

export interface Item {
    id: ID;
    parent: ID | null;
    label: string;
    [key: string]: any;
}

export class TreeStore {
    private items: Item[] = [];
    private mapId: Map<ID, Item> = new Map();
    private mapParentToChildren: Map<ID | null, Item[]> = new Map();

    constructor(initialItems: Item[]) {
        this.items = initialItems;
        this.buildMaps();
    }

    private buildMaps() {
        this.mapId.clear();
        this.mapParentToChildren.clear();

        for (const item of this.items) {
            this.mapId.set(item.id, item);

            const children = this.mapParentToChildren.get(item.parent) || [];
            children.push(item);
            this.mapParentToChildren.set(item.parent, children);
        }
    }

    /** Возвращает все элементы */
    getAll(): Item[] {
        return this.items;
    }

    /** Возвращает элемент по id */
    getItem(id: ID): Item | undefined {
        return this.mapId.get(id);
    }

    /** Прямые дочерние элементы */
    getChildren(id: ID): Item[] {
        return this.mapParentToChildren.get(id) || [];
    }

    /** Все потомки элемента (рекурсивно) */
    getAllChildren(id: ID): Item[] {
        const result: Item[] = [];
        const stack: ID[] = [id];

        while (stack.length) {
            const currentId = stack.pop()!;
            const children = this.getChildren(currentId);

            for (const child of children) {
                result.push(child);
                stack.push(child.id);
            }
        }

        return result;
    }

    /** Цепочка родителей до корня (включая сам элемент) */
    getAllParents(id: ID): Item[] {
        const result: Item[] = [];
        let current = this.getItem(id);

        while (current) {
            result.unshift(current); // вставляем в начало, чтобы корень был последним
            if (current.parent == null) break;
            current = this.getItem(current.parent);
        }

        return result;
    }

    /** Добавляет новый элемент */
    addItem(item: Item) {
        this.items.push(item);
        this.mapId.set(item.id, item);

        const children = this.mapParentToChildren.get(item.parent) || [];
        children.push(item);
        this.mapParentToChildren.set(item.parent, children);
    }

    /** Обновляет элемент */
    updateItem(updatedItem: Item) {
        const existing = this.getItem(updatedItem.id);
        if (!existing) return;

        // Если родитель изменился, переставляем в mapParentToChildren
        if (existing.parent !== updatedItem.parent) {
            const oldParentChildren = this.mapParentToChildren.get(existing.parent);
            if (oldParentChildren) {
                const index = oldParentChildren.findIndex(c => c.id === updatedItem.id);
                if (index !== -1) oldParentChildren.splice(index, 1);
            }

            const newParentChildren = this.mapParentToChildren.get(updatedItem.parent) || [];
            newParentChildren.push(updatedItem);
            this.mapParentToChildren.set(updatedItem.parent, newParentChildren);
        }

        // Обновляем сам объект в mapId и items[]
        this.mapId.set(updatedItem.id, updatedItem);
        const idx = this.items.findIndex(i => i.id === updatedItem.id);
        if (idx !== -1) this.items[idx] = updatedItem;
    }

    /** Удаляет элемент и всех его потомков */
    removeItem(id: ID) {
        const toRemove = [id, ...this.getAllChildren(id).map(c => c.id)];

        // Удаляем из items
        this.items = this.items.filter(item => !toRemove.includes(item.id));

        // Удаляем из mapId
        for (const removeId of toRemove) {
            this.mapId.delete(removeId);
        }

        // Удаляем из mapParentToChildren
        for (const [parentId, children] of this.mapParentToChildren.entries()) {
            this.mapParentToChildren.set(
                parentId,
                children.filter(c => !toRemove.includes(c.id))
            );
        }
    }
}
