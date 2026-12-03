/* ============================================================
   button.js — ZA Button / Split button markup
   Figma: 2608:4683 · css/za-design-system/button.css
   ============================================================ */

import { CHEVRON } from './input.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

export const BUTTON_UPLOAD_ICON = `
  <svg class="za-btn__icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M4.5 5.25L8 1.5L11.5 5.25" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M8 2V11" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M2 13H14" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
  </svg>`;

export const BUTTON_CARET = CHEVRON;

function a11yAttrs({ ariaLabel, ariaExpanded, ariaHaspopup, ariaPressed, ariaControls } = {}) {
  const parts = [];
  if (ariaLabel) parts.push(`aria-label="${esc(ariaLabel)}"`);
  if (ariaExpanded != null && ariaExpanded !== '') parts.push(`aria-expanded="${esc(String(ariaExpanded))}"`);
  if (ariaHaspopup) parts.push(`aria-haspopup="${esc(ariaHaspopup === true ? 'true' : ariaHaspopup)}"`);
  if (ariaPressed != null && ariaPressed !== '') parts.push(`aria-pressed="${esc(String(ariaPressed))}"`);
  if (ariaControls) parts.push(`aria-controls="${esc(ariaControls)}"`);
  return parts.length ? ` ${parts.join(' ')}` : '';
}

/**
 * @param {object}  [opts]
 * @param {boolean} [opts.primary]
 * @param {boolean} [opts.danger]
 * @param {boolean} [opts.disabled]
 * @param {string}  [opts.label]
 * @param {boolean|string} [opts.icon]  true = upload glyph, string = raw HTML, false = none
 * @param {boolean} [opts.caret]  trailing chevron (dropdown / filter triggers)
 * @param {string}  [opts.id]
 * @param {string}  [opts.cls]
 * @param {string}  [opts.type]
 * @param {string}  [opts.href]  if set, renders <a class="za-btn">
 * @param {string}  [opts.dataTooltip]
 * @param {string}  [opts.ariaLabel]
 * @param {boolean|string} [opts.ariaExpanded]
 * @param {boolean|string} [opts.ariaHaspopup]
 * @param {boolean|string} [opts.ariaPressed]
 * @param {string}  [opts.ariaControls]
 */
export function button({
  primary = true,
  danger = false,
  disabled = false,
  label = 'CTA Button',
  icon = false,
  caret = false,
  id = '',
  cls = '',
  type = 'button',
  href = '',
  dataTooltip = '',
  ariaLabel,
  ariaExpanded,
  ariaHaspopup,
  ariaPressed,
  ariaControls,
} = {}) {
  const variant = danger
    ? 'za-btn--danger'
    : primary
      ? 'za-btn--primary'
      : 'za-btn--secondary';
  const extra = cls ? ` ${cls}` : '';
  const iconHtml = icon === true ? BUTTON_UPLOAD_ICON
    : typeof icon === 'string' ? icon
    : '';
  const caretHtml = caret
    ? `<span class="za-btn__caret" aria-hidden="true">${CHEVRON}</span>`
    : '';
  const labelHtml = label
    ? `<span class="za-btn__label">${esc(label)}</span>`
    : '';
  const idAttr = id ? ` id="${esc(id)}"` : '';
  const tipAttr = dataTooltip ? ` data-tooltip="${esc(dataTooltip)}"` : '';
  const a11y = a11yAttrs({ ariaLabel, ariaExpanded, ariaHaspopup, ariaPressed, ariaControls });

  if (href) {
    return `
      <a href="${esc(href)}" class="za-btn ${variant}${extra}"${idAttr}${a11y}${tipAttr}${disabled ? ' aria-disabled="true" tabindex="-1"' : ''}>
        ${iconHtml}
        ${labelHtml}
        ${caretHtml}
      </a>`;
  }

  return `
    <button type="${esc(type)}" class="za-btn ${variant}${extra}"${idAttr}${a11y}${tipAttr}${disabled ? ' disabled' : ''}>
      ${iconHtml}
      ${labelHtml}
      ${caretHtml}
    </button>`;
}

/**
 * @param {object}  [opts]
 * @param {boolean} [opts.primary]
 * @param {boolean} [opts.disabled]
 * @param {string}  [opts.label]
 * @param {boolean|string} [opts.icon]
 * @param {string}  [opts.id]  on the outer split shell
 * @param {string}  [opts.cls]
 * @param {string}  [opts.toggleAriaLabel]
 */
export function buttonSplit({
  primary = true,
  disabled = false,
  label = 'CTA Button',
  icon = true,
  id = '',
  cls = '',
  toggleAriaLabel = 'More options',
} = {}) {
  const variant = primary ? 'za-btn-split--primary' : 'za-btn-split--secondary';
  const extra = cls ? ` ${cls}` : '';
  const iconHtml = icon === true ? BUTTON_UPLOAD_ICON
    : typeof icon === 'string' ? icon
    : '';
  const idAttr = id ? ` id="${esc(id)}"` : '';

  return `
    <div class="za-btn-split ${variant}${extra}"${idAttr}>
      <button type="button" class="za-btn-split__main"${disabled ? ' disabled' : ''}>
        ${iconHtml}
        <span class="za-btn__label">${esc(label)}</span>
      </button>
      <button type="button" class="za-btn-split__toggle" aria-label="${esc(toggleAriaLabel)}"
              aria-haspopup="menu" aria-expanded="false"${disabled ? ' disabled' : ''}>
        ${CHEVRON}
      </button>
    </div>`;
}
