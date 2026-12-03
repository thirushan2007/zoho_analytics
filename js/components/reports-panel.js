/* ============================================================
   reports-panel.js — Reports side panel
   Figma: Side Nav Bar → Reports (Light) (7000:64573)
   ============================================================ */

import * as treePanel from './tree-panel.js';
import { closeModulePanel } from './module-panel-state.js';
import { openViewTab } from '../open-view-tab.js';
import { initPanelViewBy } from '../panel-view-by.js';
import { getReportsPanelGroups } from './reports-panel-data.js';

const VIEW_BY_STORAGE_KEY = 'reports-panel-view-by';

export function render() {
  const viewBy = sessionStorage.getItem(VIEW_BY_STORAGE_KEY) || 'folder';
  return treePanel.render({
    searchLabel: 'Search reports',
    cta: 'Create New Report',
    viewBy: true,
    groups: getReportsPanelGroups(viewBy),
  });
}

export function init() {
  treePanel.init();

  initPanelViewBy({
    storageKey: VIEW_BY_STORAGE_KEY,
    getGroups: getReportsPanelGroups,
    defaultId: 'folder',
  });

  const moduleEl = document.getElementById('sidebarModule');
  if (!moduleEl || moduleEl.dataset.reportsActions === '1') return;
  moduleEl.dataset.reportsActions = '1';

  moduleEl.addEventListener('click', (event) => {
    if (moduleEl.dataset.path !== '/reports') return;

    const cta = event.target.closest('.panel-cta');
    if (cta) {
      closeModulePanel();
      if (location.hash !== '#/reports') location.hash = '#/reports';
      return;
    }

    const row = event.target.closest('.tree-row');
    if (!row) return;

    const label = row.querySelector('.tree-row__label')?.textContent?.trim();
    const route = row.dataset.route || '/reports/view';
    const sectionId = row.dataset.sectionId || '';
    const viewTitle = row.dataset.viewTitle || label || '';

    if (route === '/explorer') {
      sessionStorage.setItem('explorer-view-by', 'types');
      if (sectionId) sessionStorage.setItem('explorer-type-section', sectionId);
      if (location.hash !== '#/explorer') location.hash = '#/explorer';
      else window.dispatchEvent(new HashChangeEvent('hashchange'));
      return;
    }

    openViewTab({
      route,
      label: viewTitle || label || '',
      navigate: true,
    });
  });
}
