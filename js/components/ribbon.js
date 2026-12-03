/* ============================================================
   ribbon.js — ZA ribbon badge helpers
   css/za-design-system/ribbon.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

/**
 * @param {object}  [opts]
 * @param {string}  [opts.label]
 * @param {'corner'|'inline'} [opts.variant]
 * @param {string}  [opts.cls]
 */
export function ribbon({
  label = 'Default',
  variant = 'corner',
  cls = '',
} = {}) {
  const mod = variant === 'inline' ? ' za-ribbon--inline' : '';
  const extra = cls ? ` ${cls}` : '';
  return `
    <span class="za-ribbon${mod}${extra}">
      <span class="za-ribbon__label">${esc(label)}</span>
    </span>`;
}

/**
 * Live Zoho Analytics `.defaultDB` badge (ZDBHome grid + list).
 * Measured: 57×16 outer, Lato 10px/400, pad 1px 8px 1px 16px, #2C66DD fill.
 */
export function defaultRibbonBadge({
  label = 'Default',
  ariaLabel = 'Default',
  inline = false,
} = {}) {
  const mod = inline ? ' za-default-ribbon-badge--inline' : '';
  return `<span class="za-default-ribbon-badge${mod}" role="img" aria-label="${esc(ariaLabel)}"><span class="za-default-ribbon-badge__label">${esc(label)}</span></span>`;
}
