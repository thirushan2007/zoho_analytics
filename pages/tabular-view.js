/* ============================================================
   tabular-view.js — Tabular report (P&L For Range)
   Opened from Explorer > Types > Tabular Reports
   ============================================================ */

import { icon } from '../js/icons.js';
import { button, buttonSplit } from '../js/components/button.js';
import { searchField, CHEVRON } from '../js/components/input.js';
import { createDropdownMenu } from '../js/components/popup-menu.js';
import { bindViewCreateMenu } from '../js/components/view-create-menu.js';
import { TABULAR_VIEW, PL_ROWS } from '../js/pages/tabular-view/pl-for-range-data.js';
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
    cls: 'tv-title-icon-btn',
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
    cls: 'tv-toolbar-icon-btn',
  });
}

function toolbarBtn({ id, label, menu = false } = {}) {
  return button({
    primary: false,
    id,
    label,
    ariaHaspopup: menu ? 'menu' : undefined,
    ariaExpanded: menu ? false : undefined,
  });
}

function totalCellHtml(total, negative = false) {
  if (!total) return '<td class="tv-table__td tv-table__td--total"></td>';
  const cls = negative ? ' tv-table__td--negative' : '';
  return `<td class="tv-table__td tv-table__td--total${cls}">${esc(total)}</td>`;
}

function rowHtml(row, index) {
  const isSubtotal = row.kind === 'subtotal' || row.kind === 'total';
  const trCls = [
    'tv-table__tr',
    row.kind === 'section' ? 'tv-table__tr--section' : '',
    isSubtotal ? 'tv-table__tr--subtotal' : '',
    row.kind === 'total' ? 'tv-table__tr--net' : '',
  ].filter(Boolean).join(' ');

  if (row.kind === 'section') {
    return `
      <tr class="${trCls}" data-row-index="${index}">
        <td class="tv-table__td tv-table__td--index">${index + 1}</td>
        <td class="tv-table__td tv-table__td--type tv-table__td--section-label">${esc(row.type)}</td>
        <td class="tv-table__td tv-table__td--account"></td>
        ${totalCellHtml('')}
      </tr>`;
  }

  if (isSubtotal) {
    return `
      <tr class="${trCls}" data-row-index="${index}">
        <td class="tv-table__td tv-table__td--index">${index + 1}</td>
        <td class="tv-table__td tv-table__td--type"></td>
        <td class="tv-table__td tv-table__td--account tv-table__td--label">${esc(row.label)}</td>
        ${totalCellHtml(row.total, row.negative)}
      </tr>`;
  }

  return `
    <tr class="${trCls}" data-row-index="${index}">
      <td class="tv-table__td tv-table__td--index">${index + 1}</td>
      <td class="tv-table__td tv-table__td--type">${row.type ? esc(row.type) : ''}</td>
      <td class="tv-table__td tv-table__td--account">${esc(row.account || '')}</td>
      ${totalCellHtml(row.total, row.negative)}
    </tr>`;
}

function tableHtml(rows = PL_ROWS) {
  const body = rows.length
    ? rows.map(rowHtml).join('')
    : `<tr><td class="tv-table__empty" colspan="4">No matching rows.</td></tr>`;

  return `
    <div class="tv-table-wrap">
      <table class="tv-table" data-tabular-table>
        <thead>
          <tr class="tv-table__head-row">
            <th class="tv-table__th tv-table__th--index" scope="col">#</th>
            <th class="tv-table__th tv-table__th--type" scope="col">
              <span class="tv-table__th-inner">
                <span class="tv-table__th-type">${icon('DT-dataTypeText', { size: 14, cls: 'za-icon--multicolor' })}</span>
                <span class="tv-table__th-text">Type</span>
                <span class="tv-table__th-sort" aria-hidden="true">${CHEVRON}</span>
              </span>
            </th>
            <th class="tv-table__th tv-table__th--account" scope="col">
              <span class="tv-table__th-inner">
                <span class="tv-table__th-type">${icon('DT-dataTypeText', { size: 14, cls: 'za-icon--multicolor' })}</span>
                <span class="tv-table__th-text">Account</span>
              </span>
            </th>
            <th class="tv-table__th tv-table__th--total" scope="col">
              <span class="tv-table__th-inner">
                <span class="tv-table__th-type">${icon('DT-dataTypeNumber', { size: 14, cls: 'za-icon--multicolor' })}</span>
                <span class="tv-table__th-text">Total</span>
              </span>
            </th>
          </tr>
        </thead>
        <tbody data-tabular-body>${body}</tbody>
      </table>
    </div>`;
}

function headerHtml({ title, description }) {
  return `
    <header class="tv-header">
      <div class="tv-header__left">
        <div class="tv-title-row">
          <h1 class="tv-title">${esc(title)}</h1>
          <div class="tv-title-actions">
            ${titleIconBtn('ZA-Tag', 'Tag')}
            ${titleIconBtn('ZR-fav', 'Favourite')}
            ${titleIconBtn('ZR-refresh', 'Refresh')}
            ${titleIconBtn('ZA-Save', 'Save')}
            ${titleIconBtn('ZR-more', 'More', { btnId: 'tvTitleMoreBtn', menu: true })}
          </div>
        </div>
        <p class="tv-desc">${esc(description)}</p>
      </div>
      <div class="tv-header__right">
        ${button({ label: 'Edit Design', primary: true, cls: 'tv-btn-design' })}
        ${button({
          id: 'tvCreateBtn',
          primary: true,
          label: '',
          icon: icon('ZR-createNew', { size: 16, cls: 'za-btn__icon' }),
          ariaLabel: 'Create',
          ariaHaspopup: 'menu',
          ariaExpanded: false,
          cls: 'tv-btn-plus',
        })}
        ${button({
          id: 'tvShareBtn',
          label: 'Share',
          primary: false,
          ariaHaspopup: 'menu',
          ariaExpanded: false,
        })}
        ${toolbarIconBtn('ZR-export', 'Export', { btnId: 'tvExportBtn' })}
        ${toolbarIconBtn('ZR-discussion', 'Comments', { btnId: 'tvCommentsBtn' })}
        ${toolbarIconBtn('ZA-settings', 'Settings', { btnId: 'tvSettingsBtn' })}
      </div>
    </header>`;
}

