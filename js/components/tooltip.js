/* ============================================================
   tooltip.js — ZA Tooltip markup
   css/za-design-system/tooltip.css
   (Overflow truncate tooltips: truncate-tooltip.js)
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

/**
 * @param {object} [opts]
 * @param {'top'|'bottom'|'left'|'right'} [opts.arrow]
 * @param {'start'|'center'|'end'} [opts.position]
 * @param {string} [opts.text]
 * @param {string} [opts.cls]
 */
export function tooltip({
  arrow = 'top',
  position = 'center',
  text = 'Tooltip',
  cls = '',
} = {}) {
  const extra = cls ? ` ${cls}` : '';
  return `
    <div class="za-tooltip za-tooltip--${esc(arrow)} za-tooltip--${esc(position)}${extra}" role="tooltip">
      ${esc(text)}
    </div>`;
}
