/* ============================================================
   tree-panel.js — Shared module panel: search toolbar, folder
   tree with collapsible groups, an optional shortcut card, and
   a footer action.
   Figma: Reports (7000:64573) · Dashboard (7000:64779)
          Data (7000:64330)
   ============================================================ */

import { icon } from '../icons.js';
import { searchField } from './input.js';

/* Despite the names, these two symbols are the boxed tree toggles:
   ZR-folderClose is the "−" box, ZR-folderOpen the "+" box. */
const COLLAPSE_ICON = icon('ZR-folderClose', { size: 15 });
const EXPAND_ICON = icon('ZR-folderOpen', { size: 15 });

const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function treeRow({ icon: id, label, route, sectionId = '', viewTitle = '' }) {
  const routeAttr = route ? ` data-route="${esc(route)}"` : '';
  const sectionAttr = sectionId ? ` data-section-id="${esc(sectionId)}"` : '';
  const titleAttr = viewTitle ? ` data-view-title="${esc(viewTitle)}"` : '';
  /* No title on the row — the floating truncate tooltip on the label
     covers overflow text, shown only when the name is actually
     truncated (caret centered on the label). */
  return `
    <li>
      <button class="tree-row" type="button"${routeAttr}${sectionAttr}${titleAttr}>
        <span class="tree-row__icon">${icon(id, { size: 16, cls: 'za-icon--multicolor' })}</span>
        <span class="tree-row__label" data-truncate-tooltip data-tooltip-align="center">${esc(label)}</span>
      </button>
    </li>`;
}

function treeGroup({ label, items }) {
  return `
    <section class="tree-group">
      <div class="tree-group__header">
        <button class="tree-toggle" type="button"
                aria-expanded="true" aria-label="Collapse ${esc(label)}">
          ${COLLAPSE_ICON}
        </button>
        <span class="tree-group__icon">${icon('ZR-explorer', { size: 16 })}</span>
        <span class="tree-group__label">${esc(label)}</span>
      </div>
      <ul class="tree-group__list">${items.map(treeRow).join('')}</ul>
    </section>`;
}

function shortcut({ icon: id, title, text }) {
  return `
    <button class="panel-shortcut" type="button">
      <span class="panel-shortcut__icon">${icon(id, { size: 24, cls: 'za-icon--multicolor' })}</span>
      <span class="panel-shortcut__body">
        <span class="panel-shortcut__title">${esc(title)}</span>
        <span class="panel-shortcut__text">${esc(text)}</span>
      </span>
    </button>`;
}

/**
 * @param {object}   config
 * @param {string}   config.searchLabel  accessible name for the search field
 * @param {object[]} config.groups       [{ label, items: [{ icon, label }] }]
 * @param {object[]} [config.shortcuts]  [{ icon, title, text }] card above the footer
 * @param {string}   config.cta          footer button text
 * @param {boolean}  [config.viewBy]     show View-by menu trigger (folder icon)
 */
export function render({ searchLabel, groups, shortcuts = [], cta, viewBy = false }) {
  const viewByBtn = viewBy ? `
          <button class="panel-toolbar__btn panel-toolbar__btn--view-by" type="button"
                  data-panel-view-by
                  title="View by Folder" aria-label="View by Folder"
                  aria-haspopup="menu" aria-expanded="false">
            ${icon('ZR-viewByFolderIcon', { size: 16 })}
          </button>` : `
          <button class="panel-toolbar__btn" type="button" title="New folder" aria-label="New folder">
            ${icon('ZR-explorer', { size: 16 })}
          </button>`;

  return `
    <div class="module-panel">
      <div class="module-panel__body">
        <div class="panel-toolbar">
          ${searchField({
            name: 'panel-search',
            placeholder: 'Search',
            label: searchLabel,
            cls: 'panel-search',
          })}

          <button class="panel-toolbar__btn" type="button" title="Favourites" aria-label="Favourites">
            ${icon('ZR-fav', { size: 16 })}
          </button>
          ${viewByBtn}
        </div>

        <div class="panel-tree">${groups.map(treeGroup).join('')}</div>
      </div>

      <div class="module-panel__footer">
        ${shortcuts.length ? `<div class="panel-shortcuts">${shortcuts.map(shortcut).join('')}</div>` : ''}
        <button class="panel-cta" type="button">
          ${icon('ZR-createNew', { size: 16 })}
          <span>${esc(cta)}</span>
        </button>
      </div>
    </div>`;
}

/** Replace tree groups after a view-by change. */
export function refreshPanelTree(groups = []) {
  const treeEl = document.querySelector('#sidebarModule .panel-tree');
  if (!treeEl) return;
  treeEl.innerHTML = groups.map(treeGroup).join('');
}

/** Wire group toggles (call after the markup is in the DOM). */
export function init() {
  const tree = document.querySelector('#sidebarModule .panel-tree');
  if (!tree) return;

  tree.addEventListener('click', (event) => {
    const toggle = event.target.closest('.tree-toggle');
    if (!toggle) return;

    const group = toggle.closest('.tree-group');
    const list = group.querySelector('.tree-group__list');
    const label = group.querySelector('.tree-group__label').textContent;
    const expanded = toggle.getAttribute('aria-expanded') === 'true';

    toggle.setAttribute('aria-expanded', String(!expanded));
    toggle.setAttribute('aria-label', `${expanded ? 'Expand' : 'Collapse'} ${label}`);
    toggle.innerHTML = expanded ? EXPAND_ICON : COLLAPSE_ICON;
    list.hidden = expanded;
  });
}
