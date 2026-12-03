/* ============================================================
   type-card.js — Source / type picker card markup
   Staging: ai-design-components/css/type-card.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

/**
 * @param {object} opts
 * @param {string} opts.id
 * @param {string} opts.name       radio group name
 * @param {string} opts.title
 * @param {string} opts.description
 * @param {string} opts.iconHtml
 * @param {boolean} [opts.checked]
 * @param {string} [opts.cls]
 */
export function typeCard({
  id,
  name,
  title,
  description,
  iconHtml,
  checked = false,
  cls = '',
} = {}) {
  const extra = cls ? ` ${cls}` : '';
  return `
    <label class="za-type-card${checked ? ' is-selected' : ''}${extra}" data-type-card="${esc(id)}">
      <span class="za-type-card__radio">
        <span class="za-radio">
          <input type="radio" name="${esc(name)}" class="za-radio__input" value="${esc(id)}"
                 aria-label="${esc(title)}"${checked ? ' checked' : ''} />
          <span class="za-radio__circle"><span class="za-radio__dot"></span></span>
        </span>
      </span>
      <span class="za-type-card__icon" aria-hidden="true">${iconHtml}</span>
      <span class="za-type-card__title">${esc(title)}</span>
      <span class="za-type-card__desc">${esc(description)}</span>
    </label>`;
}

/**
 * @param {object} opts
 * @param {string} opts.name
 * @param {string} [opts.ariaLabel]
 * @param {number} [opts.columns]
 * @param {boolean} [opts.dense]  shorter tiles for 2×2 grids (4 options)
 * @param {Array<object>} opts.items  { id, title, description, iconHtml, checked? }
 * @param {string} [opts.cls]
 */
export function typeCardGrid({
  name,
  ariaLabel = 'Options',
  columns = 2,
  dense = false,
  items = [],
  cls = '',
} = {}) {
  const extra = cls ? ` ${cls}` : '';
  const colMod = columns === 2 ? ' za-type-card-grid--cols-2' : '';
  const denseMod = dense ? ' za-type-card-grid--dense' : '';
  return `
    <div class="za-type-card-grid${colMod}${denseMod}${extra}" role="radiogroup" aria-label="${esc(ariaLabel)}">
      ${items.map((item) => typeCard({ ...item, name })).join('')}
    </div>`;
}

/** Sync `.is-selected` on type cards after radio change. */
export function wireTypeCardGrid(scope, groupName) {
  scope?.addEventListener('change', (event) => {
    const input = event.target.closest(`input[name="${groupName}"]`);
    if (!input) return;
    scope.querySelectorAll('.za-type-card').forEach((card) => {
      card.classList.toggle('is-selected', card.dataset.typeCard === input.value);
    });
  });
}
