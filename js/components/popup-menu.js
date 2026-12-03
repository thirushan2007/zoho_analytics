/* ============================================================
   popup-menu.js — Pop up - Menu (Figma 5464:6386)
                 + Menu Options (Figma 5548:6819)

   Option Data variants:
     heading | data | data-hover | search | font | line | link | link-hover

   Usage:
     import {
       createPopupMenu,
       createDropdownMenu,
       menuOption,
     } from './components/popup-menu.js';
   ============================================================ */

import { icon } from '../icons.js';
import { CHEVRON, searchField, selectField } from './input.js';
import { colorPicker } from './color-picker.js';
import { bindFocusTrap, focusFirst, getFocusable, restoreFocus } from './a11y.js';

const CHECKBOX_SVG = `
  <svg class="za-checkbox__check" viewBox="0 0 8 8" aria-hidden="true">
    <path d="M1 4L3 6L7 2" stroke="currentColor" stroke-width="1.4"
          stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  </svg>`;

/* Trailing tick for the selected row in single-select pickers. */
const TICK_SVG = `
  <svg viewBox="0 0 12 12" aria-hidden="true">
    <path d="M2 6.5L4.8 9.2L10 3.5" stroke="currentColor" stroke-width="1.4"
          stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  </svg>`;

const CHEVRON_RIGHT = `
  <svg viewBox="0 0 4 8" fill="none" aria-hidden="true">
    <path d="M0.5 0.5L3.5 4L0.5 7.5" stroke="currentColor" stroke-width="1"
          stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

function escapeAttr(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Select field control for an anchor, when the anchor belongs to one. */
function selectControlFromAnchor(anchorEl) {
  if (!(anchorEl instanceof Element)) return null;
  const control = anchorEl.classList.contains('za-input-field__control')
    ? anchorEl
    : (anchorEl.closest('.za-input-field__control')
      || anchorEl.querySelector('.za-input-field__control'));
  if (!control?.closest('.za-input-field')?.classList.contains('za-input-field--select')) return null;
  return control;
}

/**
 * Match a menu to its select control. Clears a previous match for other anchors.
 * @returns {DOMRect|null} control rect when matched
 */
function syncMenuToSelectControl(menuEl, anchorEl) {
  const control = selectControlFromAnchor(anchorEl);
  if (!control) {
    menuEl.style.width = '';
    menuEl.style.minWidth = '';
    menuEl.style.maxWidth = '';
    return null;
  }
  const rect = control.getBoundingClientRect();
  const width = `${rect.width}px`;
  menuEl.style.width = width;
  menuEl.style.minWidth = width;
  menuEl.style.maxWidth = width;
  return rect;
}

/**
 * Render one Pop up - Menu Options row.
 * @param {object} opts
 * @param {'heading'|'data'|'data-hover'|'search'|'font'|'line'|'link'|'link-hover'} [opts.variant]
 * @param {boolean} [opts.asButton]  — data row as <button> (dropdown pickers, no checkbox)
 * @param {string|number} [opts.index] — data-index for click handlers
 * @param {boolean} [opts.disabled]
 * @param {boolean} [opts.danger]
 * @param {boolean} [opts.selected] — single-select pickers: trailing check + aria-current (no hover fill)
 * @param {string} [opts.iconHtml] — raw icon markup (sprite already rendered)
 * @param {Array<{ariaLabel?: string, iconId?: string, iconHtml?: string, action?: string}>} [opts.actions]
 */
export function menuOption(opts = {}) {
  const {
    variant = 'data',
    label = 'Data value Primary',
    secondary = '',
    showSecondary = false,
    showCheckbox = false,
    checked = false,
    showIcon = false,
    iconId = 'DT-dataTypeNumber',
    iconHtml = '',
    showArrow = false,
    showHeadingArrow = false,
    id = '',
    placeholder = 'Search...',
    asButton = false,
    disabled = false,
    danger = false,
    selected = false,
    index,
    hasPopup = false,
    actions = [],
  } = opts;

  const indexAttr = index !== undefined && index !== null ? ` data-index="${escapeAttr(String(index))}"` : '';

  if (variant === 'line') {
    return `
      <div class="popup-menu__option popup-menu__option--line" role="separator">
        <span class="popup-menu__rule"></span>
      </div>`;
  }

  if (variant === 'search') {
    return `
      <div class="popup-menu__option popup-menu__option--search">
        ${searchField({ placeholder, label: placeholder })}
      </div>`;
  }

  if (variant === 'font') {
    return `
      <div class="popup-menu__option popup-menu__option--font">
        ${selectField({ value: '10', label: 'Font size' })}
        ${selectField({ value: 'Bold', label: 'Font weight' })}
        ${colorPicker({ label: 'Choose color', cls: 'popup-menu__font-color' })}
      </div>`;
  }

  if (variant === 'heading') {
    return `
      <div class="popup-menu__option popup-menu__option--heading">
        ${showHeadingArrow ? `
          <span class="popup-menu__chevron" aria-hidden="true">${CHEVRON}</span>` : ''}
        <span class="popup-menu__label">${escapeAttr(label)}</span>
      </div>`;
  }

  if (variant === 'link' || variant === 'link-hover') {
    const hover = variant === 'link-hover' ? ' is-hover popup-menu__option--link-hover' : '';
    return `
      <button type="button"
              class="popup-menu__option popup-menu__option--link${hover}"${indexAttr}>
        <span class="popup-menu__link za-link">${escapeAttr(label || 'Show More Columns')}</span>
      </button>`;
  }

  const hoverCls = variant === 'data-hover' ? ' is-hover popup-menu__option--data-hover' : '';
  const dangerCls = danger ? ' popup-menu__option--danger' : '';
  const disabledCls = disabled ? ' popup-menu__option--disabled' : '';
  const selectedCls = selected ? ' popup-menu__option--selected' : '';
  const currentAttr = selected ? ' aria-current="true"' : '';
  const dataId = id ? ` data-id="${escapeAttr(id)}"` : '';
  const iconMarkup = iconHtml
    ? `<span class="popup-menu__dtype" aria-hidden="true">${iconHtml}</span>`
    : (showIcon ? `
          <span class="popup-menu__dtype" aria-hidden="true">
            ${icon(iconId, { size: 16 })}
          </span>` : '');
  const body = `
      <span class="popup-menu__option-body">
        ${iconMarkup}
        <span class="popup-menu__label">${escapeAttr(label)}</span>
        ${showSecondary ? `
          <span class="popup-menu__secondary">${escapeAttr(secondary)}</span>` : ''}
      </span>
      ${selected ? `
        <span class="popup-menu__check" aria-hidden="true">${TICK_SVG}</span>` : ''}
      ${actions.length ? `
        <span class="popup-menu__row-actions">
          ${actions.map((action, actionIdx) => {
            const actionKey = escapeAttr(action.action || String(actionIdx));
            const actionIcon = action.iconHtml
              || icon(action.iconId || 'ZR-edit', { size: 14 });
            return `
              <button type="button" class="popup-menu__row-action"
                      data-action="${actionKey}"
                      aria-label="${escapeAttr(action.ariaLabel || 'Action')}">
                ${actionIcon}
              </button>`;
          }).join('')}
        </span>` : ''}
      ${showArrow ? `
        <span class="popup-menu__chevron popup-menu__chevron--right" aria-hidden="true">${CHEVRON_RIGHT}</span>` : ''}`;

  const popupAttr = hasPopup ? ' aria-haspopup="menu" aria-expanded="false"' : '';

  if (disabled) {
    return `
    <div class="popup-menu__option popup-menu__option--data popup-menu__option--disabled${dangerCls}"
         role="menuitem" aria-disabled="true"${dataId}${indexAttr}${popupAttr}>
      ${body}
    </div>`;
  }

  /* Nested action buttons cannot live inside a <button> menuitem. */
  if (actions.length) {
    return `
    <div role="menuitem" tabindex="0"
         class="popup-menu__option popup-menu__option--data popup-menu__option--interactive${hoverCls}${dangerCls}${disabledCls}${selectedCls}"${dataId}${indexAttr}${popupAttr}${currentAttr}>
      ${body}
    </div>`;
  }

  if (asButton || (!showCheckbox && index !== undefined)) {
    return `
    <button type="button" role="menuitem"
            class="popup-menu__option popup-menu__option--data popup-menu__option--interactive${hoverCls}${dangerCls}${disabledCls}${selectedCls}"${dataId}${indexAttr}${popupAttr}${currentAttr}>
      ${body}
    </button>`;
  }

  return `
    <label class="popup-menu__option popup-menu__option--data popup-menu__option--interactive${hoverCls}${dangerCls}${selectedCls}"
           role="menuitemcheckbox" aria-checked="${checked ? 'true' : 'false'}" tabindex="0"${dataId}${indexAttr}${popupAttr}${currentAttr}>
      ${showCheckbox ? `
        <input type="checkbox" class="za-checkbox__input" tabindex="-1"
               ${id ? `id="pm-${escapeAttr(id)}"` : ''}
               ${checked ? 'checked' : ''} />
        <span class="za-checkbox__box">${CHECKBOX_SVG}</span>` : ''}
      ${body}
    </label>`;
}

function itemHtml(it) {
  if (typeof it === 'string') {
    if (it === 'divider' || it === 'line') return menuOption({ variant: 'line' });
    return menuOption({ variant: 'data', label: it, showCheckbox: true });
  }

  if (it.variant) return menuOption(it);

  return menuOption({
    variant: it.hover ? 'data-hover' : 'data',
    id: it.id,
    label: it.label,
    secondary: it.secondary,
    showSecondary: Boolean(it.secondary),
    showCheckbox: it.checkbox !== false,
    checked: Boolean(it.checked),
    showIcon: Boolean(it.icon || it.iconId),
    iconId: it.iconId || 'DT-dataTypeNumber',
    showArrow: Boolean(it.arrow),
  });
}

export function createPopupMenu(opts = {}) {
  const {
    heading = '',
    showHeadingArrow = false,
    showSearch = true,
    searchPlaceholder = 'Search...',
    items = [],
    onApply = () => {},
    onCancel = () => {},
    actionButtons = true,
    confirmLabel = 'Ok',
    cancelLabel = 'Cancel',
    inset = false,
    width: _width,
  } = opts;

  const el = document.createElement('div');
  el.className = [
    'popup-menu',
    inset ? 'popup-menu--inset' : '',
  ].filter(Boolean).join(' ');
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'false');
  el.setAttribute('aria-label', heading || 'Menu');
  el.inert = true;

  el.innerHTML = `
    <div class="popup-menu__options">
      ${showSearch ? menuOption({ variant: 'search', placeholder: searchPlaceholder }) : ''}
      ${heading ? menuOption({
        variant: 'heading',
        label: heading,
        showHeadingArrow,
      }) : ''}
      <div class="popup-menu__list">
        ${items.map(itemHtml).join('')}
      </div>
    </div>

    ${actionButtons ? `
      <div class="popup-menu__divider"></div>
      <div class="popup-menu__actions">
        <button type="button" class="za-btn za-btn--secondary popup-menu__cancel">
          <span class="za-btn__label">${escapeAttr(cancelLabel)}</span>
        </button>
        <button type="button" class="za-btn za-btn--primary popup-menu__apply">
          <span class="za-btn__label">${escapeAttr(confirmLabel)}</span>
        </button>
      </div>` : ''}
  `;

  document.body.appendChild(el);

  const searchInput = el.querySelector('.popup-menu__search-input, .ZATextInput');
  const list = el.querySelector('.popup-menu__list');

  searchInput?.addEventListener('input', () => {
    const q = searchInput.value.toLowerCase();
    list.querySelectorAll('.popup-menu__option--data, .popup-menu__item').forEach((row) => {
      const label = row.querySelector('.popup-menu__label, .popup-menu__item-label')?.textContent?.toLowerCase() || '';
      row.style.display = label.includes(q) ? '' : 'none';
    });
  });

  el.querySelector('.popup-menu__apply')?.addEventListener('click', () => {
    const checked = [...list.querySelectorAll('.za-checkbox__input:checked')]
      .map((cb) => cb.closest('[data-id]')?.dataset.id)
      .filter(Boolean);
    onApply(checked);
    close();
  });

  el.querySelector('.popup-menu__cancel')?.addEventListener('click', () => {
    onCancel();
    close();
  });

  function position(anchor) {
    const controlRect = syncMenuToSelectControl(el, anchor);
    const r = controlRect || anchor.getBoundingClientRect();
    const mw = controlRect ? r.width : (el.offsetWidth || (inset ? 200 : 307));
    const mh = el.offsetHeight || 336;
    let left = r.left;
    let top = r.bottom + 4;
    if (left + mw > window.innerWidth - 8) left = r.right - mw;
    if (top + mh > window.innerHeight - 8) top = r.top - mh - 4;
    el.style.left = `${Math.max(8, left)}px`;
    el.style.top = `${Math.max(8, top)}px`;
  }

  let anchor = null;

  bindFocusTrap(el, () => el.classList.contains('is-open'));

  function menuItems() {
    return getFocusable(el).filter((node) =>
      node.matches('.popup-menu__option--interactive, .za-btn, .ZATextInput'),
    );
  }

  el.addEventListener('keydown', (e) => {
    if (!el.classList.contains('is-open')) return;
    if (e.key === ' ' && e.target.matches('input, textarea')) return;
    const items = menuItems();
    const idx = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(idx + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(idx - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      items[items.length - 1]?.focus();
    }
  });

  function open(anchorEl) {
    anchor = anchorEl;
    anchor?.setAttribute('aria-expanded', 'true');
    el.inert = false;
    el.classList.add('is-open');
    requestAnimationFrame(() => {
      position(anchorEl);
      focusFirst(el);
    });
  }

  function close({ restore = true } = {}) {
    el.classList.remove('is-open');
    el.inert = true;
    anchor?.setAttribute('aria-expanded', 'false');
    if (restore) restoreFocus(anchor);
    anchor = null;
  }

  function toggle(anchorEl) {
    el.classList.contains('is-open') ? close({ restore: false }) : open(anchorEl);
  }

  document.addEventListener('click', (e) => {
    if (el.classList.contains('is-open') && !el.contains(e.target) && !anchor?.contains(e.target))
      close({ restore: false });
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && el.classList.contains('is-open')) close();
  });

  return { open, close, toggle, el };
}

/**
 * Simple dropdown / action menu (Menu Options rows).
 *
 * items:
 *   { label, onClick }
 *   { label, iconId | icon, selected, disabled, danger, link, arrow, onClick }
 *   { label, arrow, submenu: items[] | { showSearch, searchPlaceholder, items } }
 *   { heading: 'Section title' }
 *   'divider' | 'line'
 *
 * opts:
 *   { width, heading, showHeadingArrow, showSearch, searchPlaceholder,
 *     inset, compact, align, onOpenChange }
 */
export function createDropdownMenu(items = [], opts = {}) {
  const {
    width: _width,
    heading = '',
    showHeadingArrow = false,
    showSearch = false,
    searchPlaceholder = 'Search',
    compact = false,
    inset = false,
    align = 'end',
    onOpenChange = () => {},
  } = opts;

  const el = document.createElement('div');
  el.className = [
    'popup-menu',
    compact ? 'popup-menu--compact' : '',
    inset ? 'popup-menu--inset' : '',
  ].filter(Boolean).join(' ');
  el.setAttribute('role', 'menu');
  if (heading) el.setAttribute('aria-label', heading);
  el.inert = true;

  el.innerHTML = `
    <div class="popup-menu__options">
      ${showSearch ? menuOption({ variant: 'search', placeholder: searchPlaceholder }) : ''}
      ${heading ? menuOption({ variant: 'heading', label: heading, showHeadingArrow }) : ''}
      <div class="popup-menu__list">
        ${items.map((it, i) => {
          if (it === 'divider' || it === 'line') return menuOption({ variant: 'line' });
          if (it?.heading) {
            return menuOption({ variant: 'heading', label: it.heading });
          }
          if (it.variant === 'link' || it.link) {
            return menuOption({
              variant: it.hover ? 'link-hover' : 'link',
              label: it.label,
              index: i,
            });
          }
          const iconHtml = typeof it.icon === 'string'
            ? it.icon
            : (it.iconId
              ? icon(it.iconId, {
                  size: 16,
                  cls: it.multicolor ? 'za-icon--multicolor' : '',
                })
              : '');
          return menuOption({
            variant: it.hover ? 'data-hover' : 'data',
            label: it.label,
            selected: Boolean(it.selected),
            id: it.id || `dd-${i}`,
            secondary: it.secondary,
            showSecondary: Boolean(it.secondary),
            showCheckbox: Boolean(it.checkbox),
            checked: Boolean(it.checked),
            showIcon: Boolean(iconHtml || it.iconId),
            iconId: it.iconId || 'DT-dataTypeNumber',
            iconHtml,
            showArrow: Boolean(it.arrow || it.submenu),
            hasPopup: Boolean(it.submenu),
            disabled: Boolean(it.disabled),
            danger: Boolean(it.danger),
            actions: Array.isArray(it.actions) ? it.actions : [],
            asButton: !it.checkbox && !it.disabled && !it.actions?.length,
            index: i,
          });
        }).join('')}
      </div>
    </div>`;

  document.body.appendChild(el);

  const searchInput = el.querySelector('.popup-menu__search-input, .ZATextInput');
  const list = el.querySelector('.popup-menu__list') || el.querySelector('.popup-menu__options');

  searchInput?.addEventListener('input', () => {
    const q = searchInput.value.toLowerCase();
    list.querySelectorAll('.popup-menu__option--data[data-index]').forEach((row) => {
      const label = row.querySelector('.popup-menu__label')?.textContent?.toLowerCase() || '';
      row.style.display = label.includes(q) ? '' : 'none';
    });
  });

  let anchor = null;
  let openSubmenu = null;
  let submenuIdx = -1;

  /* Single-select marker — trailing check + aria-current, no hover fill. */
  function setSelected(index) {
    let check = el.querySelector('.popup-menu__check');
    el.querySelectorAll('.popup-menu__option--data[data-index]').forEach((row) => {
      const active = Number(row.dataset.index) === index;
      row.classList.toggle('popup-menu__option--selected', active);
      if (!active) {
        row.removeAttribute('aria-current');
        return;
      }
      row.setAttribute('aria-current', 'true');
      if (!check) {
        check = document.createElement('span');
        check.className = 'popup-menu__check';
        check.setAttribute('aria-hidden', 'true');
        check.innerHTML = TICK_SVG;
      }
      row.insertBefore(check, row.querySelector('.popup-menu__chevron--right'));
    });
  }

  /* Submenu-parent highlight — hover look while a submenu is open. */
  function highlightRow(index) {
    el.querySelectorAll('.popup-menu__option--data[data-index]').forEach((row) => {
      const active = Number(row.dataset.index) === index;
      row.classList.toggle('is-hover', active);
      row.classList.toggle('popup-menu__option--data-hover', active);
    });
  }

  function closeSubmenu() {
    if (!openSubmenu) return;
    const sub = openSubmenu;
    const parentRow = el.querySelector(`[data-index="${submenuIdx}"]`);
    parentRow?.setAttribute('aria-expanded', 'false');
    openSubmenu = null;
    submenuIdx = -1;
    sub.close();
    sub.el.remove();
  }

  function normalizeSubmenu(submenu) {
    if (!submenu) return null;
    if (Array.isArray(submenu)) {
      return { showSearch: true, searchPlaceholder: 'Search', items: submenu };
    }
    return {
      showSearch: submenu.showSearch !== false,
      searchPlaceholder: submenu.searchPlaceholder || 'Search',
      items: submenu.items || [],
      width: submenu.width,
      inset: submenu.inset !== false,
    };
  }

  function openItemSubmenu(idx, row) {
    const item = items[idx];
    const cfg = normalizeSubmenu(item?.submenu);
    if (!cfg || !row) return;

    if (submenuIdx === idx && openSubmenu?.el.classList.contains('is-open')) {
      highlightRow(idx);
      return;
    }

    closeSubmenu();
    highlightRow(idx);

    const childItems = cfg.items.map((it) => {
      if (!it || typeof it === 'string' || it.heading) return it;
      const userClick = it.onClick;
      return {
        ...it,
        onClick: (...args) => {
          userClick?.(...args);
          close();
        },
      };
    });

    let thisMenu = null;
    thisMenu = createDropdownMenu(childItems, {
      showSearch: cfg.showSearch,
      searchPlaceholder: cfg.searchPlaceholder,
      inset: cfg.inset,
      width: cfg.width,
      align: 'start',
      onOpenChange: (isOpen) => {
        if (!isOpen && openSubmenu === thisMenu) {
          openSubmenu = null;
          submenuIdx = -1;
          thisMenu.el.remove();
        }
      },
    });
    openSubmenu = thisMenu;
    submenuIdx = idx;
    row.setAttribute('aria-expanded', 'true');

    /* Position to the right of the parent row; flip left if needed */
    openSubmenu.open(row);
    requestAnimationFrame(() => {
      if (!openSubmenu) return;
      const r = row.getBoundingClientRect();
      const mw = openSubmenu.el.offsetWidth || 240;
      const mh = openSubmenu.el.offsetHeight || 280;
      let left = r.right + 4;
      let top = r.top;
      if (left + mw > window.innerWidth - 8) left = r.left - mw - 4;
      if (top + mh > window.innerHeight - 8) top = Math.max(8, window.innerHeight - mh - 8);
      openSubmenu.el.style.left = `${Math.max(8, left)}px`;
      openSubmenu.el.style.top = `${Math.max(8, top)}px`;
    });
  }

  el.addEventListener('click', (e) => {
    const actionBtn = e.target.closest('[data-action]');
    if (actionBtn && el.contains(actionBtn)) {
      e.stopPropagation();
      const row = actionBtn.closest('[data-index]');
      if (!row || row.classList.contains('popup-menu__option--disabled')) return;
      const idx = Number(row.dataset.index);
      const item = items[idx];
      if (!item || item === 'divider' || item === 'line' || item.heading) return;
      const key = actionBtn.getAttribute('data-action');
      const action = (item.actions || []).find((a, i) => String(a.action || i) === key);
      close();
      action?.onClick?.(item);
      return;
    }

    const row = e.target.closest('[data-index]');
    if (!row || row.classList.contains('popup-menu__option--disabled')) return;
    const idx = Number(row.dataset.index);
    const item = items[idx];
    if (!item || item === 'divider' || item === 'line' || item.heading) return;

    if (item.submenu) {
      e.stopPropagation();
      openItemSubmenu(idx, row);
      return;
    }

    if (item.selected !== undefined || items.some((it) => it?.selected)) {
      setSelected(idx);
    }
    close();
    item.onClick?.();
  });

  el.addEventListener('mouseover', (e) => {
    const row = e.target.closest('[data-index]');
    if (!row || !el.contains(row)) return;
    const idx = Number(row.dataset.index);
    const item = items[idx];
    if (item?.submenu) openItemSubmenu(idx, row);
    else if (openSubmenu) {
      /* Keep submenu while moving within parent; close when hovering non-submenu rows */
      closeSubmenu();
      highlightRow(-1);
    }
  });

  function menuItems() {
    return [...el.querySelectorAll('[role="menuitem"], [role="menuitemcheckbox"]')]
      .filter((row) => row.style.display !== 'none' && row.getAttribute('aria-disabled') !== 'true');
  }

  el.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (openSubmenu) { closeSubmenu(); return; }
      close();
      return;
    }
    if (e.key === ' ' && e.target.matches('input, textarea')) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const row = e.target.closest('[data-index]');
      if (row && !row.classList.contains('popup-menu__option--disabled')) row.click();
      return;
    }
    if (e.key === 'ArrowRight') {
      const row = e.target.closest('[data-index]');
      if (!row) return;
      const idx = Number(row.dataset.index);
      if (items[idx]?.submenu) openItemSubmenu(idx, row);
      return;
    }
    if (e.key === 'ArrowLeft') {
      if (openSubmenu) { e.preventDefault(); closeSubmenu(); }
      return;
    }
    const rows = menuItems();
    if (!rows.length) return;
    const idx = rows.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      rows[(idx + 1) % rows.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      rows[(idx - 1 + rows.length) % rows.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      rows[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      rows[rows.length - 1]?.focus();
    }
  });

  function position(anchorEl) {
    const controlRect = syncMenuToSelectControl(el, anchorEl);
    const r = controlRect || anchorEl.getBoundingClientRect();
    const mw = controlRect ? r.width : (el.offsetWidth || 200);
    const mh = el.offsetHeight || 300;
    let left = controlRect || align === 'start' ? r.left : r.right - mw;
    let top = r.bottom + 4;
    if (left < 8) left = 8;
    if (left + mw > window.innerWidth - 8) left = Math.max(8, window.innerWidth - mw - 8);
    if (top + mh > window.innerHeight - 8) top = r.top - mh - 4;
    el.style.left = `${Math.max(8, left)}px`;
    el.style.top = `${Math.max(8, top)}px`;
  }

  function open(anchorEl) {
    anchor = anchorEl;
    anchor?.setAttribute('aria-expanded', 'true');
    el.inert = false;
    el.classList.add('is-open');
    if (searchInput) searchInput.value = '';
    list.querySelectorAll('.popup-menu__option--data[data-index]').forEach((row) => {
      row.style.display = '';
    });
    onOpenChange(true);
    requestAnimationFrame(() => {
      position(anchorEl);
      (searchInput || menuItems()[0])?.focus();
    });
  }

  function close({ restore = true } = {}) {
    if (!el.classList.contains('is-open')) return;
    closeSubmenu();
    el.classList.remove('is-open');
    el.inert = true;
    anchor?.setAttribute('aria-expanded', 'false');
    if (restore) restoreFocus(anchor);
    anchor = null;
    onOpenChange(false);
  }

  function toggle(anchorEl) {
    el.classList.contains('is-open') ? close({ restore: false }) : open(anchorEl);
  }

  document.addEventListener('click', (e) => {
    if (!el.classList.contains('is-open')) return;
    if (el.contains(e.target) || anchor?.contains(e.target)) return;
    if (openSubmenu?.el.contains(e.target)) return;
    close({ restore: false });
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && el.classList.contains('is-open')) close();
  });

  return { open, close, toggle, setSelected, el };
}

/** @deprecated Use createDropdownMenu — same DS Menu Options rows. */
export function createActionMenu(items = [], opts = {}) {
  return createDropdownMenu(items, opts);
}
