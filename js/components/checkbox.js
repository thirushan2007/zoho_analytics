/* ============================================================
   checkbox.js — ZA Checkbox markup helper
   Figma: Check box (2608:6618) · css/za-design-system/checkbox.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const CHECK_GLYPH = `
  <svg class="za-checkbox__check" viewBox="0 0 8 8" fill="none" aria-hidden="true">
    <path d="M1 4L3 6L7 2" stroke="currentColor" stroke-width="1.4"
          stroke-linecap="round" stroke-linejoin="round" fill="none" />
  </svg>`;

/**
 * @param {object}  [opts]
 * @param {boolean} [opts.checked]
 * @param {boolean} [opts.disabled]
 * @param {string}  [opts.label]   omit for icon-only
 * @param {string}  [opts.ariaLabel]  required when label is empty
 * @param {string}  [opts.name]
 * @param {string}  [opts.id]
 * @param {string}  [opts.value]
 * @param {string}  [opts.cls]
 */
export function checkbox({
  checked = false,
  disabled = false,
  label = '',
  ariaLabel = '',
  name = '',
  id = '',
  value = '',
  cls = '',
} = {}) {
  const extra = cls ? ` ${cls}` : '';
  const nameAttr = name ? ` name="${esc(name)}"` : '';
  const idAttr = id ? ` id="${esc(id)}"` : '';
  const valueAttr = value ? ` value="${esc(value)}"` : '';
  const accName = !label ? ` aria-label="${esc(ariaLabel || 'Select')}"` : '';
  return `
    <label class="za-checkbox${extra}">
      <input type="checkbox" class="za-checkbox__input"${nameAttr}${idAttr}${valueAttr}${accName}${checked ? ' checked' : ''}${disabled ? ' disabled' : ''} />
      <span class="za-checkbox__box">${CHECK_GLYPH}</span>
      ${label ? `<span class="za-checkbox__label">${esc(label)}</span>` : ''}
    </label>`;
}
