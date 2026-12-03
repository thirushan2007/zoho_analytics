/* ============================================================
   radio.js — ZA Radio markup
   Figma: 2608:6600 · css/za-design-system/radio.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

/**
 * @param {object}  [opts]
 * @param {string}  [opts.name]
 * @param {boolean} [opts.checked]
 * @param {boolean} [opts.disabled]
 * @param {string}  [opts.label]
 * @param {string}  [opts.ariaLabel]  required when label is empty
 * @param {string}  [opts.value]
 * @param {string}  [opts.cls]
 */
export function radio({
  name = 'radio',
  checked = false,
  disabled = false,
  label = 'Label',
  ariaLabel = '',
  value = '',
  cls = '',
} = {}) {
  const extra = cls ? ` ${cls}` : '';
  const valueAttr = value ? ` value="${esc(value)}"` : '';
  const accName = !label ? ` aria-label="${esc(ariaLabel || 'Option')}"` : '';
  return `
    <label class="za-radio${extra}">
      <input type="radio" name="${esc(name)}" class="za-radio__input"${valueAttr}${accName}${checked ? ' checked' : ''}${disabled ? ' disabled' : ''} />
      <span class="za-radio__circle"><span class="za-radio__dot"></span></span>
      ${label ? `<span class="za-radio__label">${esc(label)}</span>` : ''}
    </label>`;
}
