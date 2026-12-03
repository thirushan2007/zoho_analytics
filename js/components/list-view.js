/* ============================================================
   list-view.js — ZA List View
   ------------------------------------------------------------
   Composite list pattern for module listing pages:
     · page header — title + search + filter trigger + primary action
     · data table — sortable columns, hover row actions, empty row
     · filter panel — slide-down "Filter by" sheet with checkbox
       columns and date-preset columns (Cancel / Apply / Clear all)

   Styles: css/za-design-system/list-view.css
   Showcase: #/components → "List View"
   ============================================================ */

import { icon } from '../icons.js';
import { searchField } from './input.js';
import { button } from './button.js';
import { checkbox } from './checkbox.js';
import { radio } from './radio.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&' + 'amp;')
    .replace(/</g, '&' + 'lt;')
    .replace(/"/g, '"' + 'quot;');

/* ── Page shell ───────────────────────────────────────────── */

/**
 * @param {object}  [opts]
 * @param {string}  opts.title              page heading
 * @param {string}  [opts.searchPlaceholder]
 * @param {string}  [opts.searchLabel]      accessible name for the search input
 * @param {string}  [opts.searchValue]
 * @param {boolean} [opts.filter]           render the filter trigger button
 * @param {object}  [opts.action]           primary action: { id, label, icon }
 * @param {string}  [opts.body]             body markup — typically listTable()
 * @param {string}  [opts.cls]
 */
export function listView({
  title = '',
  searchPlaceholder = 'Search',
  searchLabel = '',
  searchValue = '',
  filter = false,
  action = null,
  body = '',
  cls = '',
} = {}) {
  const extra = cls ? ` ${cls}` : '';
  return `
    <section class="za-list-view${extra}" aria-label="${esc(title)}">
      <header class="za-list-view__header">
        <h1 class="za-list-view__title">${esc(title)}</h1>
        <div class="za-list-view__tools">
          ${searchField({
            placeholder: searchPlaceholder,
            label: searchLabel || searchPlaceholder,
            value: searchValue,
            cls: 'za-list-view__search',
          })}
          ${filter ? `
            <button type="button" class="za-list-view__filter-btn" data-list-filter-btn
                    aria-label="Filter" aria-haspopup="dialog" aria-expanded="false"
                    data-tooltip="Filter">
              ${icon('ZA-filter', { size: 16 })}
            </button>` : ''}
          ${action ? button({
            primary: true,
            id: action.id,
            label: action.label,
            icon: action.icon ?? false,
          }) : ''}
        </div>
      </header>
      <div class="za-list-view__filters" data-list-filter-slot hidden></div>
      <div class="za-list-view__body">${body}</div>
    </section>`;
}

/* ── Data table ───────────────────────────────────────────── */

/**
 * @param {object}   [opts]
 * @param {Array}    [opts.columns]  [{ key, label, sortable?, cls? }]
 * @param {string}   [opts.rows]     tbody markup — listRow() / listEmptyRow()
 * @param {string}   [opts.ariaLabel]
 */
export function listTable({ columns = [], rows = '', ariaLabel = '' } = {}) {
  return `
    <div class="za-list-table-wrap">
      <table class="za-list-table"${ariaLabel ? ` aria-label="${esc(ariaLabel)}"` : ''}>
        <thead>
          <tr>
            ${columns.map((col) => `
              <th class="za-list-table__th${col.cls ? ` ${col.cls}` : ''}" scope="col">
                <span class="za-list-table__th-inner">
                  <span class="za-list-table__th-text">${esc(col.label)}</span>
                  ${col.sortable ? `
                    <button type="button" class="za-list-table__sort" data-list-sort="${esc(col.key)}"
                            aria-label="Sort by ${esc(col.label)}" data-tooltip="Sort">
                      ${icon('ZR-sort', { size: 16 })}
                    </button>` : ''}
                </span>
              </th>`).join('')}
          </tr>
        </thead>
        <tbody data-list-rows>${rows}</tbody>
      </table>
    </div>`;
}

/**
 * One body row. Cells are raw HTML aligned with the columns array.
 * Rows are focusable so keyboard users can open them (Enter / Space —
 * wire via the row's keydown, same handler as click).
 * @param {object}   [opts]
 * @param {string}   [opts.id]     row identifier (data-id)
 * @param {string[]} [opts.cells]
 */
export function listRow({ id = '', cells = [] } = {}) {
  return `
    <tr class="za-list-table__row"${id ? ` data-id="${esc(id)}"` : ''} tabindex="0">
      ${cells.map((cell) => `<td class="za-list-table__td">${cell}</td>`).join('')}
    </tr>`;
}

/** Filtered-to-empty row (search / filter matched nothing). */
export function listEmptyRow(colspan, { iconId = '', title = 'No results found', text = '' } = {}) {
  return `
    <tr class="za-list-table__empty-row">
      <td colspan="${colspan}">
        <div class="za-list-table__empty">
          ${iconId ? `<span class="za-list-table__empty-icon" aria-hidden="true">${icon(iconId, { size: 40 })}</span>` : ''}
          <p class="za-list-table__empty-title">${esc(title)}</p>
          ${text ? `<p class="za-list-table__empty-text">${esc(text)}</p>` : ''}
        </div>
      </td>
    </tr>`;
}

/** Overflow (more) cell button — revealed on row hover via CSS. */
export function listRowMenuBtn({ id = '', label = 'More actions' } = {}) {
  return `
    <button type="button" class="za-list-table__row-menu" data-list-row-menu="${esc(id)}"
            aria-label="${esc(label)}" aria-haspopup="menu" aria-expanded="false">
      ${icon('ZR-more', { size: 16 })}
    </button>`;
}

/* ── Search + sort wiring ─────────────────────────────────── */

/**
 * Wire the shell's search input and column sort buttons.
 * @param {ParentNode} root
 * @param {object}     [handlers]
 * @param {(value: string) => void} [handlers.onSearch]
 * @param {(key: string) => void}   [handlers.onSort]
 */
export function initListView(root, { onSearch, onSort } = {}) {
  const search = root.querySelector('.za-list-view__search input');
  if (search && onSearch) {
    search.addEventListener('input', () => onSearch(search.value));
  }
  if (onSort) {
    root.querySelectorAll('[data-list-sort]').forEach((btn) => {
      btn.addEventListener('click', () => onSort(btn.dataset.listSort));
    });
  }
}

/* ── Filter panel ─────────────────────────────────────────── */

const DATE_OPTIONS = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'week', label: 'This week' },
  { value: 'month', label: 'This month' },
  { value: 'custom', label: 'Custom' },
];

