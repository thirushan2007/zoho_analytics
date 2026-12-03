/* ============================================================
   view-create-menu.js — Shared "Create New" header menu (views)
   Figma: Data / report header → + button dropdown
   ============================================================ */

import { createDropdownMenu } from './popup-menu.js';
import { openViewTab } from '../open-view-tab.js';

/** Menu rows for the primary Create (+) button on view headers. */
export function viewCreateMenuItems() {
  return [
    {
      label: 'Import Data / New Table',
      iconId: 'ZR-table24',
      multicolor: true,
      onClick: () => {
        openViewTab({
          route: '/import',
          label: 'New Table',
          iconId: 'ZR-table24',
          navigate: true,
        });
      },
    },
    { label: 'Data Pipeline', iconId: 'ZA-DataPipeline24', multicolor: true, onClick: () => {} },
    {
      label: 'New Query Table',
      iconId: 'ZR-query24',
      multicolor: true,
      onClick: () => { location.hash = '#/query-table-view'; },
    },
    'divider',
    { label: 'New Chart View', iconId: 'ZR-chart24', multicolor: true, onClick: () => {} },
    {
      label: 'New Pivot View',
      iconId: 'ZR-pivot24',
      multicolor: true,
      onClick: () => { location.hash = '#/pivot-view'; },
    },
    {
      label: 'New Summary View',
      iconId: 'ZR-summary24',
      multicolor: true,
      onClick: () => { location.hash = '#/summary-view'; },
    },
    {
      label: 'New Tabular View',
      iconId: 'ZR-tabular24',
      multicolor: true,
      onClick: () => { location.hash = '#/tabular-view'; },
    },
    'divider',
    {
      label: 'New Dashboard',
      iconId: 'ZR-dashboard24',
      multicolor: true,
      onClick: () => { location.hash = '#/dashboards'; },
    },
    'divider',
    { heading: 'Auto Generate Reports:' },
    {
      label: 'Similar to Another Table',
      iconId: 'ZA-Nav-SimilartoAnothertable24',
      multicolor: true,
      onClick: () => {},
    },
    {
      label: 'With Auto Analysis',
      iconId: 'ZA-Nav-AutoAnalysis24',
      multicolor: true,
      onClick: () => {},
    },
    { label: 'Ask Zia', iconId: 'ZR-zia', multicolor: true, onClick: () => {} },
  ];
}

/**
 * Bind the standard Create (+) dropdown to a header button.
 * @param {HTMLElement | null} btn
 * @param {{ width?: number }} [opts]
 */
export function bindViewCreateMenu(btn, opts = {}) {
  if (!btn) return null;

  const menu = createDropdownMenu(viewCreateMenuItems(), {
    inset: true,
    align: 'end',
    width: opts.width ?? 260,
    onOpenChange: (open) => {
      btn.setAttribute('aria-expanded', String(open));
    },
  });

  btn.addEventListener('click', (event) => {
    event.stopPropagation();
    menu.toggle(btn);
  });

  return menu;
}
