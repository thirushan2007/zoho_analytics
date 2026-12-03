/* ============================================================
   summary-view.js — Summary report (New Summary)
   Opened from Explorer > Types > Summary Views
   ============================================================ */

import { icon } from '../js/icons.js';
import { button } from '../js/components/button.js';
import { CHEVRON } from '../js/components/input.js';
import { createDropdownMenu } from '../js/components/popup-menu.js';
import { bindViewCreateMenu } from '../js/components/view-create-menu.js';
import { SUMMARY_VIEW, SUMMARY_ROWS } from '../js/pages/summary-view/new-summary-data.js';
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
    cls: 'sv-title-icon-btn',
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
    cls: 'sv-toolbar-icon-btn',
  });
}

function thCell(label, cls = '', sort = true) {
  return `
    <th class="sv-table__th ${cls}" scope="col">
      <span class="sv-table__th-inner">
        <span class="sv-table__th-text">${esc(label)}</span>
        ${sort ? `<span class="sv-table__th-sort" aria-hidden="true">${CHEVRON}</span>` : ''}
      </span>
    </th>`;
}

function rowHtml(row, index) {
  return `
    <tr class="sv-table__tr" data-row-index="${index}">
      <td class="sv-table__td sv-table__td--index">${index + 1}</td>
      <td class="sv-table__td sv-table__td--account-id">${esc(row.accountId)}</td>
      <td class="sv-table__td sv-table__td--account-name">${esc(row.accountName)}</td>
      <td class="sv-table__td sv-table__td--description">${esc(row.description)}</td>
      <td class="sv-table__td sv-table__td--account-type">${esc(row.accountType)}</td>
      <td class="sv-table__td sv-table__td--currency">${esc(row.currencyCode)}</td>
      <td class="sv-table__td sv-table__td--linked-id">${esc(row.accountsAccountId || '')}</td>
      <td class="sv-table__td sv-table__td--total">${esc(row.total)}</td>
    </tr>`;
}

function tableHtml(rows = SUMMARY_ROWS) {
  const body = rows.length
    ? rows.map(rowHtml).join('')
    : '<tr><td class="sv-table__empty" colspan="8">No matching rows.</td></tr>';

  return `
    <div class="sv-table-wrap">
      <table class="sv-table" data-summary-table>
        <thead>
          <tr class="sv-table__head-row">
            ${thCell('#', 'sv-table__th--index', false)}
            ${thCell('Account ID', 'sv-table__th--account-id')}
            ${thCell('Account Name', 'sv-table__th--account-name')}
            ${thCell('Description', 'sv-table__th--description')}
            ${thCell('Account Type', 'sv-table__th--account-type')}
            ${thCell('Currency Code', 'sv-table__th--currency')}
            ${thCell('Accounts.Account I', 'sv-table__th--linked-id')}
            ${thCell('Total Total (BCY)', 'sv-table__th--total')}
          </tr>
        </thead>
        <tbody data-summary-body>${body}</tbody>
      </table>
    </div>`;
}

function headerHtml({ title }) {
  return `
    <header class="sv-header">
      <div class="sv-header__left">
        <div class="sv-title-row">
          <h1 class="sv-title">${esc(title)}</h1>
          <div class="sv-title-actions">
            ${titleIconBtn('ZA-Tag', 'Tag')}
            ${titleIconBtn('ZR-fav', 'Favourite')}
            ${titleIconBtn('ZR-refresh', 'Refresh')}
            ${titleIconBtn('ZA-Save', 'Save')}
            ${titleIconBtn('ZR-more', 'More', { btnId: 'svTitleMoreBtn', menu: true })}
          </div>
        </div>
      </div>
      <div class="sv-header__right">
        ${button({ label: 'Edit Design', primary: true, cls: 'sv-btn-design' })}
        ${button({
          id: 'svCreateBtn',
          primary: true,
          label: '',
          icon: icon('ZR-createNew', { size: 16, cls: 'za-btn__icon' }),
          ariaLabel: 'Create',
          ariaHaspopup: 'menu',
          ariaExpanded: false,
          cls: 'sv-btn-plus',
        })}
        ${button({
          id: 'svShareBtn',
          label: 'Share',
          primary: false,
          ariaHaspopup: 'menu',
          ariaExpanded: false,
        })}
        ${toolbarIconBtn('ZR-export', 'Export', { btnId: 'svExportBtn' })}
        ${toolbarIconBtn('ZR-discussion', 'Comments', { btnId: 'svCommentsBtn' })}
        ${toolbarIconBtn('ZR-setTimer', 'Schedule', { btnId: 'svScheduleBtn' })}
        ${toolbarIconBtn('ZA-settings', 'Settings', { btnId: 'svSettingsBtn' })}
      </div>
    </header>`;
}

function toolbarHtml() {
  return `
    <div class="sv-toolbar">
      <div class="sv-toolbar__left">
        ${button({ id: 'svUnderlyingBtn', label: 'Underlying Data', primary: false, cls: 'is-active', ariaPressed: true })}
        ${button({ id: 'svThemesBtn', label: 'Themes', primary: false, ariaHaspopup: 'dialog', ariaExpanded: false })}
      </div>
    </div>`;
}

function currentViewMeta() {
  const stored = sessionStorage.getItem('sv-selected-view');
  if (stored && stored !== SUMMARY_VIEW.title) {
    return { title: stored };
  }
  return SUMMARY_VIEW;
}

export function render() {
  const meta = currentViewMeta();
  return `
    <div class="sv-page">
      ${headerHtml(meta)}
      ${toolbarHtml()}
      <div class="sv-body">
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

function setToolbarMode(root, mode) {
  const underlyingBtn = root.querySelector('#svUnderlyingBtn');
  const themesBtn = root.querySelector('#svThemesBtn');
  const onUnderlying = mode === 'underlying';
  underlyingBtn?.classList.toggle('is-active', onUnderlying);
  underlyingBtn?.setAttribute('aria-pressed', String(onUnderlying));
  themesBtn?.classList.toggle('is-active', !onUnderlying);
  themesBtn?.setAttribute('aria-pressed', String(!onUnderlying));
}

export function init() {
  const root = document.getElementById('pageShell');
  if (!root) return;

  const themesBtn = root.querySelector('#svThemesBtn');
  const themesDialog = createThemesDialog({ getAnchor: () => themesBtn });

  root.querySelector('#svUnderlyingBtn')?.addEventListener('click', () => {
    setToolbarMode(root, 'underlying');
    themesDialog.close();
  });

  themesBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    setToolbarMode(root, 'themes');
    if (themesDialog.isOpen) themesDialog.close();
    else themesDialog.open(themesBtn);
  });

  bindViewCreateMenu(root.querySelector('#svCreateBtn'));

  bindStubMenu(root.querySelector('#svShareBtn'), [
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
  ], headerMenuOpts(root, '#svShareBtn'));

  bindStubMenu(root.querySelector('#svTitleMoreBtn'), [
    { label: 'Save As', onClick: () => {} },
    { label: 'Delete', onClick: () => {} },
    { label: 'More Info', onClick: () => {} },
  ]);
}
