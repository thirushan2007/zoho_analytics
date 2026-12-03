/* ============================================================
   pivot-view.js — Pivot view (Profit - Sum % of Column)
   Opened from Explorer > Types > Pivots
   ============================================================ */

import { icon } from '../js/icons.js';
import { button } from '../js/components/button.js';
import { createDropdownMenu } from '../js/components/popup-menu.js';
import { bindViewCreateMenu } from '../js/components/view-create-menu.js';
import { PIVOT_VIEW, PIVOT_ROWS, REGIONS } from '../js/pages/pivot-view/profit-sum-data.js';
import { createThemesDialog } from '../js/pages/pivot-view/themes-dialog.js';

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

function titleIconBtn(iconId, label, { btnId = '', menu = false } = {}) {
  return button({
    id: btnId,
    primary: false,
    label: '',
    icon: icon(iconId, { size: 16, cls: 'za-btn__icon' }),
    ariaLabel: label,
    dataTooltip: label,
    cls: 'pv-title-icon-btn',
    ariaHaspopup: menu ? 'menu' : undefined,
    ariaExpanded: menu ? false : undefined,
  });
}

function toolbarIconBtn(iconId, label, { btnId = '', multicolor = false } = {}) {
  const iconCls = multicolor ? 'za-btn__icon za-icon--multicolor' : 'za-btn__icon';
  return button({
    id: btnId,
    primary: false,
    label: '',
    icon: icon(iconId, { size: 16, cls: iconCls }),
    ariaLabel: label,
    dataTooltip: label,
    cls: 'pv-toolbar-icon-btn',
  });
}

function regionCells(metrics) {
  return `
    <td class="pv-pivot__td pv-pivot__td--num pv-pivot__td--profit">${esc(metrics.profit)}</td>
    <td class="pv-pivot__td pv-pivot__td--num">${esc(metrics.cost)}</td>
    <td class="pv-pivot__td pv-pivot__td--num">${esc(metrics.sales)}</td>`;
}

function pivotRowHtml(row, index) {
  const isCategory = row.kind === 'category';
  const trCls = isCategory ? 'pv-pivot__tr pv-pivot__tr--category' : 'pv-pivot__tr pv-pivot__tr--product';
  const categoryCell = isCategory
    ? `<th class="pv-pivot__th pv-pivot__th--body" scope="row">${esc(row.category)}</th>`
    : `<td class="pv-pivot__td pv-pivot__td--category"></td>`;
  const productCell = isCategory
    ? `<td class="pv-pivot__td pv-pivot__td--product"></td>`
    : `<td class="pv-pivot__td pv-pivot__td--product">${esc(row.product || '')}</td>`;

  return `
    <tr class="${trCls}">
      <td class="pv-pivot__td pv-pivot__td--index">${index + 1}</td>
      ${categoryCell}
      ${productCell}
      ${regionCells(row.west)}
      ${regionCells(row.east)}
      ${regionCells(row.central)}
    </tr>`;
}

function pivotTableHtml() {
  const regionHead = REGIONS.map((name) => `
    <th class="pv-pivot__th pv-pivot__th--region" colspan="3" scope="colgroup">${esc(name)}</th>
  `).join('');

  const metricHead = REGIONS.map(() => `
    <th class="pv-pivot__th pv-pivot__th--metric" scope="col">Total Profit</th>
    <th class="pv-pivot__th pv-pivot__th--metric" scope="col">Total Cost</th>
    <th class="pv-pivot__th pv-pivot__th--metric" scope="col">Total Sales</th>
  `).join('');

  return `
    <div class="pv-pivot-wrap">
      <table class="pv-pivot">
        <thead>
          <tr class="pv-pivot__head-row">
            <th class="pv-pivot__th pv-pivot__th--corner" rowspan="2" scope="col">#</th>
            <th class="pv-pivot__th pv-pivot__th--corner" rowspan="2" scope="col">
              <span class="pv-pivot__sort-label">Product Category ${icon('ZR-dropDown', { size: 8 })}</span>
            </th>
            <th class="pv-pivot__th pv-pivot__th--corner" rowspan="2" scope="col">
              <span class="pv-pivot__sort-label">Product ${icon('ZR-dropDown', { size: 8 })}</span>
            </th>
            ${regionHead}
          </tr>
          <tr class="pv-pivot__head-row pv-pivot__head-row--metrics">
            ${metricHead}
          </tr>
        </thead>
        <tbody>
          ${PIVOT_ROWS.map(pivotRowHtml).join('')}
        </tbody>
      </table>
    </div>`;
}

