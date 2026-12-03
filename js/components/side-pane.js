/* ============================================================
   side-pane.js — Side pane listing (Figma 6998:52849)
   ------------------------------------------------------------
   Props (Figma):
     Show Heading · Show Search bar · Text · Sub Nav (slot)

   Sub Nav layouts:
     Tree     — 7000:72552  heading + search + collapsible sections
     Grouped  — 7000:72576  flat items + Menu Options · Line dividers
     Category — 7000:72600  heading + flat items + one divider

   Usage:
     import { sidePane, initSidePane } from './components/side-pane.js';
     el.innerHTML = sidePane({ title, showHeading, showSearch, nav });
     initSidePane(el);
   ============================================================ */

import { CHEVRON, searchField } from './input.js';
import { menuOption } from './popup-menu.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

/**
 * @typedef {object} SidePaneItem
 * @property {string}  [id]
 * @property {string}  label
 * @property {string}  [description]  Optional secondary line under the label
 * @property {string}  [cls]          Extra classes on the item button
 * @property {string}  [labelCls]     Extra classes on the primary label
 * @property {string}  [descriptionCls] Extra classes on the secondary line
 * @property {boolean} [selected]  Secondary text · Select
 * @property {boolean} [hover]     Secondary text · Hover (static showcase)
 */

/**
 * @typedef {object} SidePaneSection
 * @property {string}  [id]
 * @property {string}  label
 * @property {boolean} [expanded]
 * @property {boolean} [showArrow]
 * @property {boolean} [hover]
 * @property {SidePaneItem[]} [items]
 */

/**
 * @typedef {SidePaneItem & { type?: 'item' } | (SidePaneSection & { type: 'section' }) | { type: 'divider' } | 'divider' | 'line'} SidePaneNavEntry
 */

