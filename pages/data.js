/* ============================================================
   data.js — Data module shell
   Sub-tabs (secondary sidebar): Tables (/data — the Data slide-out
   panel is its view, see js/components/data-panel.js), the table
   datasheet grid (/data/table/<id> — source tables and ontology
   modules; rows load from the generated CSVs in data/rows/), and
   the Ontology module (/data/ontology · /data/model-editor ·
   /data/semantic-layer), which is delegated to pages/ontology.js.
   Reference: Zoho Analytics tabular / data listing screen
   ============================================================ */

import { icon } from '../js/icons.js';
import { searchField, textField, selectField, CHEVRON } from '../js/components/input.js';
import { checkbox } from '../js/components/checkbox.js';
import { button, buttonSplit } from '../js/components/button.js';
import { createDropdownMenu } from '../js/components/popup-menu.js';
import { openTab, renameTabForRoute } from '../js/components/topbar-tabs.js';
import { bindViewCreateMenu } from '../js/components/view-create-menu.js';
import { createConditionalFormattingDialog } from '../js/pages/data/conditional-formatting-dialog.js';
import {
  DATA_MODEL_DIAGRAM_PATH,
  initModelDiagram,
  renderModelDiagram,
} from '../js/pages/data/model-diagram.js';
import { loadSourceTables } from '../js/pages/ontology/source-tables.js';
import { loadOntologyModels } from '../js/pages/ontology/ontology-models.js';
import { openFieldMappingPanel } from '../js/pages/ontology/field-mapping.js';
import {
  resolveTableContext,
  loadTableRows,
  rememberTableLabel,
  storedTableLabel,
  formatTableValue,
} from '../js/pages/data/table-data.js';
import * as ontologyPage from './ontology.js';
import * as dataSourcesPage from './data-sources.js';
import { stub } from './stub.js';

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const EMPTY_COLS = 8;
const COL_MIN_WIDTH = 64;
/* Bare /data/table (no id) falls back to the last opened table,
   else Vendors — the same table the Data panel highlights first. */
const DEFAULT_TABLE_ID = 'crm_vendors';

const TYPE_ICON = {
  Text: 'DT-dataTypeText',
  Number: 'DT-dataTypeNumber',
  Currency: 'DT-dataTypeCurrency',
  Date: 'DT-dataTypeDate',
  DateTime: 'DT-dataTypeDate',
  Boolean: 'DT-dataTypeDecisioBox',
};

const TYPE_KIND = {
  Text: 'text',
  Number: 'number',
  Currency: 'number',
  Date: 'date',
  DateTime: 'date',
  Boolean: 'text',
};

const KIND_WIDTH = { number: 120, text: 170, date: 140 };

const FILTER_OPS = {
  number: ['Is', 'Is Not', 'Greater Than', 'Less Than', 'Between'],
  text: ['Contains', 'Does Not Contain', 'Is', 'Is Not', 'Starts With', 'Ends With'],
  date: ['Is', 'Is Not', 'Before', 'After', 'Between'],
};

const DEFAULT_OP = { number: 'Is', text: 'Contains', date: 'Is' };

/* Live grid state — rebuilt for every /data/table/<id> load. */
let CTX = null;       /* resolveTableContext() result            */
let COLUMNS = [];     /* [{ id, label, type, kind, filterOp, … }] */
let COL_META = [];    /* check + index + data cols + empties      */
let ROWS = [];        /* string[][] aligned with COLUMNS          */

function buildColumns(ctx) {
  COLUMNS = ctx.columns.map((c) => {
    const kind = TYPE_KIND[c.type] || 'text';
    return {
      id: c.name,
      label: c.name,
      type: TYPE_ICON[c.type] || 'DT-dataTypeText',
      dataType: c.type,
      kind,
      filterOp: DEFAULT_OP[kind],
      width: KIND_WIDTH[kind],
      dateTime: c.type === 'DateTime',
    };
  });
  COL_META = [
    { id: 'check', width: 40, fixed: true },
    { id: 'index', width: 44, fixed: true },
    ...COLUMNS.map((col) => ({ id: col.id, width: col.width })),
    ...Array.from({ length: EMPTY_COLS }, (_, i) => ({ id: `empty-${i}`, width: 120 })),
  ];
}

