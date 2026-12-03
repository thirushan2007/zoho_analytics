/* ============================================================
   data-panel.js — Data side panel
   Opened from the Tables sub-tab (Data module secondary sidebar).
   The tables list comes from data/source-tables.json (via
   source-tables.js) — the same endpoint that feeds the ontology
   create pane — grouped by source app.
   Figma: Side Nav Bar → Data (Light) (7000:64330)
   ============================================================ */

import * as treePanel from './tree-panel.js';
import { closeModulePanel } from './module-panel-state.js';
import { openTab } from './topbar-tabs.js';
import { SOURCES, SOURCE_TABLES, loadSourceTables } from '../pages/ontology/source-tables.js';
import { rememberTableLabel } from '../pages/data/table-data.js';
import { initPanelViewBy } from '../panel-view-by.js';
import { getDataPanelGroups } from './data-panel-data.js';

const VIEW_BY_STORAGE_KEY = 'data-panel-view-by';

function tableGroups() {
  return Object.values(SOURCES)
    .map((source) => ({
      label: source.fullLabel,
      items: SOURCE_TABLES.filter((t) => t.source === source.id).map((t) => ({
        icon: 'ZR-table24',
        label: t.label,
        route: `/data/table/${t.id}`,
      })),

    }))
    .filter((group) => group.items.length);
}

/* Folder view lists the real source tables grouped by app (ontology
   branch behavior); the other view-by modes keep the proto mock
   groups from Master. */
function groupsFor(viewBy) {
  if (viewBy === 'folder') return tableGroups();
  return getDataPanelGroups(viewBy);
}

function bindViewBy() {
  initPanelViewBy({
    storageKey: VIEW_BY_STORAGE_KEY,
    getGroups: groupsFor,
    defaultId: 'folder',
  });
}

export function render() {
  const viewBy = sessionStorage.getItem(VIEW_BY_STORAGE_KEY) || 'folder';
  return treePanel.render({
    searchLabel: 'Search tables',
    cta: 'Create New Table',
    viewBy: true,
    groups: groupsFor(viewBy),
  });
}

export function init() {
  treePanel.init();
  bindViewBy();

  const moduleEl = document.getElementById('sidebarModule');

  /* Tables load async from the JSON endpoint — re-render the panel
     once they arrive (only if the user is still on the Data panel). */
  loadSourceTables().then(() => {
    if (moduleEl?.dataset.path !== '/data') return;
    /* Master's panel chrome wraps content in #sidebarModuleContent —
       re-render there so the resize handle / backdrop survive. */
    const contentEl = document.getElementById('sidebarModuleContent');
    if (!contentEl) return;
    contentEl.innerHTML = render();
    treePanel.init();
    bindViewBy();
  });

  if (!moduleEl || moduleEl.dataset.dataActions === '1') return;
  moduleEl.dataset.dataActions = '1';

  moduleEl.addEventListener('click', (event) => {
    if (moduleEl.dataset.path !== '/data') return;

    const cta = event.target.closest('.panel-cta');
    if (cta) {
      closeModulePanel();
      if (location.hash !== '#/import') location.hash = '#/import';
      return;
    }

    const row = event.target.closest('.tree-row');
    if (!row) return;

    const label = row.querySelector('.tree-row__label')?.textContent?.trim();
    const route = row.dataset.route || '/data/table';

    closeModulePanel();

    if (route.startsWith('/data/table/')) {
      const tableId = route.split('/').pop();
      if (label) sessionStorage.setItem('dl-selected-table', label);
      sessionStorage.setItem('dl-selected-table-id', tableId);
      rememberTableLabel(tableId, label);
    } else if (label) {
      /* Mock view-by rows point at bare /data — label only. */
      sessionStorage.setItem('dl-selected-table', label);
    }

    openTab({
      route,
      label: label || 'Vendors',
      iconId: 'ZR-table24',
      navigate: true,
    });
  });
}
