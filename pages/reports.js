/* ============================================================
   reports.js — Report builder / chart view
   Shown on #/reports and #/reports/new
   Figma: Mabs Library → 1330:4766
   ============================================================ */

import { icon } from '../js/icons.js';
import { searchField, CHEVRON } from '../js/components/input.js';
import { tabs, initTabs } from '../js/components/tabs.js';
import { checkbox } from '../js/components/checkbox.js';

const EMPTY_IMG = 'images/dashboard-editor/empty-state.png';
const CHART_IMG = 'images/report-editor/chart.png';
const DRAG_MIME = 'application/x-rp-column';

const COLUMNS = [
  { name: 'Region',           type: 'DT-dataTypeText',     checked: true },
  { name: 'Product Category', type: 'DT-dataTypeCurrency', checked: false },
  { name: 'Date',             type: 'DT-dataTypeDate',     checked: false },
  { name: 'Sales',            type: 'DT-dataTypeNumber',   checked: true },
  { name: 'Customer Name',    type: 'DT-dataTypeText',     checked: false },
];

const CHART_TYPES = [
  { id: 'bar',     iconId: 'icon-bar-flat' },
  { id: 'line',    iconId: 'icon-line1' },
  { id: 'scatter', iconId: 'icon-scattered' },
  { id: 'map',     iconId: 'icon-map1' },
];

const ACTIVE_CHART = 'bar';

const NUMBER_TYPES = new Set([
  'DT-dataTypeNumber',
  'DT-dataTypeCurrency',
  'DT-dataTypeDecimal',
]);

function columnRow({ name, type, checked }) {
  return `
    <div class="rp-col" draggable="true"
         data-col-name="${name}" data-col-type="${type}">
      <span class="rp-col__handle" aria-hidden="true">
        ${icon('ZR-dragDrop', { size: 16 })}
      </span>
      ${checkbox({ checked })}
      <span class="rp-col__type">${icon(type, { size: 14, cls: 'za-icon--multicolor' })}</span>
      <span class="rp-col__name">${name}</span>
    </div>`;
}

function fieldChip(label, option) {
  return `
    <div class="rp-chip" data-chip-name="${label}">
      <span class="rp-chip__label">${label}</span>
      ${option ? `
      <span class="rp-chip__option">
        <span>${option}</span>
        ${CHEVRON}
      </span>` : ''}
      <button type="button" class="rp-chip__close" aria-label="Remove ${label}">
        ${icon('ZR-close', { size: 8 })}
      </button>
    </div>`;
}

function placeholder() {
  return `<span class="rp-shelf__placeholder">Drop your columns here</span>`;
}

function shelf(label, content, { tall = false, wide = false, key } = {}) {
  const mods = [
    tall ? ' rp-shelf--tall' : '',
    wide ? ' rp-shelf--wide' : '',
  ].join('');
  return `
    <div class="rp-shelf${mods}" data-shelf="${key}">
      <span class="rp-shelf__label">${label}</span>
      <div class="rp-shelf__drop${tall ? ' rp-shelf__drop--tall' : ''}" data-drop-zone>
        ${content}
      </div>
    </div>`;
}

function columnsPane() {
  return `
    <aside class="rp-columns" aria-label="Select columns">
      <header class="rp-columns__header">
        <h2 class="rp-columns__title">Select /Drag &amp; Drop columns</h2>
      </header>

      <div class="rp-columns__body">
        <div class="rp-columns__toolbar">
          ${searchField({
            placeholder: 'Search',
            label: 'Search columns',
            cls: 'rp-columns__search',
          })}
          <button type="button" class="rp-icon-btn" title="Refresh" aria-label="Refresh">
            ${icon('ZR-refresh', { size: 16 })}
          </button>
          <button type="button" class="rp-icon-btn" title="Folder" aria-label="Folder">
            ${icon('ZR-explorer', { size: 16 })}
          </button>
        </div>

        <div class="rp-table-group">
          <div class="rp-table-group__header">
            <button type="button" class="rp-icon-btn" aria-expanded="true"
                    aria-label="Collapse Accounts">
              ${icon('ZR-folderClose', { size: 16 })}
            </button>
            <span class="rp-table-group__icon">${icon('ZR-table24', { size: 16, cls: 'za-icon--multicolor' })}</span>
            <span class="rp-table-group__label">Accounts</span>
          </div>
          <div class="rp-table-group__list">
            ${COLUMNS.map(columnRow).join('')}
          </div>
        </div>
      </div>

      <footer class="rp-columns__footer">
        <button type="button" class="za-link rp-agg-link">
          <span class="rp-col__type">${icon('DT-dataTypeNumber', { size: 14, cls: 'za-icon--multicolor' })}</span>
          <span>Add Aggregate Formula</span>
        </button>
      </footer>
    </aside>`;
}