function iconBtn(id, title, size = 16, { btnId = '', menu = false } = {}) {
  const idAttr = btnId ? ` id="${esc(btnId)}"` : '';
  const menuAttrs = menu
    ? ' aria-haspopup="menu" aria-expanded="false"'
    : '';
  return `
    <button type="button" class="dl-icon-btn"${idAttr}${menuAttrs}
            title="${esc(title)}" aria-label="${esc(title)}" data-tooltip="${esc(title)}">
      ${icon(id, { size })}
    </button>`;
}

function toolbarBtn({
  id,
  label,
  iconId,
  caret = false,
  menu = false,
  expanded = false,
} = {}) {
  return button({
    primary: false,
    id,
    label,
    icon: iconId ? icon(iconId, { size: 16, cls: 'za-btn__icon' }) : false,
    caret,
    ariaHaspopup: menu ? 'menu' : undefined,
    ariaExpanded: menu || expanded ? false : undefined,
  });
}

function datetimeCell([date, time]) {
  return `
    <td class="dl-td dl-td--datetime">
      <span class="dl-datetime">
        <span>${esc(date)}</span>
        <span>${esc(time)}</span>
      </span>
    </td>`;
}

function emptyCells(n) {
  return Array.from({ length: n }, () => '<td class="dl-td dl-td--empty"></td>').join('');
}

function emptyHeaders(n, { resize = false, startIndex = 0 } = {}) {
  return Array.from({ length: n }, (_, i) => {
    const colIndex = startIndex + i;
    const handle = resize
      ? `<button type="button" class="dl-th__resize" data-col-index="${colIndex}"
                 aria-label="Resize column" tabindex="-1"></button>`
      : '';
    return `<th class="dl-th dl-th--empty" scope="col"${resize ? ` data-col-index="${colIndex}"` : ''}>${handle}</th>`;
  }).join('');
}

function thLabel(label, typeIcon, { sorted = false, colIndex } = {}) {
  const resize = colIndex != null
    ? `<button type="button" class="dl-th__resize" data-col-index="${colIndex}"
               aria-label="Resize ${esc(label)} column" tabindex="-1"></button>`
    : '';
  return `
    <th class="dl-th" scope="col"${colIndex != null ? ` data-col-index="${colIndex}"` : ''}>
      <span class="dl-th__inner">
        ${typeIcon ? `<span class="dl-th__type">${icon(typeIcon, { size: 14, cls: 'za-icon--multicolor' })}</span>` : ''}
        <span class="dl-th__text">${esc(label)}</span>
        ${sorted ? `<span class="dl-th__sort" aria-hidden="true">${CHEVRON}</span>` : ''}
      </span>
      ${resize}
    </th>`;
}

function colgroupHtml() {
  return `
    <colgroup>
      ${COL_META.map((col) => `
        <col class="dl-col${col.fixed ? ` dl-col--${col.id}` : ''}"
             data-col="${esc(col.id)}"
             style="width: ${col.width}px; min-width: ${col.width}px" />`).join('')}
    </colgroup>`;
}

function filterCell(col) {
  return `
    <th class="dl-th dl-th--filter" scope="col">
      <div class="dl-filter-cell">
        ${selectField({
          name: `filter-op-${col.id}`,
          label: `${col.label} operator`,
          value: col.filterOp,
          cls: 'dl-filter-op',
        })}
        ${textField({
          name: `filter-val-${col.id}`,
          label: `${col.label} value`,
          placeholder: '',
          cls: 'dl-filter-value',
        })}
      </div>
    </th>`;
}

function filterRowHtml() {
  return `
    <tr class="dl-filter-row" hidden>
      <th class="dl-th dl-th--check dl-th--filter" scope="col"></th>
      <th class="dl-th dl-th--index dl-th--filter" scope="col"></th>
      ${COLUMNS.map(filterCell).join('')}
      ${emptyHeaders(EMPTY_COLS)}
    </tr>`;
}

function filterActionsHtml(colSpan) {
  return `
    <tr class="dl-filter-actions-row" id="dlFilterActions" hidden>
      <th class="dl-th dl-th--filter-actions" colspan="${colSpan}" scope="colgroup">
        <div class="dl-filter-actions">
          <div class="dl-filter-actions__left">
            ${button({ id: 'dlFilterApply', label: 'Apply', primary: true })}
            ${button({ id: 'dlFilterClose', label: 'Close', primary: false })}
            ${button({ id: 'dlFilterClear', label: 'Clear', primary: false })}
            ${buttonSplit({
              primary: false,
              label: 'Save',
              icon: false,
              id: 'dlFilterSaveSplit',
              toggleAriaLabel: 'Save filter options',
            })}
            ${button({ id: 'dlFilterDeleteRows', label: 'Delete Rows', primary: false, disabled: true })}
          </div>
          <p class="dl-filter-note">
            Note: Lists all values that equals the given number
            (E.g., <span class="dl-filter-note__eg">12</span> matches
            <span class="dl-filter-note__eg">12</span> but not
            <span class="dl-filter-note__eg">121</span>)
          </p>
        </div>
      </th>
    </tr>`;
}

