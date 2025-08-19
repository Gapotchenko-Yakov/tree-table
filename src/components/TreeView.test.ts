import { mount } from "@vue/test-utils";
import TreeView from "./TreeView.vue";
import { TreeStore } from "../store/TreeStore";
import { buildTreeFromRoot } from "../utils/tree";

describe("TreeView.vue", () => {
    it("рендерит AgGridVue", () => {
        const wrapper = mount(TreeView);

        const grid = wrapper.findComponent({ name: "AgGridVue" });
        expect(grid.exists()).toBe(true);
    });

    it("передаёт в AgGridVue treeData как rowData", () => {
        const wrapper = mount(TreeView);

        const grid = wrapper.findComponent({ name: "AgGridVue" });
        expect(Array.isArray(grid.props("rowData"))).toBe(true);
        expect(grid.props("rowData").length).toBeGreaterThan(0);
    });

    it("buildTreeFromRoot формирует дерево правильно", () => {
        const items = [
            { id: 1, parent: null, label: "A" },
            { id: 2, parent: 1, label: "B" },
            { id: 3, parent: 2, label: "C" }
        ];

        const store = new TreeStore(items);

        const tree = buildTreeFromRoot(store);

        expect(tree.map((n: any) => n.label)).toEqual(["A", "B", "C"]);
        expect(tree[0].path).toEqual(["A"]);
        expect(tree[1].path).toEqual(["A", "B"]);
        expect(tree[2].path).toEqual(["A", "B", "C"]);
    });

    // it("updateRowNumbers присваивает номера строк", () => {
    //     // мокируем API
    //     const fakeNodes: any[] = [];
    //     for (let i = 0; i < 3; i++) {
    //         fakeNodes.push({ setDataValue: vi.fn() });
    //     }

    //     const apiMock = {
    //         forEachNode: (cb: (node: any) => void) => fakeNodes.forEach(cb),
    //     };

    //     updateRowNumbers(apiMock);

    //     expect(fakeNodes[0].setDataValue).toHaveBeenCalledWith("rowNumber", 1);
    //     expect(fakeNodes[1].setDataValue).toHaveBeenCalledWith("rowNumber", 2);
    //     expect(fakeNodes[2].setDataValue).toHaveBeenCalledWith("rowNumber", 3);
    // });
});
