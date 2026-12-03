/* ============================================================
   segmented-control.js — ZA Segmented control
   Staging: ai-design-components/css/segmented-control.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

/**
 * @param {object} opts
 * @param {string} opts.name
 * @param {Array<{ value: string|number, label: string|number }>} opts.options
 * @param {string|number} [opts.value]
 * @param {string} [opts.ariaLabelledby]
 * @param {string} [opts.cls]
 */
export function segmentedControl({
  name,
  options = [],
  value,
  ariaLabelledby = '',
  cls = '',
} = {}) {
  const extra = cls ? ` ${cls}` : '';
  const labelledBy = ariaLabelledby ? ` aria-labelledby="${esc(ariaLabelledby)}"` : '';
  return `
    <div class="za-segmented${extra}" role="radiogroup"${labelledBy}>
      ${options.map((opt) => {
        const checked = String(opt.value) === String(value);
        return `
          <label class="za-segmented__option">
            <input type="radio" name="${esc(name)}" class="za-segmented__input"
                   value="${esc(opt.value)}"${checked ? ' checked' : ''} />
            <span class="za-segmented__label">${esc(String(opt.label))}</span>
          </label>`;
      }).join('')}
    </div>`;
}

/** Sync selected value from a segmented control group. */
export function getSegmentedValue(root, name) {
  const input = root?.querySelector(`.za-segmented input[name="${name}"]:checked`);
  return input?.value ?? null;
}