function cellHtml(col, value) {
  /* DateTime values ("2026-05-24 09:04:58") render as date + time
     stacked spans, matching the product's datetime cell. */
  if (col.dateTime && value) {
    const [date, time] = value.split(' ');
    return datetimeCell([date, time || '']);
  }
  return `<td class="dl-td">${esc(formatTableValue(col.dataType, value))}</td>`;
}

function rowHtml(row, index) {
  return `
    <tr class="dl-tr">
      <td class="dl-td dl-td--check">${checkbox({ cls: 'dl-check', name: `row-${index}` })}</td>
      <td class="dl-td dl-td--index">${index + 1}</td>
      ${COLUMNS.map((col, i) => cellHtml(col, row[i])).join('')}
      ${emptyCells(EMPTY_COLS)}
    </tr>`;
}

function headerBar(title, description) {
  return `
    <header class="dl-header">
      <div class="dl-header__left">
        <div class="dl-title-row">
          <h1 class="dl-title">${esc(title)}</h1>
          <div class="dl-title-actions">
            ${iconBtn('ZR-edit', 'Rename')}
            ${iconBtn('ZR-star', 'Favourite')}
            ${iconBtn('ZR-defaultFolder', 'Move to folder')}
            ${iconBtn('ZR-info', 'Info')}
            ${iconBtn('ZR-more', 'More', 16, { btnId: 'dlTitleMoreBtn', menu: true })}
          </div>
        </div>
        <p class="dl-desc">${esc(description)}</p>
      </div>
      <div class="dl-header__right">
        ${/* Map model is a raw-table action only. The shell renders
             before the table context resolves, so .dl-btn-map stays
             hidden until loadGrid() adds .dl-page--source. */''}

        ${button({
          label: 'Map model',
          primary: false,
          icon: icon('ZR-modelDiagram', { size: 16, cls: 'za-btn__icon' }),
          id: 'dlMapModelBtn',
          cls: 'dl-btn-map',
        })}


        ${button({ label: 'Edit Design', primary: true, cls: 'dl-btn-design', id: 'dlEditDesignBtn' })}
        ${button({
          id: 'dlCreateBtn',
          primary: true,
          label: '',
          icon: icon('ZR-createNew', { size: 16, cls: 'za-btn__icon' }),
          ariaLabel: 'Create',
          ariaHaspopup: 'menu',
          ariaExpanded: false,
          cls: 'dl-btn-plus',
        })}
        ${button({
          id: 'dlShareBtn',
          label: 'Share',
          primary: false,
          ariaHaspopup: 'menu',
          ariaExpanded: false,
        })}
        ${button({
          id: 'dlExportBtn',
          primary: false,
          label: '',
          icon: icon('ZR-export', { size: 16, cls: 'za-btn__icon' }),
          ariaLabel: 'Export',
          ariaHaspopup: 'menu',
          ariaExpanded: false,
          dataTooltip: 'Export',
          cls: 'dl-btn-icon',
        })}
        ${button({
          id: 'dlCommentsBtn',
          primary: false,
          label: '',
          icon: icon('ZR-discussion', { size: 16, cls: 'za-btn__icon' }),
          ariaLabel: 'Comment',
          dataTooltip: 'Comment',
          cls: 'dl-btn-icon',
        })}
      </div>
    </header>`;
}

function toolbar() {
  return `
    <div class="dl-toolbar">
      <div class="dl-toolbar__left">
        ${toolbarBtn({ id: 'dlImportBtn', label: 'Import Data', iconId: 'ZR-import', menu: true })}
        ${buttonSplit({
          primary: false,
          label: 'Filter',
          icon: false,
          id: 'dlFilterSplit',
          toggleAriaLabel: 'Saved filters',
        })}
        ${toolbarBtn({ id: 'dlSortBtn', label: 'Sort', menu: true })}
        ${toolbarBtn({ id: 'dlAddBtn', label: 'Add', menu: true })}
        ${toolbarBtn({ id: 'dlDeleteBtn', label: 'Delete', menu: true })}
        ${toolbarBtn({ id: 'dlMoreBtn', label: 'More', menu: true })}
      </div>
      <div class="dl-toolbar__right">
        ${searchField({
          name: 'dl-search',
          placeholder: 'Search Data',
          label: 'Search Data',
          cls: 'dl-search',
        })}
      </div>
    </div>`;
}

