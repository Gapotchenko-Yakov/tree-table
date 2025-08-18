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
    />
  </div>
</template>

<script setup lang="ts">
import { ref, shallowRef } from 'vue';
import { AgGridVue } from 'ag-grid-vue3';
import type { ColDef, GridApi, GridReadyEvent, GetDataPath, GridOptions } from 'ag-grid-community';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import 'ag-grid-enterprise';

// Типы данных
interface FlatItem {
  id: string | number;
  parent: string | number | null;
  label: string;
  [key: string]: any;
}

interface TreeNode extends FlatItem {
  path: string[];
  hasChildren?: boolean;
}

// Моковые данные из задания
const flatItems: FlatItem[] = [
  { id: 1, parent: null, label: 'Айтем 1' },
  { id: '91064cee', parent: 1, label: 'Айтем 2' },
  { id: 3, parent: 1, label: 'Айтем 3' },
  { id: 4, parent: '91064cee', label: 'Айтем 4' },
  { id: 5, parent: '91064cee', label: 'Айтем 5' },
  { id: 6, parent: '91064cee', label: 'Айтем 6' },
  { id: 7, parent: 4, label: 'Айтем 7' },
  { id: 8, parent: 4, label: 'Айтем 8' },
];

// Преобразование плоской структуры в дерево для AG Grid
const buildTreeData = (items: FlatItem[]): TreeNode[] => {
  const itemMap = new Map<string | number, TreeNode>();
  const rootNodes: TreeNode[] = [];
  
  // Создаем узлы и определяем детей
  items.forEach(item => {
    const node: TreeNode = {
      ...item,
      path: [],
      hasChildren: false
    };
    itemMap.set(item.id, node);
  });

  // Строим пути и определяем родительские связи
  items.forEach(item => {
    const node = itemMap.get(item.id)!;
    const path: string[] = [];
    let parentId = item.parent;
    
    while (parentId !== null) {
      const parent = itemMap.get(parentId);
      if (!parent) break;
      
      path.unshift(parent.label);
      parent.hasChildren = true;
      parentId = parent.parent;
    }
    
    node.path = [...path, node.label];
    
    if (item.parent === null) {
      rootNodes.push(node);
    }
  });

  return Array.from(itemMap.values());
};

// Данные для таблицы
const treeData = ref<TreeNode[]>(buildTreeData(flatItems));

// Настройки AG Grid
const gridApi = shallowRef<GridApi | null>(null);

const autoGroupColumnDef = ref<ColDef>({
  headerName: 'Иерархия',
  minWidth: 200,
  cellRendererParams: {
    suppressCount: true,
    innerRenderer: 'label'
  }
});

const columnDefs = ref<ColDef[]>([
  {
    headerName: '№ п/п',
    valueGetter: 'node.rowIndex + 1',
    width: 60,
    sortable: true,
  },
    {
    field: 'label',
    headerName: 'Наименование',
    flex: 1,
    cellRendererParams: {
      suppressCount: true
    }
  },
]);

const defaultColDef = ref<ColDef>({
  sortable: true,
  resizable: true,
  filter: true,
  flex: 1
});

// const gridOptions: GridOptions = {
//     // @ts-ignore
//   suppressAutoColumn: true
// };

const groupDefaultExpanded = ref(1);
const getDataPath = ref<GetDataPath>((data: TreeNode) => data.path);

const onGridReady = (params: GridReadyEvent) => {
  gridApi.value = params.api;
  params.api.sizeColumnsToFit();
};
</script>

<style scoped>
.tree-container {
  height: 600px;
  width: 800px;
  margin: 0 auto;
  padding: 20px;
}
</style>