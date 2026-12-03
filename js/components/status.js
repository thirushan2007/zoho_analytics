/* ============================================================
   status.js — ZA Status pill markup
   css/za-design-system/status.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

export const STATUS_DEFAULTS = {
  success: 'Success',
  failed: 'Failed',
  info: 'Partial Success',
  progress: 'In Progress',
  neutral: '+3',
};

export const STATUS_ICONS = {
  success: 'images/za-ds/status-check.svg',
  failed: 'images/za-ds/status-lock.svg',
  info: 'images/za-ds/status-alert.svg',
  progress: 'images/za-ds/status-shield.svg',
  neutral: 'images/za-ds/status-check.svg',
};

/**
 * @param {object}  [opts]
 * @param {'success'|'failed'|'info'|'progress'|'neutral'} [opts.status]
 * @param {string}  [opts.label]
 * @param {boolean} [opts.showIcon]
 * @param {boolean} [opts.showText]
 * @param {string}  [opts.iconSrc]
 * @param {string}  [opts.cls]
 */
export function status({
  status: kind = 'success',
  label,
  showIcon = true,
  showText = true,
  iconSrc,
  cls = '',
} = {}) {
  const text = label ?? STATUS_DEFAULTS[kind] ?? kind;
  const src = iconSrc ?? STATUS_ICONS[kind] ?? STATUS_ICONS.success;
  const extra = cls ? ` ${cls}` : '';
  const labelAttr = !showText ? ` role="img" aria-label="${esc(text)}"` : '';
  return `
    <span class="za-status za-status--${esc(kind)}${extra}"${labelAttr}>
      ${showIcon ? `<span class="za-status__icon" aria-hidden="true"><img class="za-icon-img" src="${esc(src)}" alt="" width="12" height="12" /></span>` : ''}
      ${showText ? `<span class="za-status__label">${esc(text)}</span>` : ''}
    </span>`;
}