function slug(label, fallback) {
  const s = String(label || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return s || fallback;
}

function isDivider(entry) {
  return entry === 'divider' || entry === 'line' || entry?.type === 'divider';
}

function isSection(entry) {
  return entry?.type === 'section' || Array.isArray(entry?.items);
}

/**
 * @param {SidePaneItem} item
 * @param {number} [index]
 */
function sidePaneItem(item, index = 0) {
  const id = item.id || slug(item.label, `item-${index}`);
  const selected = item.selected ? ' is-selected' : '';
  const hover = !item.selected && item.hover ? ' is-hover' : '';
  const stacked = item.description ? ' za-side-pane__item--stacked' : '';
  const extra = item.cls ? ` ${item.cls}` : '';
  const labelCls = item.labelCls ? ` ${item.labelCls}` : '';
  const descCls = item.descriptionCls ? ` ${item.descriptionCls}` : '';
  const desc = item.description
    ? `<span class="za-side-pane__item-desc${descCls}">${esc(item.description)}</span>`
    : '';
  return `
    <button type="button"
            class="za-side-pane__item${selected}${hover}${stacked}${extra}"
            data-side-pane-item="${esc(id)}"
            aria-current="${item.selected ? 'page' : 'false'}">
      <span class="za-side-pane__item-label${labelCls}">${esc(item.label)}</span>
      ${desc}
    </button>`;
}

function sidePaneDivider() {
  return `<div class="za-side-pane__divider">${menuOption({ variant: 'line' })}</div>`;
}

/**
 * @param {SidePaneSection} section
 * @param {number} index
 */
function sidePaneSection(section, index) {
  const id = section.id || slug(section.label, `section-${index}`);
  const hasItems = Array.isArray(section.items) && section.items.length > 0;
  const expanded = hasItems && section.expanded !== false;
  const showArrow = section.showArrow !== false;
  const hover = section.hover ? ' is-hover' : '';
  const stateCls = hasItems
    ? (expanded ? ' is-expanded' : ' is-collapsed')
    : ' is-collapsed';

  const itemsId = `za-side-pane-items-${esc(id)}`;
  const items = hasItems
    ? `<div class="za-side-pane__items" role="group" id="${itemsId}"${expanded ? '' : ' hidden'}>${section.items.map((item, i) => sidePaneItem(item, i)).join('')}</div>`
    : '';

  return `
    <div class="za-side-pane__section${stateCls}" data-side-pane-section="${esc(id)}">
      <button type="button"
              class="za-side-pane__section-toggle${hover}"
              data-side-pane-toggle
              aria-expanded="${hasItems && expanded ? 'true' : 'false'}"
              ${hasItems ? `aria-controls="${itemsId}"` : ''}
              ${hasItems ? '' : 'aria-disabled="true"'}>
        ${showArrow ? `<span class="za-side-pane__chevron" aria-hidden="true">${CHEVRON}</span>` : ''}
        <span class="za-side-pane__section-label">${esc(section.label)}</span>
      </button>
      ${items}
    </div>`;
}

/**
 * @param {SidePaneNavEntry} entry
 * @param {number} index
 */
function renderNavEntry(entry, index) {
  if (isDivider(entry)) return sidePaneDivider();
  if (isSection(entry)) return sidePaneSection(entry, index);
  return sidePaneItem(entry, index);
}

/**
 * Side pane listing markup.
 *
 * @param {object} opts
 * @param {string}  [opts.title]           Figma Text — heading
 * @param {boolean} [opts.showHeading]     Figma Show Heading
 * @param {boolean} [opts.showSearch]      Figma Show Search bar
 * @param {string}  [opts.searchPlaceholder]
 * @param {string}  [opts.searchId]
 * @param {'tree'|'flat'} [opts.layout]    inferred from nav when omitted
 * @param {SidePaneSection[]} [opts.sections]  tree Sub Nav (variant 1)
 * @param {SidePaneNavEntry[]} [opts.nav]      mixed Sub Nav (items / dividers / sections)
 * @param {string}  [opts.navHtml]         raw Sub Nav HTML (overrides nav/sections)
 * @param {string}  [opts.cls]
 */
export function sidePane({
  title = 'Category',
  showHeading = true,
  showSearch = true,
  searchPlaceholder = 'Search',
  searchId = '',
  layout = '',
  sections = [],
  nav = [],
  navHtml = '',
  cls = '',
} = {}) {
  const extra = cls ? ` ${cls}` : '';
  const navEntries = Array.isArray(nav) && nav.length
    ? nav
    : sections.map((section) => ({ type: 'section', ...section }));
  const isTree = layout
    ? layout === 'tree'
    : navEntries.some(isSection);
  const navMod = isTree ? ' za-side-pane__nav--tree' : ' za-side-pane__nav--flat';
  const paneMod = isTree ? ' za-side-pane--tree' : ' za-side-pane--flat';

  const heading = showHeading
    ? `
      <div class="za-side-pane__heading">
        <h2 class="za-side-pane__title">${esc(title)}</h2>
      </div>`
    : '';

  const search = showSearch
    ? `
      <div class="za-side-pane__search">
        ${searchField({
          placeholder: searchPlaceholder,
          label: searchPlaceholder,
          id: searchId,
          cls: 'za-side-pane__search-field',
        })}
      </div>`
    : '';

  const navMarkup = navHtml || navEntries.map(renderNavEntry).join('');

  return `
    <aside class="za-side-pane${paneMod}${extra}" aria-label="${esc(title)}">
      <div class="za-side-pane__inner">
        ${heading}
        ${search}
        <nav class="za-side-pane__nav${navMod}" aria-label="${esc(title)} navigation">
          ${navMarkup}
        </nav>
      </div>
    </aside>`;
}

/**
 * Wire expand/collapse + item selection under `root`.
 * @param {ParentNode} [root]
 * @param {object} [opts]
 * @param {(id: string, el: HTMLElement) => void} [opts.onSelect]
 */
export function initSidePane(root = document, opts = {}) {
  const panes = root.querySelectorAll?.('.za-side-pane') || [];
  panes.forEach((pane) => {
    if (pane.dataset.sidePaneReady === 'true') return;
    pane.dataset.sidePaneReady = 'true';

    pane.addEventListener('click', (e) => {
      const toggle = e.target.closest('[data-side-pane-toggle]');
      if (toggle && pane.contains(toggle)) {
        const section = toggle.closest('.za-side-pane__section');
        if (!section?.querySelector('.za-side-pane__items')) return;
        const collapsed = section.classList.toggle('is-collapsed');
        section.classList.toggle('is-expanded', !collapsed);
        toggle.setAttribute('aria-expanded', String(!collapsed));
        const itemsEl = section.querySelector('.za-side-pane__items');
        if (itemsEl) itemsEl.hidden = collapsed;
        return;
      }

      const item = e.target.closest('[data-side-pane-item]');
      if (item && pane.contains(item)) {
        pane.querySelectorAll('.za-side-pane__item.is-selected').forEach((el) => {
          el.classList.remove('is-selected');
          el.setAttribute('aria-current', 'false');
        });
        item.classList.add('is-selected');
        item.setAttribute('aria-current', 'page');
        opts.onSelect?.(item.dataset.sidePaneItem, item);
      }
    });
  });
}
