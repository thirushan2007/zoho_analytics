/* ============================================================
   query-table-view.js — Query table (Activities)
   Opened from Explorer > Types > Query Tables
   ============================================================ */

import { icon } from '../js/icons.js';
import { button, buttonSplit } from '../js/components/button.js';
import { searchField } from '../js/components/input.js';
import { createDropdownMenu } from '../js/components/popup-menu.js';
import { bindViewCreateMenu } from '../js/components/view-create-menu.js';
import { QUERY_TABLE_VIEW, ACTIVITY_ROWS } from '../js/pages/query-table-view/activities-data.js';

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
    cls: 'qt-title-icon-btn',
    ariaHaspopup: menu ? 'menu' : undefined,
    ariaExpanded: menu ? false : undefined,
  });
}

function toolbarIconBtn(iconId, label, { btnId = '' } = {}) {
  return button({
    id: btnId,
    primary: false,
    label: '',
    icon: icon(iconId, { size: 16, cls: 'za-btn__icon' }),
    ariaLabel: label,
    dataTooltip: label,
    cls: 'qt-toolbar-icon-btn',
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

function thCell(label, cls = '', typeIcon = 'DT-dataTypeText') {
  return `
    <th class="qt-table__th ${cls}" scope="col">
      <span class="qt-table__th-inner">
        <span class="qt-table__th-type">${icon(typeIcon, { size: 14, cls: 'za-icon--multicolor' })}</span>
        <span class="qt-table__th-text">${esc(label)}</span>
      </span>
    </th>`;
}

function rowHtml(row, index) {
  return `
    <tr class="qt-table__tr" data-row-index="${index}">
      <td class="qt-table__td qt-table__td--index">${index + 1}</td>
      <td class="qt-table__td qt-table__td--type-icon">
        ${icon('DT-dataTypeDate', { size: 16, cls: 'za-icon--multicolor' })}
      </td>
      <td class="qt-table__td qt-table__td--activity">${esc(row.activity)}</td>
      <td class="qt-table__td qt-table__td--activity-id">${esc(row.activityId)}</td>
      <td class="qt-table__td qt-table__td--owner">${esc(row.activityOwner)}</td>
      <td class="qt-table__td qt-table__td--owner-id">${esc(row.activityOwnerId)}</td>
      <td class="qt-table__td qt-table__td--subject">${esc(row.subject)}</td>
      <td class="qt-table__td qt-table__td--date">${esc(row.createdTime)}</td>
      <td class="qt-table__td qt-table__td--date">${esc(row.modifiedTime)}</td>
      <td class="qt-table__td qt-table__td--date">${esc(row.dueDate)}</td>
      <td class="qt-table__td qt-table__td--status">${esc(row.status)}</td>
      <td class="qt-table__td qt-table__td--empty"></td>
    </tr>`;
}

function tableHtml(rows = ACTIVITY_ROWS) {
  const body = rows.length
    ? rows.map(rowHtml).join('')
    : '<tr><td class="qt-table__empty" colspan="12">No matching rows.</td></tr>';

  return `
    <div class="qt-table-wrap">
      <table class="qt-table" data-query-table>
        <thead>
          <tr class="qt-table__head-row">
            ${thCell('#', 'qt-table__th--index', 'DT-dataTypeNumber')}
            <th class="qt-table__th qt-table__th--type-icon" scope="col" aria-label="Activity type"></th>
            ${thCell('Activity', 'qt-table__th--activity')}
            ${thCell('Activity Id', 'qt-table__th--activity-id', 'DT-dataTypeNumber')}
            ${thCell('Activity Owner', 'qt-table__th--owner')}
            ${thCell('Activity Owner', 'qt-table__th--owner-id', 'DT-dataTypeNumber')}
            ${thCell('Subject', 'qt-table__th--subject')}
            ${thCell('Created Time', 'qt-table__th--date', 'DT-dataTypeDate')}
            ${thCell('Modified Time', 'qt-table__th--date', 'DT-dataTypeDate')}
            ${thCell('Due Date', 'qt-table__th--date', 'DT-dataTypeDate')}
            ${thCell('Status', 'qt-table__th--status')}
            ${thCell('#', 'qt-table__th--empty', 'DT-dataTypeNumber')}
          </tr>
        </thead>
        <tbody data-query-body>${body}</tbody>
      </table>
    </div>`;
}

function headerHtml({ title, description }) {
  return `
    <header class="qt-header">
      <div class="qt-header__left">
        <div class="qt-title-row">
          <h1 class="qt-title">${esc(title)}</h1>
          <div class="qt-title-actions">
            ${titleIconBtn('ZA-Tag', 'Pin')}
            ${titleIconBtn('ZR-fav', 'Favourite')}
            ${titleIconBtn('ZR-refresh', 'Refresh')}
            ${titleIconBtn('ZR-more', 'More', { btnId: 'qtTitleMoreBtn', menu: true })}
          </div>
        </div>
        <p class="qt-desc">${esc(description)}</p>
      </div>
      <div class="qt-header__right">
        ${button({ label: 'Edit Design', primary: true, cls: 'qt-btn-design' })}
        ${button({
          id: 'qtCreateBtn',
          primary: true,
          label: '',
          icon: icon('ZR-createNew', { size: 16, cls: 'za-btn__icon' }),
          ariaLabel: 'Create',
          ariaHaspopup: 'menu',
          ariaExpanded: false,
          cls: 'qt-btn-plus',
        })}
        ${button({
          id: 'qtShareBtn',
          label: 'Share',
          primary: false,
          ariaHaspopup: 'menu',
          ariaExpanded: false,
        })}
        ${toolbarIconBtn('ZR-export', 'Export', { btnId: 'qtExportBtn' })}
        ${toolbarIconBtn('ZR-discussion', 'Comments', { btnId: 'qtCommentsBtn' })}
      </div>
    </header>`;
}

function toolbarHtml() {
  return `
    <div class="qt-toolbar">
      <div class="qt-toolbar__left">
        ${buttonSplit({
          primary: false,
          label: 'Filter',
          icon: false,
          id: 'qtFilterSplit',
          toggleAriaLabel: 'Saved filters',
        })}
        ${toolbarBtn({ id: 'qtSortBtn', label: 'Sort', menu: true })}
        ${toolbarBtn({ id: 'qtAddBtn', label: 'Add', menu: true })}
        ${toolbarBtn({ id: 'qtMoreBtn', label: 'More', menu: true })}
      </div>
      <div class="qt-toolbar__right">
        ${searchField({
          id: 'qt-search',
          name: 'qt-search',
          placeholder: 'Search Data',
          label: 'Search Data',
          cls: 'qt-search',
        })}
      </div>
    </div>`;
}

function currentViewMeta() {
  const stored = sessionStorage.getItem('qt-selected-view');
  if (stored && stored !== QUERY_TABLE_VIEW.title) {
    return {
      title: stored,
      description: 'Query table view for CRM activity records.',
    };
  }
  return QUERY_TABLE_VIEW;
}

export function render() {
  const meta = currentViewMeta();
  return `
    <div class="qt-page">
      ${headerHtml(meta)}
      ${toolbarHtml()}
      <div class="qt-body">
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
  if (!q) return ACTIVITY_ROWS;
  return ACTIVITY_ROWS.filter((row) => {
    const hay = [
      row.activity,
      row.activityId,
      row.activityOwner,
      row.activityOwnerId,
      row.subject,
      row.createdTime,
      row.modifiedTime,
      row.dueDate,
      row.status,
    ].join(' ').toLowerCase();
    return hay.includes(q);
  });
}

function refreshTableBody(root, rows) {
  const body = root.querySelector('[data-query-body]');
  if (!body) return;
  body.innerHTML = rows.length
    ? rows.map(rowHtml).join('')
    : '<tr><td class="qt-table__empty" colspan="12">No matching rows.</td></tr>';
}

export function init() {
  const root = document.getElementById('pageShell');
  if (!root) return;

  const menuOpts = (btnSel) => headerMenuOpts(root, btnSel);

  bindStubMenu(root.querySelector('#qtSortBtn'), [
    { label: 'Sort Ascending', onClick: () => {} },
    { label: 'Sort Descending', onClick: () => {} },
    { label: 'Remove Sorting', onClick: () => {} },
  ]);

  bindStubMenu(root.querySelector('#qtAddBtn'), [
    { label: 'Add Row', onClick: () => {} },
    { label: 'Add Column', onClick: () => {} },
  ]);

  bindStubMenu(root.querySelector('#qtMoreBtn'), [
    { label: 'Format Column', onClick: () => {} },
    { label: 'Conditional Formatting', onClick: () => {} },
    { label: 'Set Drill Down Path', onClick: () => {} },
    { label: 'Change Data Type', onClick: () => {} },
    { label: 'Change to Lookup Column', onClick: () => {} },
    'divider',
    { label: 'Show/Hide/Reorder Column(s)', onClick: () => {} },
    { label: 'Freeze Column', onClick: () => {} },
    'divider',
    { label: 'Ask Zia Settings', onClick: () => {} },
    'divider',
    { label: 'Dependency Details', onClick: () => {} },
    { label: 'Model Diagram', onClick: () => {} },
    { label: 'Manage Lookups', onClick: () => {} },
    { label: 'More Info', onClick: () => {} },
    { label: 'Custom Sort Order', onClick: () => {} },
  ], { width: 260 });

  const filterSplit = root.querySelector('#qtFilterSplit');
  const filterToggle = filterSplit?.querySelector('.za-btn-split__toggle');
  bindStubMenu(filterToggle, [
    { label: 'Save as New Filter', onClick: () => {} },
    { label: 'Update Current Filter', onClick: () => {} },
  ], {
    align: 'start',
    width: 200,
    onOpenChange: (open) => filterToggle?.setAttribute('aria-expanded', String(open)),
  });

  bindViewCreateMenu(root.querySelector('#qtCreateBtn'));

  bindStubMenu(root.querySelector('#qtShareBtn'), [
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
  ], menuOpts('#qtShareBtn'));

  bindStubMenu(root.querySelector('#qtTitleMoreBtn'), [
    { label: 'Save As', onClick: () => {} },
    { label: 'Delete', onClick: () => {} },
    { label: 'More Info', onClick: () => {} },
  ]);

  const searchInput = root.querySelector('#qt-search');
  searchInput?.addEventListener('input', () => {
    refreshTableBody(root, filterRows(searchInput.value));
  });
}