function headerHtml({ title, description }) {
  return `
    <header class="pv-header">
      <div class="pv-header__left">
        <div class="pv-title-row">
          <h1 class="pv-title">${esc(title)}</h1>
          <div class="pv-title-actions">
            ${titleIconBtn('ZR-fav', 'Favourite')}
            ${titleIconBtn('ZR-refresh', 'Refresh')}
            ${titleIconBtn('ZR-discussion', 'Comment')}
            ${titleIconBtn('ZA-Save', 'Save')}
            ${titleIconBtn('ZR-more', 'More', { btnId: 'pvTitleMoreBtn', menu: true })}
          </div>
        </div>
        <p class="pv-desc">${esc(description)}</p>
      </div>
      <div class="pv-header__right">
        ${button({ label: 'Edit Design', primary: true, cls: 'pv-btn-design' })}
        ${button({
          id: 'pvCreateBtn',
          primary: true,
          label: '',
          icon: icon('ZR-createNew', { size: 16, cls: 'za-btn__icon' }),
          ariaLabel: 'Create',
          ariaHaspopup: 'menu',
          ariaExpanded: false,
          cls: 'pv-btn-plus',
        })}
        ${button({
          id: 'pvInsightsBtn',
          label: 'Insights',
          primary: false,
          icon: icon('ZR-zia', { size: 16, cls: 'za-btn__icon za-icon--multicolor' }),
          cls: 'pv-btn-insights',
        })}
        ${button({
          id: 'pvShareBtn',
          label: 'Share',
          primary: false,
          ariaHaspopup: 'menu',
          ariaExpanded: false,
        })}
        ${toolbarIconBtn('ZR-export', 'Export', { btnId: 'pvExportBtn' })}
        ${toolbarIconBtn('ZR-discussion', 'Comments', { btnId: 'pvCommentsBtn' })}
        ${toolbarIconBtn('ZR-setTimer', 'Alerts', { btnId: 'pvAlertsBtn' })}
        ${toolbarIconBtn('ZA-settings', 'Settings', { btnId: 'pvSettingsBtn' })}
      </div>
    </header>`;
}

function toolbarHtml() {
  return `
    <div class="pv-toolbar">
      <div class="pv-toolbar__left">
        ${button({ id: 'pvSortBtn', label: 'Sort', primary: false, ariaHaspopup: 'menu', ariaExpanded: false })}
        ${button({ id: 'pvShowHideBtn', label: 'Show/Hide', primary: false, ariaHaspopup: 'menu', ariaExpanded: false })}
        <div class="pv-toolbar__icons" role="group" aria-label="Formatting">
          ${button({
            primary: false,
            label: 'T',
            ariaLabel: 'Text formatting',
            dataTooltip: 'Text formatting',
            cls: 'pv-toolbar-format-btn',
          })}
          ${toolbarIconBtn('icon-line1', 'Line chart', { multicolor: true })}
          ${toolbarIconBtn('icon-bar-flat', 'Bar chart', { multicolor: true })}
          ${titleIconBtn('ZR-more', 'More formatting options')}
        </div>
        ${button({ id: 'pvUnderlyingBtn', label: 'Underlying Data', primary: false })}
        ${button({ id: 'pvThemesBtn', label: 'Themes', primary: false, ariaHaspopup: 'dialog', ariaExpanded: false })}
      </div>
      <div class="pv-toolbar__right" role="group" aria-label="View mode">
        ${toolbarIconBtn('ZA-pivot-tab', 'Pivot view', { btnId: 'pvViewPivotBtn', multicolor: true })}
        ${toolbarIconBtn('ZA-tabular-tab', 'Tabular view', { btnId: 'pvViewTabularBtn', multicolor: true })}
        ${toolbarIconBtn('ZA-Nav-AutoAnalysis-tab', 'Auto analysis', { btnId: 'pvViewAutoBtn', multicolor: true })}
      </div>
    </div>`;
}

