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

    it('caches are populated initially', () => {
        // getAllChildren cache
        expect(store.getAllChildren(1).map(i => i.id)).toEqual([2, 4, 3]);
        expect(store.getAllChildren(2).map(i => i.id)).toEqual([4]);
        // getAllParents cache
        expect(store.getAllParents(4).map(i => i.id)).toEqual([1, 2, 4]);
    });

    it('addItem updates caches correctly', () => {
        const newItem: Item = { id: 5, parent: 2, label: 'Grandchild 2' };
        store.addItem(newItem);

        expect(store.getChildren(2).map(i => i.id)).toContain(5);
        expect(store.getAllChildren(1).map(i => i.id)).toContain(5);
        expect(store.getAllParents(5).map(i => i.id)).toEqual([1, 2, 5]);
    });

    it('updateItem updates caches without changing parent', () => {
        store.updateItem({ id: 4, parent: 2, label: 'Updated Grandchild' });

        expect(store.getItem(4)?.label).toBe('Updated Grandchild');
        // caches should remain consistent
        expect(store.getAllParents(4).map(i => i.id)).toEqual([1, 2, 4]);
        expect(store.getAllChildren(2).map(i => i.id)).toContain(4);
    });

    it('moveItem updates caches correctly', () => {
        store.moveItem(4, 3); // move Grandchild 1 under Child 2

        expect(store.getChildren(2).map(i => i.id)).not.toContain(4);
        expect(store.getChildren(3).map(i => i.id)).toContain(4);
        expect(store.getAllParents(4).map(i => i.id)).toEqual([1, 3, 4]);
        expect(store.getAllChildren(1).map(i => i.id)).toContain(4);
    });

    it('removeItem clears caches correctly', () => {
        store.removeItem(2);

        expect(store.getItem(2)).toBeUndefined();
        expect(store.getItem(4)).toBeUndefined();
        expect(store.getAllChildren(1).map(i => i.id)).not.toContain(2);
        expect(store.getAllChildren(1).map(i => i.id)).not.toContain(4);
    });

    it('handles large dataset efficiently', () => {
        const largeItems: Item[] = [];
        for (let i = 1; i <= 10000; i++) {
            largeItems.push({ id: i, parent: i > 1 ? Math.floor(i / 2) : null, label: `Item ${i}` });
        }
        const largeStore = new TreeStore(largeItems);

        const start = performance.now();
        const allChildren = largeStore.getAllChildren(1);
        const end = performance.now();
        console.log('getAllChildren for 1 in large dataset took', end - start, 'ms');

        expect(allChildren.length).toBeGreaterThan(0);
        expect(allChildren.find(i => i.id === 10000)).toBeTruthy();
    });

    it('throws error on duplicate addItem', () => {
        expect(() => store.addItem({ id: 2, parent: 1, label: 'Duplicate' })).toThrow();
    });
});