function grid(rows) {
  const colSpan = 2 + COLUMNS.length + EMPTY_COLS;
  const dataStart = 2;
  return `
    <div class="dl-grid-wrap">
      <table class="dl-grid">
        ${colgroupHtml()}
        <thead>
          <tr>
            <th class="dl-th dl-th--check" scope="col">
              ${checkbox({ cls: 'dl-check', name: 'select-all' })}
            </th>
            <th class="dl-th dl-th--index" scope="col">#</th>
            ${COLUMNS.map((col, i) => thLabel(col.label, col.type, {
              sorted: i === 0,
              colIndex: dataStart + i,
            })).join('')}
            ${emptyHeaders(EMPTY_COLS, { resize: true, startIndex: dataStart + COLUMNS.length })}
          </tr>
          ${filterRowHtml()}
          ${filterActionsHtml(colSpan)}
        </thead>
        <tbody>
          ${rows.map(rowHtml).join('')}
        </tbody>
      </table>
    </div>`;
}

/* Loading / error / not-found placeholder with the same wrap as
   the grid so the shell layout doesn't jump. */
function gridMessage(text) {
  return `
    <div class="dl-grid-wrap">
      <table class="dl-grid">
        <tbody>
          <tr><td class="dl-td dl-td--empty-msg">${esc(text)}</td></tr>
        </tbody>
      </table>
    </div>`;
}

function bindMenu(btn, menu) {
  if (!btn || !menu) return;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    menu.toggle(btn);
  });
}

function initColumnResize(root) {
  const table = root.querySelector('.dl-grid');
  if (!table) return;
  const cols = [...table.querySelectorAll('colgroup col')];

  table.querySelectorAll('.dl-th__resize').forEach((handle) => {
    handle.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const colIndex = Number(handle.dataset.colIndex);
      const col = cols[colIndex];
      if (!col || COL_META[colIndex]?.fixed) return;

      const startX = e.clientX;
      const startW = col.getBoundingClientRect().width
        || Number.parseFloat(col.style.width)
        || COL_META[colIndex]?.width
        || COL_MIN_WIDTH;

      handle.classList.add('is-active');
      root.classList.add('dl-page--col-resizing');
      handle.setPointerCapture(e.pointerId);

      const onMove = (ev) => {
        const next = Math.max(COL_MIN_WIDTH, Math.round(startW + (ev.clientX - startX)));
        col.style.width = `${next}px`;
        col.style.minWidth = `${next}px`;
      };

      const onUp = () => {
        handle.classList.remove('is-active');
        root.classList.remove('dl-page--col-resizing');
        handle.removeEventListener('pointermove', onMove);
        handle.removeEventListener('pointerup', onUp);
        handle.removeEventListener('pointercancel', onUp);
        try { handle.releasePointerCapture(e.pointerId); } catch { /* already released */ }
      };

      handle.addEventListener('pointermove', onMove);
      handle.addEventListener('pointerup', onUp);
      handle.addEventListener('pointercancel', onUp);
    });
  });
}

/* Shell renders synchronously with a loading placeholder; init()
   resolves the table id, fetches the CSV, and injects the grid. */
function renderGrid() {
  const title = storedTableLabel(requestedTableId())
    || sessionStorage.getItem('dl-selected-table')
    || 'Vendors';
  return `
    <div class="dl-page">
      ${headerBar(title, '')}
      ${toolbar()}
      ${gridMessage('Loading table data…')}
    </div>`;
}

function initGrid() {
  const root = document.querySelector('.dl-page');
  if (!root) return;

  /* Menus + header actions don't need the rows — bind on the shell. */
  bindGridMenus(root);
  loadGrid(root);
}

