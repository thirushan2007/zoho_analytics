/* ============================================================
   widget.js — ZA Widget / KPI card markup
   css/za-design-system/widget.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

export const WIDGET_TABLE_ICON = `
  <svg class="za-widget__icon-glyph" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <rect x="0.625" y="0.625" width="18.75" height="18.75" rx="1" stroke="currentColor" stroke-width="1.25"/>
    <rect x="1.25" y="1.25" width="17.5" height="6.25" fill="currentColor" opacity="0.35"/>
    <path d="M1.25 7.5H18.75M1.25 13.125H18.75M10 7.5V18.75" stroke="currentColor" stroke-width="1.25"/>
  </svg>`;

/**
 * @param {object}  [opts]
 * @param {string}  [opts.type]  teal | purple | orange | indigo | laurel | clay | ceris | cornflower | neutral
 * @param {string}  [opts.title]
 * @param {string}  [opts.description]
 * @param {boolean} [opts.showDescription]
 * @param {boolean} [opts.showIcon]
 * @param {boolean} [opts.showLink]
 * @param {string}  [opts.linkText]
 * @param {string}  [opts.linkHref]
 * @param {string}  [opts.iconHtml]
 * @param {string}  [opts.cls]
 */
export function widget({
  type = 'teal',
  title = '123',
  description = 'Card Name',
  showDescription = true,
  showIcon = true,
  showLink = false,
  linkText = 'View detail',
  linkHref = '#',
  iconHtml = WIDGET_TABLE_ICON,
  cls = '',
} = {}) {
  const extra = cls ? ` ${cls}` : '';
  const acc = [title, showDescription ? description : ''].filter(Boolean).join(', ');
  return `
    <div class="za-widget za-widget--${esc(type)}${extra}" role="group" aria-label="${esc(acc)}">
      <div class="za-widget__copy">
        <p class="za-widget__title">${esc(title)}</p>
        ${showDescription ? `<p class="za-widget__desc">${esc(description)}</p>` : ''}
      </div>
      ${showLink ? `<a class="za-widget__link" href="${esc(linkHref)}">${esc(linkText)}</a>` : ''}
      ${showIcon ? `<div class="za-widget__icon" aria-hidden="true">${iconHtml}</div>` : ''}
    </div>`;
}