function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Test one date-ish value (Date / ISO string) against a date filter state. */
export function testListDate(value, state) {
  if (!state || !state.preset) return true;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return true;

  const day = startOfDay(date);
  const today = startOfDay(new Date());

  if (state.preset === 'today') {
    return day.getTime() === today.getTime();
  }
  if (state.preset === 'yesterday') {
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    return day.getTime() === yesterday.getTime();
  }
  if (state.preset === 'week') {
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    return day >= weekAgo && day <= today;
  }
  if (state.preset === 'month') {
    return day.getFullYear() === today.getFullYear() && day.getMonth() === today.getMonth();
  }
  if (state.preset === 'custom') {
    if (state.from) {
      const from = startOfDay(new Date(`${state.from}T00:00:00`));
      if (!Number.isNaN(from.getTime()) && day < from) return false;
    }
    if (state.to) {
      const to = startOfDay(new Date(`${state.to}T00:00:00`));
      if (!Number.isNaN(to.getTime()) && day > to) return false;
    }
  }
  return true;
}

/**
 * Slide-down "Filter by" panel for a list view. Mount once per list;
 * the trigger button (data-list-filter-btn) toggles the panel inside
 * the shell's data-list-filter-slot and carries the active-count badge.
 *
 * @param {object}   [opts]
 * @param {Array}    opts.columns   [{ key, label, kind: 'checkbox'|'date', values? }]
 * @param {(filters: object) => void} [opts.onApply]  applied state → re-filter rows
 * @param {() => void} [opts.onClose]
 */
