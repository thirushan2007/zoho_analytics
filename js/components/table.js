/* ============================================================
   table.js — ZA Table cell / header markup helpers
   Figma: 6642:9734 · css/za-design-system/table.css
   ============================================================ */

import { icon } from '../icons.js';
import { tag } from './tag.js';
import { status } from './status.js';
import { link } from './link.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

export const TABLE_HELP_ICON = `<span class="za-table__help" aria-hidden="true"><img class="za-icon-img" src="images/za-ds/table-help.svg" alt="" width="16" height="16" /></span>`;
export const TABLE_EXPAND_ICON = `<span class="za-table__glyph" aria-hidden="true"><img class="za-icon-img" src="images/za-ds/table-expand.svg" alt="" width="16" height="16" /></span>`;
export const TABLE_COLLAPSE_ICON = `<span class="za-table__glyph" aria-hidden="true"><img class="za-icon-img" src="images/za-ds/table-collapse.svg" alt="" width="16" height="16" /></span>`;
export const TABLE_DASH_ICON = `<span class="za-table__dash-icon" aria-hidden="true"><span></span><span></span><span></span><span></span></span>`;
const TABLE_AVATAR_ICON = `<svg viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="7" cy="5" r="2.5" stroke="currentColor" stroke-width="1.2"/><path d="M2.5 12c.6-2.2 2.3-3.5 4.5-3.5s3.9 1.3 4.5 3.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>`;

/** DS sort glyph — Ascending = ZR-sortup · Descending / default = ZR-sortdown */
export function tableSortIcon(sortDir = 0) {
  const id = sortDir > 0 ? 'ZR-sortup' : 'ZR-sortdown';
  return icon(id, { size: 12, cls: 'za-table__sort-icon' });
}

/**
 * @param {string} [label]
 * @param {object} [opts]
 * @param {boolean} [opts.help]
 * @param {boolean} [opts.subtle]
 * @param {boolean} [opts.showText]
 * @param {string} [opts.prefix]
 * @param {string} [opts.className]
 * @param {boolean} [opts.sortable]  column-header sort control (Name ↓)
 * @param {number}  [opts.sortDir]   1 = asc · -1 = desc · 0 = unsorted (shows ↓)
 * @param {string}  [opts.sortAttrs] extra attrs on the sort button (data-*, aria-*)
 * @param {string}  [opts.sortTooltip] hover tip (default: Sort by {label})
 */
export function tableTh(label = 'Header', {
  help = true,
  subtle = false,
  showText = true,
  prefix = '',
  className = '',
  sortable = false,
  sortDir = 0,
  sortAttrs = '',
  sortTooltip,
} = {}) {
  const classes = ['za-table__th', subtle ? 'za-table__th--subtle' : '', className].filter(Boolean).join(' ');
  const ariaSort =
    sortDir > 0 ? 'ascending' : sortDir < 0 ? 'descending' : 'none';
  const tip = sortTooltip || `Sort by ${label}`;
  const labelInner = sortable
    ? `<button type="button" class="za-table__th-sort"
            aria-label="${esc(tip)}"
            data-tooltip="${esc(tip)}"
            data-tooltip-anchor=".za-table__sort-icon"
            aria-pressed="${sortDir !== 0 ? 'true' : 'false'}"
            ${sortAttrs}>
         <span class="za-table__th-text">${esc(label)}</span>
         ${tableSortIcon(sortDir)}
       </button>`
    : `<p class="za-table__th-text">${esc(label)}</p>
       ${help ? TABLE_HELP_ICON : ''}`;

  return `
    <div class="${classes}" role="columnheader"${sortable ? ` aria-sort="${ariaSort}"` : ''}>
      ${prefix}
      ${showText ? `
      <div class="za-table__th-inner">
        <div class="za-table__th-label">
          ${labelInner}
        </div>
      </div>` : ''}
    </div>`;
}

export function tableAvatar({ src = 'images/za-ds/table-avatar.png', initials, icon = false } = {}) {
  if (icon) {
    return `<span class="za-table__avatar za-table__avatar--icon" aria-hidden="true">${TABLE_AVATAR_ICON}</span>`;
  }
  if (initials) {
    return `<span class="za-table__avatar za-table__avatar--text" aria-hidden="true">${esc(initials)}</span>`;
  }
  return `<img class="za-table__avatar" src="${esc(src)}" alt="" width="24" height="24" />`;
}

export function tableCellText({ title = 'Text field', description, avatar = false, titleClass = '', className = '', prefix = '' } = {}) {
  const avatarHtml = avatar === true
    ? tableAvatar()
    : avatar
      ? tableAvatar(avatar)
      : '';
  return `
    <div class="za-table__td${className ? ` ${className}` : ''}" role="cell">
      ${prefix}
      ${avatarHtml}
      <div class="za-table__cell-copy">
        <p class="za-table__title${titleClass ? ` ${titleClass}` : ''}">${esc(title)}</p>
        ${description ? `<p class="za-table__desc">${esc(description)}</p>` : ''}
      </div>
    </div>`;
}

export function tableCellTags(tags = []) {
  const items = tags.map((t) => tag(t)).join('');
  return `<div class="za-table__td za-table__td--tags" role="cell">${items}</div>`;
}

export function tableCellActions() {
  const icons = [
    { name: 'copy', src: 'images/za-ds/table-copy.svg', label: 'Copy' },
    { name: 'delete', src: 'images/za-ds/table-delete.svg', label: 'Delete' },
    { name: 'edit', src: 'images/za-ds/table-edit.svg', label: 'Edit' },
    { name: 'options', src: 'images/za-ds/table-options.svg', label: 'Options' },
  ];
  return `
    <div class="za-table__td za-table__td--actions" role="cell">
      ${icons.map((i) => `
        <button type="button" class="za-table__action za-table__action--${i.name}" aria-label="${esc(i.label)}">
          <img class="za-icon-img" src="${esc(i.src)}" alt="" width="16" height="16" />
        </button>`).join('')}
    </div>`;
}

export function tableCellControl(html, { className = 'za-table__td--center-content' } = {}) {
  return `<div class="za-table__td${className ? ` ${className}` : ''}" role="cell">${html}</div>`;
}

export function tableCellIconText({ title = 'Dashboard 1' } = {}) {
  return `
    <div class="za-table__td" role="cell">
      ${TABLE_DASH_ICON}
      <div class="za-table__cell-copy">
        <p class="za-table__title">${esc(title)}</p>
      </div>
    </div>`;
}

export function tableCellBadges(items = []) {
  return `<div class="za-table__td za-table__td--badges" role="cell">${items.map((i) => status(i)).join('')}</div>`;
}

export function tableCellBadgeRow({ text, status: statusOpts }) {
  return `
    <div class="za-table__td za-table__td--badge-row" role="cell">
      <span class="za-table__badge-text">${esc(text)}</span>
      ${status(statusOpts)}
    </div>`;
}

export function tableCellLink({ label = 'Sync Now', href = '#' } = {}) {
  return `<div class="za-table__td" role="cell">${link({ label, href })}</div>`;
}

export function tableCol({ modifier = '', header, cells = [] } = {}) {
  return `
    <div class="za-table__col${modifier ? ` ${modifier}` : ''}" role="rowgroup">
      ${header}
      ${cells.join('')}
    </div>`;
}

/**
 * @param {object} opts
 * @param {string} [opts.cls]
 * @param {string} opts.html  full columns markup
 */
export function table({ cls = '', html = '' } = {}) {
  const extra = cls ? ` ${cls}` : '';
  return `<div class="za-table${extra}" role="table">${html}</div>`;
}
