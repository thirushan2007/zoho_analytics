/* ============================================================
   tag.js — ZA Tag chip markup
   Figma: 5660:6936 · css/za-design-system/tag.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

/**
 * @param {object}  [opts]
 * @param {'enable'|'disabled'|'multiple'|'catalog'} [opts.state]
 * @param {string}  [opts.text]
 * @param {string}  [opts.swatch]  CSS color for --za-tag-swatch
 * @param {string}  [opts.tooltip] floating tip via data-tooltip
 * @param {string}  [opts.ariaLabel]
 * @param {string}  [opts.cls]
 */
export function tag({
  state = 'enable',
  text,
  swatch,
  tooltip,
  ariaLabel,
  cls = '',
} = {}) {
  const label = text ?? (state === 'multiple' ? '+3' : 'Tag Label');
  const showSwatch = state !== 'multiple' && state !== 'catalog';
  const style = swatch ? ` style="--za-tag-swatch: ${esc(swatch)}"` : '';
  const extra = cls ? ` ${cls}` : '';
  const tipAttr = tooltip ? ` data-tooltip="${esc(tooltip)}"` : '';
  const name = ariaLabel || (state === 'multiple' ? `${label} more tags` : '');
  const nameAttr = name ? ` aria-label="${esc(name)}"` : '';
  return `
    <span class="za-tag za-tag--${esc(state)}${extra}"${style}${tipAttr}${nameAttr}>
      ${showSwatch ? `<span class="za-tag__swatch" aria-hidden="true"></span>` : ''}
      <span class="za-tag__label">${esc(label)}</span>
    </span>`;
}
