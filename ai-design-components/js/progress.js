/* ============================================================
   progress.js — Read-only progress bar markup
   Staging: ai-design-components/css/progress.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

function formatValue(value, max, decimals) {
  if (!Number.isFinite(value)) return '—';
  if (decimals != null) {
    return value.toFixed(decimals);
  }
  if (max === 1) {
    return value.toFixed(3).replace(/0+$/, '').replace(/\.$/, '') || '0';
  }
  return String(value);
}

/**
 * Read-only progress / meter bar.
 *
 * @param {object}  [opts]
 * @param {number}  [opts.value]
 * @param {number}  [opts.max]
 * @param {boolean} [opts.showValue]
 * @param {string}  [opts.valueText]   Override formatted value
 * @param {number|null} [opts.decimals]
 * @param {string}  [opts.label]       Accessible name prefix
 * @param {'default'|'brand'} [opts.variant]
 * @param {boolean} [opts.fixedTrack]  Fixed 160px track (Details KV)
 * @param {string}  [opts.cls]
 */
export function progressBar({
  value = 0,
  max = 1,
  showValue = true,
  valueText = '',
  decimals = null,
  label = 'Progress',
  variant = 'default',
  fixedTrack = false,
  cls = '',
} = {}) {
  const n = Number(value);
  const m = Number(max) || 1;
  const ratio = Number.isFinite(n) ? Math.max(0, Math.min(1, n / m)) : 0;
  const pct = ratio * 100;
  const display = valueText || formatValue(n, m, decimals);
  const variantCls = variant === 'brand' ? ' za-progress--brand' : '';
  const fixedCls = fixedTrack ? ' za-progress--fixed' : '';
  const extra = cls ? ` ${cls}` : '';
  const valueEl = showValue
    ? `<span class="za-progress__value">${esc(display)}</span>`
    : '';

  return `
    <span class="za-progress${variantCls}${fixedCls}${extra}"
          role="meter"
          aria-label="${esc(label)} ${esc(display)}"
          aria-valuemin="0"
          aria-valuemax="${esc(m)}"
          aria-valuenow="${Number.isFinite(n) ? esc(n) : '0'}">
      <span class="za-progress__track">
        <span class="za-progress__fill" style="width: ${pct}%"></span>
      </span>
      ${valueEl}
    </span>`;
}