function currentReportTitle() {
  const path = location.hash.replace(/^#/, '') || '/reports';
  if (path === '/reports/view' || path.startsWith('/reports/view/')) {
    return sessionStorage.getItem('rp-selected-report') || 'Distribution of Sales';
  }
  return 'Distribution of Sales';
}

function isReportView() {
  const path = location.hash.replace(/^#/, '') || '/reports';
  return path === '/reports/view' || path.startsWith('/reports/view/');
}

function canvas() {
  if (isReportView()) {
    return `
      <section class="rp-chart" aria-label="Chart preview">
        <img class="rp-chart__img" src="${CHART_IMG}"
             alt="Bar chart of Total Sales by Region: Central, East, West"
             width="1256" height="591" draggable="false" />
      </section>`;
  }

  return `
    <section class="rp-empty" aria-label="Report canvas">
      <img class="rp-empty__img"
           src="${EMPTY_IMG}"
           alt="Drag and drop columns here to build your report."
           width="401" height="363" draggable="false" />
    </section>`;
}

function editorMain() {
  const title = currentReportTitle();
  return `
    <div class="rp-main">
      <header class="rp-header">
        <div class="rp-header__row">
          <div class="rp-title-block">
            <div class="rp-title-row">
              <h1 class="rp-title">${title}</h1>
              <button type="button" class="rp-icon-btn" title="Refresh" aria-label="Refresh report">
                ${icon('ZR-refresh', { size: 16 })}
              </button>
            </div>
            <p class="rp-subtitle">Total Sales by Region in a Bar chart</p>
          </div>
          <div class="rp-header__actions">
            <button type="button" class="za-btn za-btn--primary">
              <span class="za-btn__label">View Mode</span>
            </button>
            <button type="button" class="rp-square-btn" title="Settings" aria-label="Settings">
              ${icon('ZA-settings', { size: 16 })}
            </button>
          </div>
        </div>

        <div class="rp-tools">
          <button type="button" class="za-btn za-btn--secondary">
            <span class="za-btn__label">Sort</span>
          </button>
          <button type="button" class="za-btn za-btn--secondary">
            <span class="za-btn__label">Underlying Data</span>
          </button>
          <button type="button" class="rp-chart-type" title="Chart type" aria-label="Chart type"
                  data-chart="${ACTIVE_CHART}">
            ${CHART_TYPES.map(({ id, iconId }) => `
              <span class="rp-chart-type__icon${id === ACTIVE_CHART ? ' is-selected' : ''}"
                    data-chart-type="${id}" title="${id}">
                ${icon(iconId, { size: 16, cls: 'za-icon--multicolor' })}
              </span>
            `).join('')}
            <span class="rp-chart-type__chevron">
              ${CHEVRON}
            </span>
          </button>
          <button type="button" class="za-btn za-btn--secondary">
            <span class="za-btn__label">Analysis</span>
          </button>
        </div>
      </header>

      <section class="rp-editor" aria-label="Report configuration">
        <div class="rp-tabs-bar">
          <div class="rp-tabs-bar__left">
            ${tabs({
              tier: 'primary',
              labels: ['Graph', 'Filters (0)', 'User Filters'],
              selected: 0,
              bottomLine: false,
              name: 'report-graph',
              cls: 'rp-za-tabs',
            })}
            <button type="button" class="za-link">Reset All</button>
          </div>
          <button type="button" class="za-link">Zia Suggestions</button>
        </div>

        <div class="rp-shelves">
          <div class="rp-shelves__col">
            ${shelf('X-axis:', fieldChip('Region'), { key: 'x' })}
            ${shelf('Y-axis:', fieldChip('Sales', 'Sum'), { tall: true, key: 'y' })}
          </div>
          <div class="rp-shelves__col">
            ${shelf('Color:', placeholder(), { key: 'color' })}
            ${shelf('Text:', placeholder(), { key: 'text' })}
            ${shelf('Size:', placeholder(), { key: 'size' })}
          </div>
          <div class="rp-shelves__col rp-shelves__col--grow">
            ${shelf('Include Column for Tooltip:', placeholder(), { tall: true, wide: true, key: 'tooltip' })}
          </div>
        </div>
      </section>

      ${canvas()}
    </div>`;
}

function parseDragPayload(event) {
  const raw = event.dataTransfer?.getData(DRAG_MIME)
    || event.dataTransfer?.getData('text/plain');
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (!data?.name) return null;
    return data;
  } catch {
    return null;
  }
}

function defaultOption(shelfKey, type) {
  if (shelfKey === 'y' && NUMBER_TYPES.has(type)) return 'Sum';
  if (type === 'DT-dataTypeDate' && (shelfKey === 'x' || shelfKey === 'color')) return 'Year';
  return null;
}

function setShelfField(zone, { name, type }, shelfKey) {
  zone.innerHTML = fieldChip(name, defaultOption(shelfKey, type));
}

function clearShelf(zone) {
  zone.innerHTML = placeholder();
}

function initDragDrop(root) {
  root.querySelectorAll('.rp-col[draggable="true"]').forEach((col) => {
    col.addEventListener('dragstart', (event) => {
      const payload = {
        name: col.dataset.colName,
        type: col.dataset.colType,
      };
      event.dataTransfer.effectAllowed = 'copy';
      event.dataTransfer.setData(DRAG_MIME, JSON.stringify(payload));
      event.dataTransfer.setData('text/plain', JSON.stringify(payload));
      col.classList.add('is-dragging');
      root.classList.add('is-column-dragging');
    });

    col.addEventListener('dragend', () => {
      col.classList.remove('is-dragging');
      root.classList.remove('is-column-dragging');
      root.querySelectorAll('.rp-shelf__drop.is-drag-over').forEach((el) => {
        el.classList.remove('is-drag-over');
      });
    });
  });

  root.querySelectorAll('[data-drop-zone]').forEach((zone) => {
    const shelfKey = zone.closest('[data-shelf]')?.dataset.shelf;

    zone.addEventListener('dragenter', (event) => {
      event.preventDefault();
      zone.classList.add('is-drag-over');
    });

    zone.addEventListener('dragover', (event) => {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
      zone.classList.add('is-drag-over');
    });

    zone.addEventListener('dragleave', (event) => {
      if (zone.contains(event.relatedTarget)) return;
      zone.classList.remove('is-drag-over');
    });

    zone.addEventListener('drop', (event) => {
      event.preventDefault();
      zone.classList.remove('is-drag-over');
      const data = parseDragPayload(event);
      if (!data || !shelfKey) return;
      setShelfField(zone, data, shelfKey);
    });
  });

  root.addEventListener('click', (event) => {
    const close = event.target.closest('.rp-chip__close');
    if (!close || !root.contains(close)) return;
    const zone = close.closest('[data-drop-zone]');
    if (zone) clearShelf(zone);
  });
}

export function render() {
  return `
    <div class="rp-editor-page" data-node-id="1330:4766">
      ${columnsPane()}
      ${editorMain()}
    </div>`;
}

export function init() {
  const root = document.querySelector('.rp-editor-page');
  if (!root) return;
  initTabs(root);
  initDragDrop(root);

  const chartType = root.querySelector('.rp-chart-type');
  chartType?.addEventListener('click', (event) => {
    const item = event.target.closest('.rp-chart-type__icon');
    if (!item || !chartType.contains(item)) return;
    chartType.querySelectorAll('.rp-chart-type__icon').forEach((el) => {
      el.classList.toggle('is-selected', el === item);
    });
    chartType.dataset.chart = item.dataset.chartType || '';
  });
}
