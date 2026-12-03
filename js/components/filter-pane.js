/* ============================================================
   filter-pane.js — Filter side pane (accordion + Apply/Cancel)
   Shell: za-right-pane · Body: za-filter-pane accordion
   ============================================================ */

import { searchField } from './input.js';
import { focusFirst, restoreFocus } from './a11y.js';
import { setRightPaneOpen } from './right-pane.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const PANE_CLOSE = `
  <svg viewBox="0 0 8 8" fill="none" aria-hidden="true">
    <path d="M0.5 0.5L7.5 7.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M7.5 0.5L0.5 7.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

const CHEVRON_DOWN = `
  <svg viewBox="0 0 8 8" fill="none" aria-hidden="true">
    <path d="M1.5 2.5L4 5.5L6.5 2.5" stroke="currentColor" stroke-width="1.2"
          stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

const CHECK_GLYPH = `
  <svg class="za-checkbox__check" viewBox="0 0 8 8" fill="none" aria-hidden="true">
    <path d="M1 4L3 6L7 2" stroke="currentColor" stroke-width="1.4"
          stroke-linecap="round" stroke-linejoin="round" fill="none" />
  </svg>`;

const DEFAULT_USERS = [
  { id: 'zreports_qa', name: 'zreports_qa', initials: 'Z', tone: 'teal' },
  { id: 'jude', name: 'Jude Martin Antony Doss', initials: 'JM', tone: 'cornflower', avatar: 'images/za-ds/profile-avatar.png' },
  { id: 'prasanna', name: 'Prasanna K', initials: 'PK', tone: 'teal' },
  { id: 'arun', name: 'Arun Kumar', initials: 'AK', tone: 'cornflower' },
  { id: 'meera', name: 'Meera N', initials: 'MN', tone: 'teal' },
  { id: 'sanjay', name: 'Sanjay R', initials: 'SR', tone: 'cornflower' },
];

const DATE_OPTIONS = [
  { id: 'today', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: 'last7', label: 'Last 7 days' },
  { id: 'last30', label: 'Last 30 days' },
  { id: 'custom', label: 'Custom' },
];

function avatarHtml(user) {
  if (user.avatar) {
    return `<span class="za-filter-pane__avatar" aria-hidden="true">
      <img src="${esc(user.avatar)}" alt="" width="24" height="24" />
    </span>`;
  }
  const tone = user.tone ? ` za-filter-pane__avatar--${esc(user.tone)}` : '';
  return `<span class="za-filter-pane__avatar${tone}" aria-hidden="true">${esc(user.initials || '?')}</span>`;
}

function userRowHtml(user, { name = 'createdBy' } = {}) {
  return `
    <label class="za-filter-pane__user">
      <span class="za-checkbox za-filter-pane__check">
        <input type="checkbox" class="za-checkbox__input" name="${esc(name)}" value="${esc(user.id)}" />
        <span class="za-checkbox__box">${CHECK_GLYPH}</span>
      </span>
      ${avatarHtml(user)}
      <span class="za-filter-pane__user-name">${esc(user.name)}</span>
    </label>`;
}

function usersBodyHtml(users, { searchId, name }) {
  return `
    ${searchField({
      id: searchId,
      name: `${name}Search`,
      placeholder: 'Search',
      label: 'Search',
      cls: 'za-filter-pane__search',
    })}
    <div class="za-filter-pane__list" data-filter-list="${esc(name)}">
      ${users.map((u) => userRowHtml(u, { name })).join('')}
    </div>`;
}

function dateBodyHtml(groupName) {
  return `
    <div class="za-filter-pane__options" role="radiogroup" aria-label="Date range">
      ${DATE_OPTIONS.map((opt) => `
        <label class="za-radio">
          <input type="radio" name="${esc(groupName)}" class="za-radio__input"
                 value="${esc(opt.id)}" />
          <span class="za-radio__circle"><span class="za-radio__dot"></span></span>
          <span class="za-radio__label">${esc(opt.label)}</span>
        </label>`).join('')}
    </div>`;
}

const CHIP_CLOSE = `
  <svg viewBox="0 0 8 8" fill="none" aria-hidden="true">
    <path d="M0.5 0.5L7.5 7.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M7.5 0.5L0.5 7.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

const FILTER_GROUP_META = {
  createdBy: { label: 'Created by', type: 'user', name: 'createdBy' },
  modifiedBy: { label: 'Modified by', type: 'user', name: 'modifiedBy' },
  createdOn: { label: 'Created on', type: 'date' },
  modifiedOn: { label: 'Modified on', type: 'date' },
};

/**
 * Read current pane selections as breadcrumb groups.
 * @param {HTMLElement} paneEl
 * @param {Array} [users]
 * @returns {Array<{ key: string, label: string, values: Array<{ id: string, label: string }> }>}
 */
