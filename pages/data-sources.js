/* ============================================================
   data-sources.js — Manage data sources / Datasource list
   Figma: Product-Revamp → 8486:2
   Uses ZA design-system: searchField, za-btn, za-link, za-status
   ============================================================ */

import { icon } from '../js/icons.js';
import { searchField } from '../js/components/input.js';

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const SOURCES = [
  {
    name: 'Databases & Datalakes',
    table: 'New Table 2',
    lastImport: '23.08.2024, 03:49 PM',
    status: 'success',
    next: '01.09.2024, 12:00 PM',
    action: 'sync',
    iconId: 'logo-databases',
  },
  {
    name: 'Web',
    table: 'New Table 1',
    lastImport: '24.08.2024, 01:00 PM',
    status: 'failure',
    next: 'Not Applicable',
    action: 'na',
    iconId: 'logo-feeds',
  },
  {
    name: 'Databases & Datalakes',
    table: '--Multiple table--',
    lastImport: '25.08.2024, 11:30 PM',
    status: 'success',
    next: 'Not Applicable',
    action: 'sync',
    iconId: 'logo-files',
  },
  {
    name: 'Zoho analytics workspace',
    table: 'Teamwork Projects Analyt...',
    lastImport: '30.08.2024, 12:00 PM',
    status: 'failure',
    next: '01.09.2024, 12:00 PM',
    action: 'na',
    iconId: 'logo-importfromWorkspace',
  },
  {
    name: 'Zoho DataPrep',
    table: 'New Table 4',
    lastImport: '23.08.2024, 03:49 PM',
    status: 'success',
    next: '01.09.2024, 12:00 PM',
    action: 'na',
    iconId: 'logo-DataPrep',
  },
  {
    name: 'Zoho SalesIQ',
    table: 'New Table 5',
    lastImport: '20.09.2024, 01:49 PM',
    status: 'success',
    next: '01.09.2024, 12:00 PM',
    action: 'na',
    iconId: 'logo-salesiq',
  },
  {
    name: 'Databases & Datalakes',
    table: 'New Table 6',
    lastImport: '23.09.2024, 02:00 PM',
    status: 'failure',
    next: '01.09.2024, 12:00 PM',
    action: 'na',
    iconId: 'logo-databases',
  },
  {
    name: 'Web',
    table: 'New Table 1',
    lastImport: '24.08.2024, 01:00 PM',
    status: 'failure',
    next: 'Not Applicable',
    action: 'na',
    iconId: 'logo-feeds',
  },
  {
    name: 'Databases & Datalakes',
    table: '--Multiple table--',
    lastImport: '25.08.2024, 11:30 PM',
    status: 'success',
    next: 'Not Applicable',
    action: 'sync',
    iconId: 'logo-files',
  },
  {
    name: 'Zoho analytics workspace',
    table: 'New Table 3',
    lastImport: '30.08.2024, 12:00 PM',
    status: 'failure',
    next: '01.09.2024, 12:00 PM',
    action: 'na',
    iconId: 'logo-importfromWorkspace',
  },
];

function statusBadge(kind) {
  const ok = kind === 'success';
  return `
    <span class="za-status ${ok ? 'za-status--success' : 'za-status--failed'}">
      <span class="za-status__label">${ok ? 'Sync success' : 'Sync failure'}</span>
    </span>`;
}

function actionCell(action) {
  if (action === 'sync') {
    return `<button type="button" class="za-link">Sync now</button>`;
  }
  return `<span class="ds-na">-NA-</span>`;
}

function sourceIcon(iconId) {
  return `
    <span class="ds-source__mark" aria-hidden="true">
      ${icon(iconId, { size: 32, cls: 'za-icon--multicolor' })}
    </span>`;
}

function rowHtml(row) {
  return `
    <article class="ds-row">
      <div class="ds-row__source">
        ${sourceIcon(row.iconId)}
        <span class="ds-row__name">${esc(row.name)}</span>
      </div>
      <div class="ds-row__table">${esc(row.table)}</div>
      <div class="ds-row__import">
        <span>${esc(row.lastImport)}</span>
        ${statusBadge(row.status)}
      </div>
      <div class="ds-row__next">${esc(row.next)}</div>
      <div class="ds-row__action">${actionCell(row.action)}</div>
    </article>`;
}

function listHtml(rows) {
  if (!rows.length) {
    return `<p class="ds-empty">No data sources match your search.</p>`;
  }
  return rows.map(rowHtml).join('');
}

export function render() {
  return `
    <div class="ds-page" data-node-id="8486:2">
      <header class="ds-header">
        <h1 class="ds-title">Manage data sources</h1>
        <p class="ds-subtitle">Data source imports configured in this workspace</p>
      </header>

      <section class="ds-card">
        <div class="ds-toolbar">
          <div class="ds-toolbar__right">
            ${searchField({
              name: 'ds-search',
              placeholder: 'Search',
              label: 'Search data sources',
              cls: 'ds-search',
            })}
            <button type="button" class="za-btn za-btn--primary" data-ds-add>
              <span class="za-btn__label">Add Data Source</span>
            </button>
          </div>
        </div>

        <div class="ds-table" role="table" aria-label="Data sources">
          <div class="ds-head" role="row">
            <div class="ds-head__cell ds-col-source" role="columnheader">Datasource</div>
            <div class="ds-head__cell ds-col-table" role="columnheader">
              <span>Table Name</span>
              ${icon('ZR-sort', { size: 16 })}
            </div>
            <div class="ds-head__cell ds-col-import" role="columnheader">Last Import</div>
            <div class="ds-head__cell ds-col-next" role="columnheader">Next Schedule time</div>
            <div class="ds-head__cell ds-col-action" role="columnheader">Sync / Refetch</div>
          </div>
          <div class="ds-body" role="rowgroup">
            ${listHtml(SOURCES)}
          </div>
        </div>
      </section>
    </div>`;
}

export function init() {
  const root = document.querySelector('.ds-page');
  if (!root) return;

  const body = root.querySelector('.ds-body');
  const search = root.querySelector('.ds-search input');

  root.querySelector('[data-ds-add]')?.addEventListener('click', () => {
    location.hash = '#/import';
  });

  if (!body || !search) return;

  search.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();
    const filtered = !q
      ? SOURCES
      : SOURCES.filter((row) =>
          [row.name, row.table, row.lastImport, row.next].some((v) =>
            v.toLowerCase().includes(q),
          ),
        );
    body.innerHTML = listHtml(filtered);
  });
}