/* Resolve /data/table/<id>, fetch its CSV, inject the grid. */
async function loadGrid(root) {
  const pathAtStart = currentPath();
  const requestedId = requestedTableId();
  await Promise.all([loadSourceTables(), loadOntologyModels()]);

  /* Navigated away while the registries loaded. */
  const wrap = root.querySelector('.dl-grid-wrap');
  if (!root.isConnected || !wrap || currentPath() !== pathAtStart) return;

  const ctx = resolveTableContext(requestedId);
  if (!ctx) {
    wrap.outerHTML = gridMessage(`No table or module found for “${requestedId}”.`);
    return;
  }

  CTX = ctx;
  buildColumns(ctx);
  /* Map model applies to raw source tables only — an ontology module
     is already a mapped model. */
  root.classList.toggle('dl-page--source', ctx.kind === 'source');
  rememberTableLabel(ctx.id, ctx.label);

  sessionStorage.setItem('dl-selected-table', ctx.label);
  sessionStorage.setItem('dl-selected-table-id', ctx.id);
  /* The tab was created with a prettified id — correct its label. */
  renameTabForRoute(currentPath(), ctx.label);

  const titleEl = root.querySelector('.dl-title');
  if (titleEl) titleEl.textContent = ctx.label;
  const descEl = root.querySelector('.dl-desc');
  if (descEl) descEl.textContent = ctx.description || '';

  const { rows, error } = await loadTableRows(ctx);
  if (!root.isConnected || currentPath() !== pathAtStart) return;

  if (error) {
    wrap.outerHTML = gridMessage(`Couldn't load data for ${ctx.label}.`);
    return;
  }

  ROWS = rows;
  wrap.outerHTML = grid(ROWS);
  bindGridChrome(root);
}

/* Toolbar + header menus (import / sort / add / delete / more /
   create / share / export / title) — table-independent. */
