<template>
  <div class="tree-container">
    <ag-grid-vue
      style="width: 100%; height: 100%;"
      class="ag-theme-alpine"
      :columnDefs="columnDefs"
      :defaultColDef="defaultColDef"
      :autoGroupColumnDef="autoGroupColumnDef"
      :rowData="treeData"
      :treeData="true"
      :groupDefaultExpanded="groupDefaultExpanded"
      :getDataPath="getDataPath"
      @grid-ready="onGridReady"
      @row-group-opened="updateRowNumbers"
    />
  </div>
</template>

<script setup lang="ts">
import type { ColDef, GetDataPath, GridApi, GridReadyEvent } from 'ag-grid-community';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import 'ag-grid-enterprise';
import { AgGridVue } from 'ag-grid-vue3';
import { ref, shallowRef } from 'vue';

import type { Item } from '../store/TreeStore';
import { TreeStore } from '../store/TreeStore';

const flatItems: Item[] = [
  { id: 1, parent: null, label: 'Айтем 1' },
  { id: '91064cee', parent: 1, label: 'Айтем 2' },
  { id: 3, parent: 1, label: 'Айтем 3' },
  { id: 4, parent: '91064cee', label: 'Айтем 4' },
  { id: 5, parent: '91064cee', label: 'Айтем 5' },
  { id: 6, parent: '91064cee', label: 'Айтем 6' },
  { id: 7, parent: 4, label: 'Айтем 7' },
  { id: 8, parent: 4, label: 'Айтем 8' },
];

const store = new TreeStore(flatItems);

interface TreeNode extends Item {
  path: string[];
  hasChildren?: boolean;
  rowNumber?: number;
}

// Преобразование TreeStore -> AG Grid tree
const buildTreeFromRoot = (store: TreeStore): TreeNode[] => {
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

const treeData = ref<TreeNode[]>(buildTreeFromRoot(store));

// Настройки AG Grid
const gridApi = shallowRef<GridApi | null>(null);

const autoGroupColumnDef = ref<ColDef>({
  headerName: 'Иерархия',
  minWidth: 200,
  cellRendererParams: {
    suppressCount: true,
    innerRenderer: (params: any) => {
      const type = params.data.hasChildren ? 'Группа' : 'Элемент';
      return `<div class="category-cell">
                <span class="category-badge">${type}</span>
              </div>`;
    },
  },
});

const columnDefs = ref<ColDef[]>([
  {
    headerName: '№ п/п',
    field: 'rowNumber',
    width: 60,
    sortable: true,
  },
  {
    field: 'label',
    headerName: 'Наименование',
    flex: 1,
  },
]);

const defaultColDef = ref<ColDef>({
  sortable: true,
  resizable: true,
  filter: true,
  flex: 1,
});

// TODO: make autoGroupColumnDef second column
// const gridOptions: GridOptions = {
//     // @ts-ignore
//   suppressAutoColumn: true
// };

const groupDefaultExpanded = ref(1);
const getDataPath = ref<GetDataPath>((data: TreeNode) => data.path);

// Пересчёт номера строки
const updateRowNumbers = () => {
  if (!gridApi.value) return;
  let counter = 1;
  gridApi.value.forEachNode(node => {
    node.setDataValue('rowNumber', counter++);
  });
};

const onGridReady = (params: GridReadyEvent) => {
  gridApi.value = params.api;
  params.api.sizeColumnsToFit();
  updateRowNumbers(); // первый пересчёт
};
</script>

<style scoped>
.tree-container {
  height: 600px;
  width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.category-cell {
  display: flex;
  gap: 6px;
  align-items: center;
}

.category-badge {
  font-weight: bold;
  color: #fff;
  background-color: #007bff;
  border-radius: 4px;
  padding: 2px 6px;
  font-size: 12px;
}
</style>
