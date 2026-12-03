/* ============================================================
   toggle.js — ZA Toggle markup
   Figma: 2608:5626 · css/za-design-system/toggle.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

/**
 * @param {object}  [opts]
 * @param {boolean} [opts.checked]
 * @param {boolean} [opts.disabled]
 * @param {boolean} [opts.reverse]  label before control
 * @param {string}  [opts.label]
 * @param {string}  [opts.ariaLabel]  required when label is empty
 * @param {string}  [opts.name]
 * @param {string}  [opts.cls]
 */
export function toggle({
  checked = false,
  disabled = false,
  reverse = false,
  label = '',
  ariaLabel = '',
  name = '',
  cls = '',
} = {}) {
  const extra = cls ? ` ${cls}` : '';
  const nameAttr = name ? ` name="${esc(name)}"` : '';
  const accName = !label ? ` aria-label="${esc(ariaLabel || 'Toggle')}"` : '';
  const input = `<input type="checkbox" class="za-toggle__input" role="switch" aria-checked="${checked ? 'true' : 'false'}"${nameAttr}${accName}${checked ? ' checked' : ''}${disabled ? ' disabled' : ''} />`;
  const track = `<span class="za-toggle__track"><span class="za-toggle__thumb"></span></span>`;
  const labelEl = label ? `<span class="za-toggle__label">${esc(label)}</span>` : '';

  return `
    <label class="za-toggle${reverse ? ' za-toggle--reverse' : ''}${extra}">
      ${reverse ? labelEl : ''}${input}${track}${reverse ? '' : labelEl}
    </label>`;
}