function bindGridMenus(root) {
  const menuOpts = (btnSel, width) => ({
    inset: true,
    align: 'start',
    width,
    onOpenChange: (open) => {
      root.querySelector(btnSel)?.setAttribute('aria-expanded', String(open));
    },
  });

  const importMenu = createDropdownMenu(
    [
      { label: 'Import Data into this Table', onClick: () => {} },
      {
        label: 'Import Data into a New Table',
        onClick: () => { location.hash = '#/import'; },
      },
    ],
    menuOpts('#dlImportBtn', 240),
  );

  const sortMenu = createDropdownMenu(
    [
      { label: 'Sort Ascending', onClick: () => {} },
      { label: 'Sort Descending', onClick: () => {} },
      { label: 'Remove Sorting', onClick: () => {} },
    ],
    menuOpts('#dlSortBtn', 180),
  );

  const addMenu = createDropdownMenu(
    [
      { label: 'Add Row', onClick: () => {} },
      { label: 'Add Column', onClick: () => {} },
      { label: 'Add Lookup Column', onClick: () => {} },
      'divider',
      { heading: 'Add Formula:' },
      { label: 'Formula Column', onClick: () => {} },
      { label: 'Aggregate Formula', onClick: () => {} },
      { label: 'Bucket Column', onClick: () => {} },
      'divider',
      { label: 'Edit Formulas', onClick: () => {} },
      { label: 'Edit Buckets', onClick: () => {} },
    ],
    menuOpts('#dlAddBtn', 200),
  );

  const deleteMenu = createDropdownMenu(
    [
      { label: 'Delete Row(s)', onClick: () => {} },
      { label: 'Delete Column(s)', onClick: () => {} },
      { label: 'Delete All', onClick: () => {} },
    ],
    menuOpts('#dlDeleteBtn', 180),
  );

  /* Resolved lazily — the column name comes from the loaded table. */
  let cfDialog = null;
  const conditionalFormattingDialog = () => {
    if (!cfDialog) {
      cfDialog = createConditionalFormattingDialog({
        columnName: COLUMNS[1]?.label || COLUMNS[0]?.label || '',
      });
    }
    return cfDialog;
  };

  const moreMenu = createDropdownMenu(
    [
      { label: 'Format Column', onClick: () => {} },
      {
        label: 'Conditional Formatting',
        onClick: () => conditionalFormattingDialog().open(),
      },
      { label: 'Rename Column', onClick: () => {} },
      { label: 'Change Data Type', onClick: () => {} },
      { label: 'Change to Lookup Column', onClick: () => {} },
      'divider',
      { label: 'Find and Replace', onClick: () => {} },
      { label: 'Split Column', onClick: () => {} },
      { label: 'Show/Hide/Reorder Column(s)', onClick: () => {} },
      { label: 'Freeze Column', onClick: () => {} },
      'divider',
      { label: 'Dependency Details', onClick: () => {} },
      { label: 'Model Diagram', onClick: () => {} },
      { label: 'Manage Lookups', onClick: () => {} },
      { label: 'More Info', onClick: () => {} },
      'divider',
      { label: 'View Data Quality', onClick: () => {} },
      { label: 'Prepare Data', onClick: () => {} },
      'divider',
      { label: 'Ask Zia Settings', onClick: () => {} },
      { label: 'Archive Data', onClick: () => {} },
    ],
    menuOpts('#dlMoreBtn', 260),
  );

  bindMenu(root.querySelector('#dlImportBtn'), importMenu);
  bindMenu(root.querySelector('#dlSortBtn'), sortMenu);
  bindMenu(root.querySelector('#dlAddBtn'), addMenu);
  bindMenu(root.querySelector('#dlDeleteBtn'), deleteMenu);
  bindMenu(root.querySelector('#dlMoreBtn'), moreMenu);

  /* Edit Design → the model definer (same screen as Ontology → Add
     model), opened for the table in view. The definer reads the
     columns / relationships from the JSON endpoints by this id. */
  root.querySelector('#dlEditDesignBtn')?.addEventListener('click', () => {
    const label = CTX?.label || sessionStorage.getItem('dl-selected-table') || '';
    const id = CTX?.id || sessionStorage.getItem('dl-selected-table-id') || '';
    sessionStorage.setItem('ont-selected-model', label);
    sessionStorage.setItem('ont-selected-model-id', id);
    /* Save / Cancel return to this table view. */
    sessionStorage.setItem('ont-me-return', location.hash.replace('#', ''));
    openTab({ route: '/data/model-editor', navigate: true });
  });


  /* Map model → field mapping in a side panel (activation-style),
     with this table as the source. A source table maps itself; an
     ontology module maps its primary source table. */
  root.querySelector('#dlMapModelBtn')?.addEventListener('click', () => {
    const tableId = CTX?.kind === 'source'
      ? CTX.id
      : CTX?.node?.table || CTX?.node?.tables?.[0] || 'crm_accounts';
    openFieldMappingPanel({ tableId });
  });

  /* ── Header: Create / Share / Export / More ─────────────── */
  const headerMenuOpts = (btnSel, width = 240) => ({
    inset: true,
    align: 'end',
    width,
    onOpenChange: (open) => {
      root.querySelector(btnSel)?.setAttribute('aria-expanded', String(open));
    },
  });

  const shareMenu = createDropdownMenu(
    [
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
    ],
    headerMenuOpts('#dlShareBtn', 240),
  );

  const exportMenu = createDropdownMenu(
    [
      { heading: 'Export this View' },
      { label: 'As CSV', onClick: () => {} },
      { label: 'As Excel', onClick: () => {} },
      { label: 'As PDF', onClick: () => {} },
      { label: 'As HTML', onClick: () => {} },
      { label: 'As Zoho Sheet', onClick: () => {} },
      { label: 'As Template', onClick: () => {} },
      { label: 'To other Workspaces', onClick: () => {} },
      'divider',
      { heading: 'Export Multiple Views' },
      { label: 'As Excel (ZIP)', onClick: () => {} },
      { label: 'As PDF', onClick: () => {} },
      { label: 'As PPT', onClick: () => {} },
      { label: 'As Image (ZIP)', onClick: () => {} },
      { label: 'As CSV (ZIP)', onClick: () => {} },
      { label: 'As HTML (ZIP)', onClick: () => {} },
      { label: 'As Template', onClick: () => {} },
      { label: 'To other Workspaces', onClick: () => {} },
      'divider',
      { label: 'Zoho Sheet View', iconId: 'ZA-ExternalLink', onClick: () => {} },
    ],
    headerMenuOpts('#dlExportBtn', 220),
  );

  bindViewCreateMenu(root.querySelector('#dlCreateBtn'));
  bindMenu(root.querySelector('#dlShareBtn'), shareMenu);
  bindMenu(root.querySelector('#dlExportBtn'), exportMenu);

  const titleMoreMenu = createDropdownMenu(
    [
      { label: 'Save As', iconId: 'ZR-copy', onClick: () => {} },
      { label: 'Delete', iconId: 'ZR-trash', onClick: () => {} },
      'divider',
      { label: 'Dependency Details', iconId: 'ZA-dependencyDetails', onClick: () => {} },
      { label: 'Model Diagram', iconId: 'ZR-modelDiagram', onClick: () => {} },
      { label: 'More Info', iconId: 'ZR-info', onClick: () => {} },
    ],
    {
      ...headerMenuOpts('#dlTitleMoreBtn', 220),
      align: 'start',
    },
  );
  bindMenu(root.querySelector('#dlTitleMoreBtn'), titleMoreMenu);
}