export function getFilterSelection(paneEl, users = DEFAULT_USERS) {
  if (!paneEl) return [];
  const userById = Object.fromEntries(users.map((u) => [u.id, u]));
  const dateById = Object.fromEntries(DATE_OPTIONS.map((o) => [o.id, o]));
  const groups = [];

  (['createdBy', 'modifiedBy']).forEach((key) => {
    const meta = FILTER_GROUP_META[key];
    const values = [...paneEl.querySelectorAll(`input[name="${meta.name}"].za-checkbox__input:checked`)]
      .map((input) => {
        const id = input.value;
        const user = userById[id];
        return { id, label: user?.name || id };
      });
    if (values.length) groups.push({ key, label: meta.label, values });
  });

  (['createdOn', 'modifiedOn']).forEach((key) => {
    const meta = FILTER_GROUP_META[key];
    const radioName = `${paneEl.id}-${key}`;
    const checked = paneEl.querySelector(`input[name="${radioName}"].za-radio__input:checked`);
    if (!checked) return;
    const opt = dateById[checked.value];
    groups.push({
      key,
      label: meta.label,
      values: [{ id: checked.value, label: opt?.label || checked.value }],
    });
  });

  return groups;
}

/**
 * Applied-filter breadcrumb bar (Explorer Classified View).
 * @param {Array<{ key: string, label: string, values: Array<{ id: string, label: string }> }>} groups
 */
export function filterBarMarkup(groups = []) {
  if (!groups.length) return '';

  const groupsHtml = groups.map((group) => `
    <div class="za-filter-bar__group" data-filter-key="${esc(group.key)}">
      <span class="za-filter-bar__label">${esc(group.label)}:</span>
      ${group.values.map((value) => `
        <span class="za-filter-bar__chip">
          <span class="za-filter-bar__chip-label">${esc(value.label)}</span>
          <button type="button" class="za-filter-bar__chip-remove"
                  data-filter-remove
                  data-filter-key="${esc(group.key)}"
                  data-filter-value="${esc(value.id)}"
                  aria-label="Remove ${esc(value.label)}">
            ${CHIP_CLOSE}
          </button>
        </span>`).join('')}
    </div>`).join('');

  return `
    <div class="za-filter-bar" role="region" aria-label="Applied filters">
      <div class="za-filter-bar__groups">${groupsHtml}</div>
      <button type="button" class="za-link za-filter-bar__clear" data-filter-clear>Clear Filter</button>
    </div>`;
}

/** Showcase sample for applied filter breadcrumbs. */
export function filterBarShowcase() {
  return filterBarMarkup([
    {
      key: 'createdBy',
      label: 'Created by',
      values: [{ id: 'jude', label: 'Jude Martin Antony Doss' }],
    },
  ]);
}

export function clearFilterSelection(paneEl) {
  if (!paneEl) return;
  paneEl.querySelectorAll('input.za-checkbox__input:checked').forEach((input) => {
    input.checked = false;
  });
  paneEl.querySelectorAll('input.za-radio__input:checked').forEach((input) => {
    input.checked = false;
  });
}

export function removeFilterValue(paneEl, key, valueId) {
  if (!paneEl || !key || !valueId) return;
  const meta = FILTER_GROUP_META[key];
  if (!meta) return;

  if (meta.type === 'user') {
    const input = paneEl.querySelector(
      `input[name="${meta.name}"].za-checkbox__input[value="${CSS.escape(valueId)}"]`,
    );
    if (input) input.checked = false;
    return;
  }

  const radioName = `${paneEl.id}-${key}`;
  const input = paneEl.querySelector(
    `input[name="${radioName}"].za-radio__input[value="${CSS.escape(valueId)}"]`,
  );
  if (input) input.checked = false;
}

function sectionHtml({ id, label, open = false, body }) {
  return `
    <section class="za-filter-pane__section${open ? ' is-open' : ''}" data-filter-section="${esc(id)}">
      <button type="button" class="za-filter-pane__section-head"
              aria-expanded="${open}" aria-controls="filter-section-${esc(id)}">
        <span class="za-filter-pane__chevron" aria-hidden="true">${CHEVRON_DOWN}</span>
        <span class="za-filter-pane__section-label">${esc(label)}</span>
      </button>
      <div class="za-filter-pane__section-body" id="filter-section-${esc(id)}"${open ? '' : ' hidden'}>
        ${body}
      </div>
    </section>`;
}

/**
 * Filter pane markup (Explorer Classified View and showcase).
 * @param {object} [opts]
 * @param {string} [opts.id]
 * @param {Array}  [opts.users]
 * @param {boolean} [opts.visible] when true, omit the hidden attribute (showcase)
 */