export function createListFilter({ columns = [], onApply, onClose } = {}) {
  /* Applied state: { [colKey]: Set<string> | { preset, from, to } } */
  let applied = {};
  let root = null;
  let slot = null;
  let trigger = null;

  function count() {
    let n = 0;
    for (const state of Object.values(applied)) {
      if (state instanceof Set && state.size > 0) n += 1;
      else if (state && state.preset) n += 1;
    }
    return n;
  }

  /** True when the row passes every active filter column. Cell values
      may be arrays (multi-valued columns) — any match passes. */
  function test(row) {
    for (const col of columns) {
      const state = applied[col.key];
      if (!state) continue;

      if (col.kind === 'date') {
        if (!state.preset) continue;
        if (!testListDate(row[col.key], state)) return false;
        continue;
      }

      if (!(state instanceof Set) || state.size === 0) continue;
      const cell = row[col.key];
      const values = Array.isArray(cell) ? cell : [cell];
      if (!values.some((v) => state.has(String(v)))) return false;
    }
    return true;
  }

  /* ── Panel markup ── */

  function checkboxColHtml(col) {
    const active = applied[col.key] instanceof Set ? applied[col.key] : new Set();
    return `
      <div class="za-list-filter__col" data-col-key="${esc(col.key)}" data-kind="checkbox">
        <p class="za-list-filter__col-label">${esc(col.label)}</p>
        <div class="za-list-filter__list">
          ${col.values.map((v) => checkbox({
            label: v,
            value: v,
            name: `zlf-${col.key}`,
            checked: active.has(v),
            cls: 'za-list-filter__item',
          })).join('')}
        </div>
      </div>`;
  }

  function dateColHtml(col) {
    const state = applied[col.key] && !(applied[col.key] instanceof Set) ? applied[col.key] : {};
    const name = `zlf-date-${col.key}`;
    return `
      <div class="za-list-filter__col" data-col-key="${esc(col.key)}" data-kind="date">
        <p class="za-list-filter__col-label">${esc(col.label)}</p>
        <div class="za-list-filter__list">
          ${DATE_OPTIONS.map((opt) => radio({
            name,
            label: opt.label,
            value: opt.value,
            checked: state.preset === opt.value,
            cls: 'za-list-filter__item',
          })).join('')}
          <div class="za-list-filter__custom"${state.preset === 'custom' ? '' : ' hidden'}>
            <label class="za-list-filter__date-row">
              <span class="za-list-filter__date-label">From</span>
              <input type="date" class="za-list-filter__date-input" data-range="from"
                     value="${esc(state.from || '')}" aria-label="${esc(col.label)} from date" />
            </label>
            <label class="za-list-filter__date-row">
              <span class="za-list-filter__date-label">To</span>
              <input type="date" class="za-list-filter__date-input" data-range="to"
                     value="${esc(state.to || '')}" aria-label="${esc(col.label)} to date" />
            </label>
          </div>
        </div>
      </div>`;
  }

  function panelHtml() {
    return `
      <div class="za-list-filter" role="dialog" aria-label="Filter by">
        <div class="za-list-filter__header">
          <span class="za-list-filter__title">Filter by</span>
          <button type="button" class="za-link" data-list-filter-clear>Clear all</button>
        </div>
        <div class="za-list-filter__cols">
          ${columns.map((col) => (col.kind === 'date' ? dateColHtml(col) : checkboxColHtml(col))).join('')}
        </div>
        <div class="za-list-filter__footer">
          ${button({ primary: false, label: 'Cancel', cls: 'za-list-filter__cancel' })}
          ${button({ primary: true, label: 'Apply', cls: 'za-list-filter__apply' })}
        </div>
      </div>`;
  }

  /* Read the panel's current (not yet applied) state. */
  function readPanel(panel) {
    const next = {};
    panel.querySelectorAll('.za-list-filter__col').forEach((colEl) => {
      const key = colEl.dataset.colKey;
      if (colEl.dataset.kind === 'date') {
        const checked = colEl.querySelector('input[type="radio"]:checked');
        const from = colEl.querySelector('[data-range="from"]')?.value || '';
        const to = colEl.querySelector('[data-range="to"]')?.value || '';
        if (checked) next[key] = { preset: checked.value, from, to };
      } else {
        const set = new Set(
          [...colEl.querySelectorAll('input[type="checkbox"]:checked')].map((cb) => cb.value),
        );
        if (set.size) next[key] = set;
      }
    });
    return next;
  }

  function updateBadge() {
    if (!trigger) return;
    const n = count();
    trigger.classList.toggle('has-filters', n > 0);
    let badge = trigger.querySelector('.za-list-view__filter-badge');
    if (n > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'za-list-view__filter-badge';
        badge.setAttribute('aria-hidden', 'true');
        trigger.appendChild(badge);
      }
      badge.textContent = n;
    } else {
      badge?.remove();
    }
  }

  function bindPanel(panel) {
    /* Show the custom range inputs only when "Custom" is selected. */
    panel.addEventListener('change', (e) => {
      const input = e.target;
      if (input.type !== 'radio') return;
      const colEl = input.closest('.za-list-filter__col');
      const custom = colEl?.querySelector('.za-list-filter__custom');
      if (custom) custom.hidden = input.value !== 'custom' || !input.checked;
    });

    panel.querySelector('[data-list-filter-clear]').addEventListener('click', () => {
      applied = {};
      updateBadge();
      onApply?.(applied);
      renderPanel(); /* reset the sheet to the cleared state */
    });

    panel.querySelector('.za-list-filter__cancel').addEventListener('click', () => {
      close();
    });

    panel.querySelector('.za-list-filter__apply').addEventListener('click', () => {
      applied = readPanel(panel);
      updateBadge();
      onApply?.(applied);
      close();
    });
  }

  function renderPanel() {
    if (!slot) return;
    slot.innerHTML = panelHtml();
    bindPanel(slot.firstElementChild);
  }

  function open() {
    if (!slot || !trigger) return;
    renderPanel();
    slot.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
  }

  function close() {
    if (!slot || !trigger) return;
    slot.hidden = true;
    slot.innerHTML = '';
    trigger.setAttribute('aria-expanded', 'false');
    onClose?.();
  }

  function isOpen() {
    return Boolean(slot && !slot.hidden);
  }

  /**
   * Scope the filter to a rendered list view: finds the trigger button
   * and the panel slot inside root and wires the toggle.
   */
  function mount(scope) {
    root = scope;
    slot = root.querySelector('[data-list-filter-slot]');
    trigger = root.querySelector('[data-list-filter-btn]');
    if (!slot || !trigger) return;
    updateBadge();
    trigger.addEventListener('click', () => {
      if (isOpen()) close();
      else open();
    });
  }

  function destroy() {
    close();
    root = null;
    slot = null;
    trigger = null;
  }

  return {
    mount,
    open,
    close,
    isOpen,
    test,
    count,
    destroy,
    get filters() { return applied; },
  };
}