/* Grid chrome that needs the rendered table (resize, filter row,
   search) — bound after the CSV loads and the grid is injected. */
function bindGridChrome(root) {
  initColumnResize(root);

  const search = root.querySelector('.dl-search input');
  const body = root.querySelector('.dl-grid tbody');
  const filterSplit = root.querySelector('#dlFilterSplit');
  const filterBtn = filterSplit?.querySelector('.za-btn-split__main');
  const filterToggle = filterSplit?.querySelector('.za-btn-split__toggle');
  const filterRow = root.querySelector('.dl-filter-row');
  const filterActions = root.querySelector('#dlFilterActions');
  let filterOpen = false;
  filterBtn?.setAttribute('aria-pressed', 'false');

  const setFilterOpen = (open) => {
    filterOpen = open;
    filterBtn?.setAttribute('aria-pressed', String(open));
    if (filterRow) filterRow.hidden = !open;
    if (filterActions) filterActions.hidden = !open;
    root.classList.toggle('dl-page--filter-open', open);
  };

  const applySavedFilter = (name) => {
    setFilterOpen(true);
    const firstText = COLUMNS.find((c) => c.kind === 'text') || COLUMNS[0];
    const input = firstText
      && root.querySelector(`.dl-filter-value input[name="filter-val-${firstText.id}"]`);
    if (input && name) input.value = name;
  };

  /* Save split lives in the filter-actions row (part of the grid),
     so it binds here rather than with the shell menus. */
  const saveSplit = root.querySelector('#dlFilterSaveSplit');
  const saveToggle = saveSplit?.querySelector('.za-btn-split__toggle');
  const saveMenu = createDropdownMenu(
    [
      { label: 'Save as New Filter', onClick: () => {} },
      { label: 'Update Current Filter', onClick: () => {} },
    ],
    {
      inset: true,
      align: 'start',
      width: 200,
      onOpenChange: (open) => {
        saveToggle?.setAttribute('aria-expanded', String(open));
      },
    },
  );
  bindMenu(saveToggle, saveMenu);

  root.querySelectorAll('.dl-filter-op').forEach((field, i) => {
    const col = COLUMNS[i];
    if (!col) return;
    const ops = FILTER_OPS[col.kind] || FILTER_OPS.text;
    const input = field.querySelector('input');
    const menu = createDropdownMenu(
      ops.map((label) => ({
        label,
        selected: label === col.filterOp,
        onClick: () => {
          if (input) input.value = label;
        },
      })),
      { inset: true, align: 'start', width: 160 },
    );
    field.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.toggle(field);
    });
  });

  filterBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    setFilterOpen(!filterOpen);
  });

  const savedFilterActions = (name) => [
    {
      action: 'edit',
      ariaLabel: `Edit ${name}`,
      iconId: 'ZR-edit',
      onClick: () => applySavedFilter(name),
    },
    {
      action: 'delete',
      ariaLabel: `Delete ${name}`,
      iconId: 'ZR-close',
      onClick: () => {},
    },
  ];

  const filterListMenu = createDropdownMenu(
    [
      {
        label: 'Create New Filter',
        onClick: () => setFilterOpen(true),
      },
      'divider',
      {
        label: 'Rental Income',
        onClick: () => applySavedFilter('Rental Income'),
        actions: savedFilterActions('Rental Income'),
      },
      {
        label: 'Tina Thomas',
        onClick: () => applySavedFilter('Tina Thomas'),
        actions: savedFilterActions('Tina Thomas'),
      },
    ],
    {
      inset: true,
      align: 'start',
      width: 240,
      onOpenChange: (open) => {
        filterToggle?.setAttribute('aria-expanded', String(open));
      },
    },
  );

  filterToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    filterListMenu.toggle(filterToggle);
  });

  root.querySelector('#dlFilterClose')?.addEventListener('click', () => setFilterOpen(false));
  root.querySelector('#dlFilterClear')?.addEventListener('click', () => {
    root.querySelectorAll('.dl-filter-value input').forEach((input) => {
      input.value = '';
    });
  });
  root.querySelector('#dlFilterApply')?.addEventListener('click', () => {
    /* Prototype: keep filter UI open after Apply */
  });

  if (!search || !body) return;

  search.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();
    const filtered = !q
      ? ROWS
      : ROWS.filter((row) => row.some((v) => v.toLowerCase().includes(q)));
    body.innerHTML = filtered.length
      ? filtered.map(rowHtml).join('')
      : `<tr><td class="dl-td dl-td--empty-msg" colspan="${2 + COLUMNS.length + EMPTY_COLS}">No matching rows</td></tr>`;
  });
}

