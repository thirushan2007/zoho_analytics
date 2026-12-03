/* ============================================================
   card.js — ZA Card markup helper
   Figma: Cards (847:380) · css/za-design-system/card.css
   ============================================================ */

import { icon } from '../icons.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const CARD_CHECK_OFF = `
  <svg class="za-card__check-off" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="8" cy="8" r="7.25" stroke="currentColor" stroke-width="1.2"/>
    <path d="M4.5 8.4L6.7 10.6L11.5 5.5" stroke="currentColor" stroke-width="1.4"
          stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  </svg>`;

const CARD_CHECK_ON = `
  <svg class="za-card__check-on" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="8" cy="8" r="8" fill="var(--za-brand-primary)"/>
    <path d="M4.5 8.4L6.7 10.6L11.5 5.5" stroke="white" stroke-width="1.4"
          stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  </svg>`;

const OPEN_VIEW_ICON = `
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <rect x="1.5" y="4.5" width="9" height="9" rx="1.5" stroke="currentColor"/>
    <rect x="5.5" y="1.5" width="9" height="9" rx="1.5" stroke="currentColor"/>
  </svg>`;

/**
 * @param {object}  [opts]
 * @param {'default'|'hover'|'selected'} [opts.state]
 * @param {string}  [opts.title]
 * @param {string}  [opts.description]
 * @param {string}  [opts.additional]
 * @param {string}  [opts.media]
 * @param {boolean} [opts.showCheck]
 * @param {boolean} [opts.showFav]
 * @param {boolean} [opts.showMore]
 * @param {boolean} [opts.showOpen]
 * @param {boolean} [opts.favorited]
 * @param {string}  [opts.ribbon]
 * @param {string}  [opts.cls]
 * @param {string}  [opts.id]
 */
export function card({
  state = 'default',
  title = 'Card Title',
  description = 'Last modified 08 May 2024',
  additional = 'Shared by: account@zohoanalytics.com',
  media = 'Report/Dashboard Image',
  showCheck = true,
  showFav = true,
  showMore = true,
  showOpen = false,
  favorited = false,
  ribbon = '',
  cls = '',
  id = '',
} = {}) {
  const mod = state === 'hover' ? ' za-card--hover'
    : state === 'selected' ? ' za-card--selected'
    : '';
  const extra = cls ? ` ${cls}` : '';
  const idAttr = id ? ` data-card-id="${esc(id)}"` : '';
  const titleId = id ? `za-card-title-${esc(id)}` : '';
  const selected = state === 'selected';
  const check = showCheck
    ? `<button type="button" class="za-card__check" aria-label="Select ${esc(title)}" aria-pressed="${selected ? 'true' : 'false'}">${CARD_CHECK_OFF}${CARD_CHECK_ON}</button>`
    : '';
  const fav = showFav
    ? `<button type="button" class="za-card__fav${favorited ? ' is-favorited' : ''}" aria-label="Favorite" aria-pressed="${favorited ? 'true' : 'false'}">${icon('ZR-fav', { size: 16 })}</button>`
    : '';
  const more = showMore
    ? `<button type="button" class="za-card__more" aria-label="More options">${icon('ZR-more', { size: 16 })}</button>`
    : '';
  const openBtn = showOpen
    ? `<button type="button" class="za-card__open" data-tooltip="Open" aria-label="Open">${OPEN_VIEW_ICON}</button>`
    : '';
  const ribbonEl = ribbon
    ? `<span class="za-ribbon"><span class="za-ribbon__label">${esc(ribbon)}</span></span>`
    : '';
  const actions = `${check}${fav}${more}${openBtn}`;

  return `
    <article class="za-card${mod}${extra}" data-card-state="${esc(state)}"${idAttr}${titleId ? ` aria-labelledby="${titleId}"` : ''}>
      ${ribbonEl}
      <header class="za-card__header">
        <div class="za-card__heading">
          <h3 class="za-card__title za-truncate"${titleId ? ` id="${titleId}"` : ''} data-tooltip="${esc(title)}">${esc(title)}</h3>
          <p class="za-card__meta za-truncate" data-tooltip="${esc(description)}">${esc(description)}</p>
        </div>
        ${actions ? `<div class="za-card__actions">${actions}</div>` : ''}
      </header>
      <div class="za-card__media">${media}</div>
      ${additional ? `<p class="za-card__footer za-truncate" data-tooltip="${esc(additional)}">${esc(additional)}</p>` : ''}
    </article>`;
}
