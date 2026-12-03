/* ============================================================
   link.js — ZA Link text markup
   Figma: 2610:3298 · css/za-design-system/link.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

/**
 * @param {object}  [opts]
 * @param {string}  [opts.label]
 * @param {string}  [opts.href]   if set, renders <a>
 * @param {boolean} [opts.hover]  force hover style (showcase)
 * @param {boolean} [opts.disabled]
 * @param {string}  [opts.cls]
 */
export function link({
  label = 'Link Text',
  href = '',
  hover = false,
  disabled = false,
  cls = '',
} = {}) {
  const extra = `${hover ? ' za-link--hover' : ''}${cls ? ` ${cls}` : ''}`;
  const disabledAttr = disabled ? ' aria-disabled="true" disabled' : '';

  if (href) {
    return `<a class="za-link${extra}" href="${esc(href)}"${disabled ? ' aria-disabled="true" tabindex="-1"' : ''}>${esc(label)}</a>`;
  }

  return `<button type="button" class="za-link${extra}"${disabledAttr}>${esc(label)}</button>`;
}

/** Alias used by older showcase code */
export function linkText(opts = {}) {
  return link(opts);
}
