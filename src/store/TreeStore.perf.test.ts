import { describe, it, expect } from 'vitest';
import { TreeStore } from './TreeStore';
import type { Item } from '../types/tree';

function generateTree(numRoots: number, depth: number, fanout: number): Item[] {
    const items: Item[] = [];
    let idCounter = 1;

    const createNode = (parent: number | null, currentDepth: number) => {
        if (currentDepth > depth) return;

        for (let i = 0; i < fanout; i++) {
            const id = idCounter++;
            items.push({ id, parent, label: `Item ${id}` });
            createNode(id, currentDepth + 1);
        }
    };

    for (let r = 0; r < numRoots; r++) {
        createNode(null, 1);
    }

    return items;
}

describe('TreeStore performance', () => {
    const items: Item[] = generateTree(10, 4, 10); // ~10k элементов
    let store: TreeStore;

    it('initialization should be fast', () => {
        const start = performance.now();
        store = new TreeStore(items);
        const end = performance.now();
        console.log(`TreeStore init: ${end - start}ms`);
        expect(end - start).toBeLessThan(2000); // 2 сек для init
    });

    it('getAllParents should be fast', () => {
        const testId = items[items.length - 1].id;
        const start = performance.now();
        const path = store.getAllParents(testId);
        const end = performance.now();
        console.log(`getAllParents: ${end - start}ms, path length: ${path.length}`);
        expect(end - start).toBeLessThan(50);
    });

    it('getAllChildren should be fast', () => {
        const testId = items[0].id;
        const start = performance.now();
        const children = store.getAllChildren(testId);
        const end = performance.now();
        console.log(`getAllChildren: ${end - start}ms, children: ${children.length}`);
        expect(end - start).toBeLessThan(100);
    });

    it('addItem should not break performance', () => {
        const newItem: Item = { id: 'new', parent: items[0].id, label: 'New' };
        const start = performance.now();
        store.addItem(newItem);
        const end = performance.now();
        console.log(`addItem: ${end - start}ms`);
        expect(end - start).toBeLessThan(50);
    });

    it('removeItem should not break performance', () => {
        const start = performance.now();
        store.removeItem(items[0].id);
        const end = performance.now();
        console.log(`removeItem: ${end - start}ms`);
        expect(end - start).toBeLessThan(100);
    });
});
