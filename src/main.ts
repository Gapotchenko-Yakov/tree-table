import { createApp } from 'vue'
import './style.css'
import App from './App.vue'


import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';


import 'ag-grid-enterprise';
import { ModuleRegistry } from 'ag-grid-community';
import { ClientSideRowModelModule, AllCommunityModule } from 'ag-grid-community';
import {
    ExcelExportModule,
    MasterDetailModule,
    RowGroupingModule,
    ValidationModule,
    TreeDataModule,
    RowSelectionModule,
    // LicenseManager,
} from 'ag-grid-enterprise';

// Регистрируем модули
ModuleRegistry.registerModules([
    AllCommunityModule,
    TreeDataModule
]);

// LicenseManager.setLicenseKey("ЛИЦЕНЗИОННЫЙ_КЛЮЧ");



createApp(App).mount('#app')