export function filterPaneMarkup({
  id = 'zaFilterPane',
  users = DEFAULT_USERS,
  visible = false,
} = {}) {
  const titleId = `${id}-title`;
  const body = `
    <div class="za-filter-pane__sections">
      ${sectionHtml({
        id: 'createdBy',
        label: 'Created By',
        open: true,
        body: usersBodyHtml(users, { searchId: `${id}-created-search`, name: 'createdBy' }),
      })}
      ${sectionHtml({
        id: 'modifiedBy',
        label: 'Modified By',
        body: usersBodyHtml(users, { searchId: `${id}-modified-search`, name: 'modifiedBy' }),
      })}
      ${sectionHtml({
        id: 'createdOn',
        label: 'Created On',
        body: dateBodyHtml(`${id}-createdOn`),
      })}
      ${sectionHtml({
        id: 'modifiedOn',
        label: 'Modified On',
        body: dateBodyHtml(`${id}-modifiedOn`),
      })}
    </div>`;

  return `
    <aside class="za-right-pane za-right-pane--s za-filter-pane" id="${esc(id)}"
           role="complementary" aria-labelledby="${esc(titleId)}"${visible ? '' : ' hidden'}>
      <header class="za-right-pane__header">
        <div class="za-right-pane__heading">
          <div class="za-right-pane__title-row">
            <h2 class="za-right-pane__title" id="${esc(titleId)}">Filter</h2>
          </div>
        </div>
        <button type="button" class="za-right-pane__close" data-filter-close aria-label="Close">
          ${PANE_CLOSE}
        </button>
      </header>
      <div class="za-right-pane__body">${body}</div>
      <footer class="za-right-pane__footer za-right-pane__footer--end">
        <button type="button" class="za-btn za-btn--secondary" data-filter-cancel>
          <span class="za-btn__label">Cancel</span>
        </button>
        <button type="button" class="za-btn za-btn--primary" data-filter-apply>
          <span class="za-btn__label">Apply</span>
        </button>
      </footer>
    </aside>`;
}

export function initFilterPane(root = document) {
  const panes = root.classList?.contains('za-filter-pane')
    ? [root]
    : Array.from(root.querySelectorAll?.('.za-filter-pane') || []);

  panes.forEach((pane) => {
    if (pane.dataset.filterBound === '1') return;
    pane.dataset.filterBound = '1';

    pane.querySelectorAll('.za-filter-pane__section-head').forEach((btn) => {
      btn.addEventListener('click', () => {
        const section = btn.closest('.za-filter-pane__section');
        if (!section) return;
        const open = !section.classList.contains('is-open');
        section.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
        const body = section.querySelector('.za-filter-pane__section-body');
        if (body) body.hidden = !open;
      });
    });

    pane.querySelectorAll('.za-filter-pane__search .ZATextInput').forEach((input) => {
      const section = input.closest('.za-filter-pane__section');
      const list = section?.querySelector('[data-filter-list]');
      if (!list) return;
      input.addEventListener('input', () => {
        const q = input.value.trim().toLowerCase();
        list.querySelectorAll('.za-filter-pane__user').forEach((row) => {
          const name = row.querySelector('.za-filter-pane__user-name')?.textContent?.toLowerCase() || '';
          row.hidden = Boolean(q) && !name.includes(q);
        });
      });
    });
  });
}

/**
 * @param {object} [opts]
 * @param {HTMLElement|string} [opts.host] mount point (element or selector)
 * @param {string} [opts.id]
 * @param {Array}  [opts.users]
 * @param {(selection: Array) => void} [opts.onApply]
 * @param {() => void} [opts.onCancel]
 * @param {(open: boolean) => void} [opts.onOpenChange]
 */
export function createFilterPane({
  host,
  id = 'zaFilterPane',
  users = DEFAULT_USERS,
  onApply,
  onCancel,
  onOpenChange,
} = {}) {
  const mount = typeof host === 'string' ? document.querySelector(host) : host;
  const empty = {
    el: null,
    open() {},
    close() {},
    toggle() {},
    isOpen: () => false,
    getSelection: () => [],
    clearSelection() {},
    removeValue() {},
    destroy() {},
  };
  if (!mount) return empty;

  mount.insertAdjacentHTML('beforeend', filterPaneMarkup({ id, users }));
  const el = document.getElementById(id);
  if (!el) return empty;

  initFilterPane(el);
  let lastFocus = null;

  const setOpen = (open) => {
    if (open) lastFocus = document.activeElement;
    setRightPaneOpen(el, open, {
      paneEl: el,
      onOpenChange,
      onOpened: () => requestAnimationFrame(() => focusFirst(el)),
      onClosed: () => {
        restoreFocus(lastFocus);
        lastFocus = null;
      },
    });
  };

  const open = () => setOpen(true);
  const close = () => setOpen(false);
  const toggle = () => setOpen(!el.classList.contains('is-open'));
  const getSelection = () => getFilterSelection(el, users);
  const clearSelection = () => clearFilterSelection(el);
  const removeValue = (key, valueId) => removeFilterValue(el, key, valueId);

  el.querySelector('[data-filter-close]')?.addEventListener('click', () => {
    close();
    onCancel?.();
  });
  el.querySelector('[data-filter-cancel]')?.addEventListener('click', () => {
    close();
    onCancel?.();
  });
  el.querySelector('[data-filter-apply]')?.addEventListener('click', () => {
    onApply?.(getSelection());
    close();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && el.classList.contains('is-open')) {
      close();
      onCancel?.();
    }
  });

  return {
    el,
    open,
    close,
    toggle,
    isOpen: () => el.classList.contains('is-open'),
    getSelection,
    clearSelection,
    removeValue,
    destroy() {
      el.remove();
    },
  };
}

/** Static sample for #/components — always visible. */
export function filterPaneShowcase() {
  return filterPaneMarkup({ id: 'zaFilterPaneShowcase', visible: true });
}
