/* ============================================================
   panel-view-by.js — View-by menu for module side panels
   Folder · Related Views · Types · Classified View
   ============================================================ */

import { icon } from './icons.js';
import { createDropdownMenu } from './components/popup-menu.js';
import { refreshPanelTree } from './components/tree-panel.js';

export const PANEL_VIEW_BY_OPTIONS = [
  { id: 'folder', label: 'Folder', iconId: 'ZR-viewByFolderIcon' },
  { id: 'related', label: 'Related Views', iconId: 'ZR-viewByRVIcon' },
  { id: 'types', label: 'Types', iconId: 'ZR-viewByTypesIcon' },
  { id: 'classified', label: 'Classified View', iconId: 'ZA-classifiedView' },
];

/**
 * Wire the panel toolbar view-by button and refresh the tree on selection.
 * @param {{ storageKey: string, getGroups: (viewById: string) => object[], defaultId?: string }} opts
 */
export function initPanelViewBy({ storageKey, getGroups, defaultId = 'folder' }) {
  const moduleEl = document.getElementById('sidebarModule');
  const viewByBtn = moduleEl?.querySelector('[data-panel-view-by]');
  if (!viewByBtn || !getGroups) return;

  let selected = sessionStorage.getItem(storageKey) || defaultId;
  if (!PANEL_VIEW_BY_OPTIONS.some((opt) => opt.id === selected)) {
    selected = defaultId;
  }

  const syncButton = (opt) => {
    viewByBtn.innerHTML = icon(opt.iconId, { size: 16 });
    const tip = `View by ${opt.label}`;
    viewByBtn.title = tip;
    viewByBtn.setAttribute('aria-label', tip);
    viewByBtn.setAttribute('data-tooltip', tip);
  };

  let menu;

  const applyViewBy = (id, { updateMenuIndex } = {}) => {
    selected = id;
    sessionStorage.setItem(storageKey, id);
    moduleEl.dataset.panelViewBy = id;
    refreshPanelTree(getGroups(id));
    const opt = PANEL_VIEW_BY_OPTIONS.find((entry) => entry.id === id) || PANEL_VIEW_BY_OPTIONS[0];
    syncButton(opt);
    if (typeof updateMenuIndex === 'number') menu?.setSelected(updateMenuIndex);
  };

  menu = createDropdownMenu(
    PANEL_VIEW_BY_OPTIONS.map((opt, index) => ({
      label: opt.label,
      iconId: opt.iconId,
      selected: opt.id === selected,
      onClick: () => applyViewBy(opt.id, { updateMenuIndex: index }),
    })),
    {
      inset: true,
      onOpenChange: (open) => {
        viewByBtn.setAttribute('aria-expanded', String(open));
        viewByBtn.classList.toggle('panel-toolbar__btn--active', open);
      },
    },
  );

  viewByBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    menu.toggle(viewByBtn);
  });

  applyViewBy(selected);
}
