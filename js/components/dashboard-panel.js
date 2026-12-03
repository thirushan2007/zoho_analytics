/* ============================================================
   dashboard-panel.js — Dashboard side panel
   Figma: Side Nav Bar → Dahboard (Light) (7000:64779)
   ============================================================ */

import * as treePanel from './tree-panel.js';
import { closeModulePanel } from './module-panel-state.js';
import { openViewTab } from '../open-view-tab.js';
import { initPanelViewBy } from '../panel-view-by.js';
import { getDashboardPanelGroups } from './dashboard-panel-data.js';

const VIEW_BY_STORAGE_KEY = 'dashboard-panel-view-by';

export function render() {
  const viewBy = sessionStorage.getItem(VIEW_BY_STORAGE_KEY) || 'folder';
  return treePanel.render({
    searchLabel: 'Search dashboards',
    cta: 'Create New Dashboard',
    viewBy: true,
    groups: getDashboardPanelGroups(viewBy),
  });
}

export function init() {
  treePanel.init();

  initPanelViewBy({
    storageKey: VIEW_BY_STORAGE_KEY,
    getGroups: getDashboardPanelGroups,
    defaultId: 'folder',
  });

  const moduleEl = document.getElementById('sidebarModule');
  if (!moduleEl || moduleEl.dataset.dashboardActions === '1') return;
  moduleEl.dataset.dashboardActions = '1';

  moduleEl.addEventListener('click', (event) => {
    if (moduleEl.dataset.path !== '/dashboards') return;

    const cta = event.target.closest('.panel-cta');
    if (cta) {
      closeModulePanel();
      if (location.hash !== '#/dashboards') location.hash = '#/dashboards';
      return;
    }

    const row = event.target.closest('.tree-row');
    if (!row) return;

    const route = row.dataset.route;
    if (!route) return;

    const label = row.querySelector('.tree-row__label')?.textContent?.trim();

    openViewTab({
      route,
      label: label || 'Dashboard',
      navigate: true,
    });
  });
}
