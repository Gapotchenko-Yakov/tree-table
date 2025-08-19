import type { Item } from '../types/tree';
import { TreeStore } from './TreeStore';

describe('TreeStore', () => {
    let items: Item[];
    let store: TreeStore;

    beforeEach(() => {
        items = [
            { id: 1, parent: null, label: 'Root' },
            { id: 2, parent: 1, label: 'Child 1' },
            { id: 3, parent: 1, label: 'Child 2' },
            { id: 4, parent: 2, label: 'Grandchild 1' },
        ];
        store = new TreeStore(items);
    });

    it('getAll returns all items', () => {
        expect(store.getAll()).toHaveLength(4);
    });

    it('getItem returns correct item', () => {
        expect(store.getItem(2)?.label).toBe('Child 1');
    });

    it('getChildren returns direct children', () => {
        expect(store.getChildren(1).map(i => i.id)).toEqual([2, 3]);
    });

    it('getAllChildren returns all descendants', () => {
        expect(store.getAllChildren(1).map(i => i.id)).toEqual([2, 4, 3]);
    });

    it('getAllParents returns path to root', () => {
        expect(store.getAllParents(4).map(i => i.id)).toEqual([1, 2, 4]);
    });

    it('addItem adds new item', () => {
        store.addItem({ id: 5, parent: 1, label: 'Child 3' });
        expect(store.getChildren(1).map(i => i.id)).toContain(5);
    });

    it('removeItem removes item and descendants', () => {
        store.removeItem(2);
        expect(store.getItem(2)).toBeUndefined();
        expect(store.getItem(4)).toBeUndefined();
    });
});