function toolbarHtml() {
  return `
    <div class="tv-toolbar">
      <div class="tv-toolbar__left">
        ${buttonSplit({
          primary: false,
          label: 'Filter',
          icon: false,
          id: 'tvFilterSplit',
          toggleAriaLabel: 'Saved filters',
        })}
        ${toolbarBtn({ id: 'tvSortBtn', label: 'Sort', menu: true })}
        ${toolbarBtn({ id: 'tvAddBtn', label: 'Add', menu: true })}
        ${toolbarBtn({ id: 'tvFormatBtn', label: 'Format', menu: true })}
        ${toolbarBtn({ id: 'tvMoreBtn', label: 'More', menu: true })}
        ${button({ id: 'tvThemesBtn', label: 'Themes', primary: false, ariaHaspopup: 'dialog', ariaExpanded: false })}
      </div>
      <div class="tv-toolbar__right">
        ${searchField({
          id: 'tv-search',
          name: 'tv-search',
          placeholder: 'Search Data',
          label: 'Search Data',
          cls: 'tv-search',
        })}
      </div>
    </div>`;
}

function currentViewMeta() {
  const stored = sessionStorage.getItem('tv-selected-view');
  if (stored && stored !== TABULAR_VIEW.title) {
    return {
      title: stored,
      description: 'Tabular report view for Super Store financial data.',
    };
  }
  return TABULAR_VIEW;
}

export function render() {
  const meta = currentViewMeta();
  return `
    <div class="tv-page">
      ${headerHtml(meta)}
      ${toolbarHtml()}
      <div class="tv-body">
        ${tableHtml()}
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
  const menu = createDropdownMenu(items, { inset: true, align: 'start', width: 240, ...menuOpts });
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

function filterRows(query) {
  const q = query.trim().toLowerCase();
  if (!q) return PL_ROWS;
  return PL_ROWS.filter((row) => {
    const hay = [row.type, row.account, row.label, row.total].filter(Boolean).join(' ').toLowerCase();
    return hay.includes(q);
  });
}

function refreshTableBody(root, rows) {
  const body = root.querySelector('[data-tabular-body]');
  if (!body) return;
  body.innerHTML = rows.length
    ? rows.map(rowHtml).join('')
    : '<tr><td class="tv-table__empty" colspan="4">No matching rows.</td></tr>';
}

export function init() {
  const root = document.getElementById('pageShell');
  if (!root) return;

  const menuOpts = (btnSel) => headerMenuOpts(root, btnSel);

  bindStubMenu(root.querySelector('#tvSortBtn'), [
    { label: 'Sort Ascending', onClick: () => {} },
    { label: 'Sort Descending', onClick: () => {} },
    { label: 'Remove Sorting', onClick: () => {} },
  ]);

  bindStubMenu(root.querySelector('#tvAddBtn'), [
    { label: 'Add Row', onClick: () => {} },
    { label: 'Add Column', onClick: () => {} },
  ]);

  bindStubMenu(root.querySelector('#tvFormatBtn'), [
    { label: 'Format Column', onClick: () => {} },
    { label: 'Conditional Formatting', onClick: () => {} },
  ]);

  bindStubMenu(root.querySelector('#tvMoreBtn'), [
    { label: 'Export', onClick: () => {} },
    { label: 'More Info', onClick: () => {} },
    { label: 'Dependency Details', onClick: () => {} },
  ]);

  const filterSplit = root.querySelector('#tvFilterSplit');
  const filterToggle = filterSplit?.querySelector('.za-btn-split__toggle');
  bindStubMenu(filterToggle, [
    { label: 'Save as New Filter', onClick: () => {} },
    { label: 'Update Current Filter', onClick: () => {} },
  ], {
    align: 'start',
    width: 200,
    onOpenChange: (open) => filterToggle?.setAttribute('aria-expanded', String(open)),
  });

  const themesBtn = root.querySelector('#tvThemesBtn');
  const themesDialog = createThemesDialog({ getAnchor: () => themesBtn });
  themesBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (themesDialog.isOpen) themesDialog.close();
    else themesDialog.open(themesBtn);
  });

  bindViewCreateMenu(root.querySelector('#tvCreateBtn'));

  bindStubMenu(root.querySelector('#tvShareBtn'), [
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
  ], menuOpts('#tvShareBtn'));

  bindStubMenu(root.querySelector('#tvTitleMoreBtn'), [
    { label: 'Save As', onClick: () => {} },
    { label: 'Delete', onClick: () => {} },
    { label: 'More Info', onClick: () => {} },
  ]);

  const searchInput = root.querySelector('#tv-search');
  searchInput?.addEventListener('input', () => {
    refreshTableBody(root, filterRows(searchInput.value));
  });
}