function currentViewMeta() {
  const stored = sessionStorage.getItem('pv-selected-view');
  if (stored && stored !== PIVOT_VIEW.title) {
    return {
      title: stored,
      description: 'Pivot table view for Super Store sales data.',
    };
  }
  return PIVOT_VIEW;
}

export function render() {
  const meta = currentViewMeta();
  return `
    <div class="pv-page">
      ${headerHtml(meta)}
      ${toolbarHtml()}
      <div class="pv-body">
        ${pivotTableHtml()}
      </div>
    </div>`;
}

function bindMenu(btn, menu) {
  if (!btn || !menu) return;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    menu.toggle(btn);
  });
}

function bindStubMenu(btn, items, menuOpts = {}) {
  if (!btn) return;
  const menu = createDropdownMenu(items, { inset: true, align: 'end', width: 240, ...menuOpts });
  bindMenu(btn, menu);
}

function headerMenuOpts(root, btnSel, width = 240) {
  return {
    inset: true,
    align: 'end',
    width,
    onOpenChange: (open) => {
      root.querySelector(btnSel)?.setAttribute('aria-expanded', String(open));
    },
  };
}

export function init() {
  const root = document.getElementById('pageShell');
  if (!root) return;

  bindStubMenu(root.querySelector('#pvSortBtn'), [
    { label: 'Sort Ascending', onClick: () => {} },
    { label: 'Sort Descending', onClick: () => {} },
    { label: 'Remove Sorting', onClick: () => {} },
  ]);

  bindStubMenu(root.querySelector('#pvShowHideBtn'), [
    { label: 'Show All Columns', onClick: () => {} },
    { label: 'Hide Column', onClick: () => {} },
    { label: 'Reorder Columns', onClick: () => {} },
  ]);

  const themesBtn = root.querySelector('#pvThemesBtn');
  const themesDialog = createThemesDialog({
    getAnchor: () => themesBtn,
  });

  themesBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (themesDialog.isOpen) themesDialog.close();
    else themesDialog.open(themesBtn);
  });

  bindViewCreateMenu(root.querySelector('#pvCreateBtn'));

  bindStubMenu(root.querySelector('#pvShareBtn'), [
    { label: 'Share this View', iconId: 'ZR-share', onClick: () => {} },
    { label: 'Make this View Public', iconId: 'ZR-publicVistor', onClick: () => {} },
    { label: 'Edit Shared Details', iconId: 'ZR-edit', onClick: () => {} },
    'divider',
    {
      label: 'Email',
      iconId: 'ZR-mail',
      arrow: true,
      submenu: [
        { label: 'Schedule Email', onClick: () => {} },
        { label: 'Send Now', onClick: () => {} },
      ],
    },
    'divider',
    {
      label: 'Slack',
      iconId: 'logo-slack',
      multicolor: true,
      arrow: true,
      submenu: [
        { label: 'Post to Slack', onClick: () => {} },
        { label: 'Manage Slack Integration', onClick: () => {} },
      ],
    },
    { label: 'Embed', iconId: 'ZR-embed', onClick: () => {} },
    { label: 'URL/Permalink', iconId: 'ZR-link', onClick: () => {} },
    'divider',
    { label: 'Slideshow', iconId: 'ZR-slideshow', onClick: () => {} },
    'divider',
    { label: 'Share to Support', iconId: 'ZR-support', onClick: () => {} },
  ], headerMenuOpts(root, '#pvShareBtn'));

  bindStubMenu(root.querySelector('#pvTitleMoreBtn'), [
    { label: 'Save As', onClick: () => {} },
    { label: 'Delete', onClick: () => {} },
    { label: 'More Info', onClick: () => {} },
  ]);

  root.querySelector('#pvViewPivotBtn')?.classList.add('is-active');
}