/* ── Data sub-tab shell ─────────────────────────────────────
   /data              → Tables sub-tab — the Data slide-out panel
                        is the view; an empty state sits under it
                        (same overlay pattern as Reports/Dashboards)
   /data/table/<id>   → table datasheet grid (product tab); the id
                        is a source table (crm_leads) or an ontology
                        module (customer). Bare /data/table keeps
                        the last opened table's context.
   /data/ontology · /data/model-editor · /data/semantic-layer
                      → delegated to the Ontology module
   /data/data-sources → delegated to the Data Sources module
   /data/model-diagram → Model Diagram ER canvas (built)
   /data/pipelines · /data/unified-metrics
                      → stubs (sub-tabs not built yet)            */
const ONTOLOGY_PATHS = new Set(['/data/ontology', '/data/model-editor', '/data/field-mapping', '/data/semantic-layer']);

/* /data/ontology/<id> — an ontology's graph canvas in a product tab. */
function isOntologyPath(path) {
  return ONTOLOGY_PATHS.has(path) || path.startsWith('/data/ontology/');
}

const DATA_SOURCES_PATH = '/data/data-sources';

const STUB_PAGES = {
  '/data/pipelines': {
    title: 'Pipelines',
    icon: 'ZA-DataPipeline24',
    description: 'Build and schedule data pipelines that move and transform your data.',
  },
  '/data/unified-metrics': {
    title: 'Unified Metrics',
    icon: 'ZA-unifiedMetrics',
    description: 'Define metrics once and reuse them consistently across reports and dashboards.',
  },
};

function currentPath() {
  return location.hash.replace('#', '');
}

function tableIdFromPath() {
  const match = currentPath().match(/^\/data\/table\/([^/]+)/);
  return match ? decodeURIComponent(match[1]) : '';
}

/* Bare /data/table keeps the last opened table's context. */
function requestedTableId() {
  return tableIdFromPath()
    || sessionStorage.getItem('dl-selected-table-id')
    || DEFAULT_TABLE_ID;
}

/* Tables sub-tab base — the Data slide-out panel opens over this
   empty state instead of an emptied shell. */
function renderTablesEmpty() {
  return `
    <section class="data-tables-empty" aria-label="Tables">
      ${icon('noViewsLight', { width: 173, height: 155, cls: 'data-tables-empty__img' })}
      <p class="data-tables-empty__title">No table selected</p>
      <p class="data-tables-empty__text">Pick a table from the list to open it here.</p>
    </section>`;
}

export function render() {
  const path = currentPath();
  if (path === DATA_MODEL_DIAGRAM_PATH) return renderModelDiagram();
  if (isOntologyPath(path)) return ontologyPage.render();
  if (path === DATA_SOURCES_PATH) return dataSourcesPage.render();
  if (STUB_PAGES[path]) {
    const { title, icon: iconId, description } = STUB_PAGES[path];
    return stub(title, iconId, description);
  }
  if (path === '/data/table' || path.startsWith('/data/table/')) return renderGrid();
  return renderTablesEmpty();
}

export function init() {
  const path = currentPath();
  if (path === DATA_MODEL_DIAGRAM_PATH) {
    initModelDiagram(document.querySelector('.md-page'));
    return;
  }
  if (isOntologyPath(path)) {
    ontologyPage.init();
    return;
  }
  if (path === DATA_SOURCES_PATH) {
    dataSourcesPage.init();
    return;
  }
  if (STUB_PAGES[path]) return;
  if (path === '/data/table' || path.startsWith('/data/table/')) {
    initGrid();
    return;
  }
  /* Tables sub-tab — nothing to init; the panel lives in the sidebar. */
}

export function destroy() {
  ontologyPage.destroy();
}
