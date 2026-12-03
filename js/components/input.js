/* ============================================================
   input.js — ZA Input field markup helpers
   Figma: Input (1512:1567) · css/za-design-system/input.css
   ============================================================ */

import { icon } from '../icons.js';
import { nextId } from './a11y.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

/* Same unfilled stroke caret as pages/components.js (Input / Select / Split) */
export const CHEVRON = `
  <svg width="8" height="4" viewBox="0 0 8 4" fill="none" aria-hidden="true">
    <path d="M0.5 0.5L4 3.5L7.5 0.5" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

export const CHEVRON_UP = `
  <svg width="8" height="4" viewBox="0 0 8 4" fill="none" aria-hidden="true">
    <path d="M0.5 3.5L4 0.5L7.5 3.5" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

/**
 * @param {object}  [opts]
 * @param {'text'|'search'|'select'} [opts.variant]
 * @param {string}  [opts.value]
 * @param {string}  [opts.placeholder]
 * @param {string}  [opts.label]       accessible name (aria-label)
 * @param {string}  [opts.name]
 * @param {string}  [opts.id]
 * @param {string}  [opts.cls]         extra classes on .za-input-field
 * @param {boolean} [opts.disabled]
 * @param {boolean} [opts.error]
 * @param {string}  [opts.errorText]
 * @param {boolean} [opts.readonly]
 */
export function inputField({
  variant = 'text',
  value = '',
  placeholder = '',
  label = '',
  name = '',
  id = '',
  cls = '',
  disabled = false,
  error = false,
  errorText = 'Input text',
  readonly = false,
} = {}) {
  const type = variant === 'search' ? 'search' : 'text';
  const variantCls = variant === 'text' ? '' : ` za-input-field--${variant}`;
  const hasSearchValue = variant === 'search' && String(value || '').length > 0;
  const stateCls = `${error ? ' za-input-field--error' : ''}${disabled ? ' za-input-field--disabled' : ''}${hasSearchValue ? ' has-value' : ''}`;
  const extra = cls ? ` ${cls}` : '';
  const nameAttr = name ? ` name="${esc(name)}"` : '';
  const idAttr = id ? ` id="${esc(id)}"` : '';
  const phAttr = placeholder ? ` placeholder="${esc(placeholder)}"` : '';
  const accessibleName = label || placeholder || (variant === 'search' ? 'Search' : variant === 'select' ? 'Select' : '');
  const labelAttr = accessibleName ? ` aria-label="${esc(accessibleName)}"` : '';
  const valueAttr = value ? ` value="${esc(value)}"` : '';
  const disabledAttr = disabled ? ' disabled' : '';
  const readonlyAttr = readonly || variant === 'select' ? ' readonly' : '';
  const errorId = error ? (id ? `${id}-error` : nextId('za-input-error')) : '';
  const invalidAttr = error ? ' aria-invalid="true"' : '';
  const describedAttr = errorId ? ` aria-describedby="${esc(errorId)}"` : '';
  const comboAttr = variant === 'select' ? ' role="combobox" aria-haspopup="listbox" aria-expanded="false"' : '';
  const inputCls = `ZATextInput${error ? ' ZAErrorField' : ''}`;

  let affix = '';
  if (variant === 'search') {
    affix = `
      <button type="button" class="za-input-affix za-input-affix--search" aria-label="Search" tabindex="-1"${hasSearchValue ? ' hidden' : ''}${disabledAttr}>
        ${icon('ZA-search', { size: 16 })}
      </button>
      <button type="button" class="za-input-affix za-input-affix--clear" aria-label="Clear" tabindex="-1"${hasSearchValue ? '' : ' hidden'}${disabledAttr}>
        ${icon('ZR-close', { size: 10 })}
      </button>`;
  } else if (variant === 'select') {
    affix = `
      <button type="button" class="za-input-affix" aria-label="Open"${disabledAttr}>
        ${CHEVRON}
      </button>`;
  }

  return `
    <div class="za-input-field${variantCls}${stateCls}${extra}">
      <div class="za-input-field__control">
        <input type="${type}" class="${inputCls}"${nameAttr}${idAttr}${phAttr}${labelAttr}${valueAttr}${disabledAttr}${readonlyAttr}${invalidAttr}${describedAttr}${comboAttr} />
        ${affix}
      </div>
      ${error ? `<span class="ZAErrormsg" id="${esc(errorId)}">${esc(errorText)}</span>` : ''}
    </div>`;
}

export function searchField(opts = {}) {
  return inputField({ ...opts, variant: 'search' });
}

export function selectField(opts = {}) {
  return inputField({ ...opts, variant: 'select', readonly: true });
}

export function textField(opts = {}) {
  return inputField({ ...opts, variant: 'text' });
}

/**
 * Number / stepper input (Right Options = Up Down Arrow).
 * @param {object}  [opts]
 * @param {string}  [opts.value]
 * @param {string}  [opts.label]
 * @param {string}  [opts.name]
 * @param {string}  [opts.id]
 * @param {string}  [opts.cls]
 * @param {boolean} [opts.disabled]
 * @param {boolean} [opts.error]
 * @param {string}  [opts.errorText]
 * @param {number}  [opts.min]
 * @param {number}  [opts.max]
 * @param {number}  [opts.step]
 */
export function stepperField({
  value = '',
  label = 'Number input',
  name = '',
  id = '',
  cls = '',
  disabled = false,
  error = false,
  errorText = 'Input text',
  min,
  max,
  step = 1,
} = {}) {
  const stateCls = `${error ? ' za-input-field--error' : ''}${disabled ? ' za-input-field--disabled' : ''}`;
  const extra = cls ? ` ${cls}` : '';
  const nameAttr = name ? ` name="${esc(name)}"` : '';
  const idAttr = id ? ` id="${esc(id)}"` : '';
  const labelAttr = label ? ` aria-label="${esc(label)}"` : '';
  const valueAttr = value !== '' && value != null ? ` value="${esc(value)}"` : '';
  const disabledAttr = disabled ? ' disabled' : '';
  const minAttr = min != null ? ` min="${esc(min)}"` : '';
  const maxAttr = max != null ? ` max="${esc(max)}"` : '';
  const stepAttr = step != null ? ` step="${esc(step)}"` : '';
  const errorId = error ? (id ? `${id}-error` : nextId('za-stepper-error')) : '';
  const invalidAttr = error ? ' aria-invalid="true"' : '';
  const describedAttr = errorId ? ` aria-describedby="${esc(errorId)}"` : '';
  const inputCls = `ZATextInput${error ? ' ZAErrorField' : ''}`;

  return `
    <div class="za-input-field za-input-field--stepper${stateCls}${extra}">
      <div class="za-input-field__control">
        <input type="number" class="${inputCls}"${nameAttr}${idAttr}${labelAttr}${valueAttr}${minAttr}${maxAttr}${stepAttr}${disabledAttr}${invalidAttr}${describedAttr} />
        <div class="za-input-stepper">
          <button type="button" class="za-input-stepper__btn za-input-stepper__btn--up"
                  data-step="up" aria-label="Increase"${disabledAttr}>${CHEVRON_UP}</button>
          <button type="button" class="za-input-stepper__btn"
                  data-step="down" aria-label="Decrease"${disabledAttr}>${CHEVRON}</button>
        </div>
      </div>
      ${error ? `<span class="ZAErrormsg" id="${esc(errorId)}">${esc(errorText)}</span>` : ''}
    </div>`;
}

/** Wire stepper up/down buttons inside a root (idempotent per root). */
/**
 * Label + control wrapper — stacked (default) or inline layout.
 * @param {object}  [opts]
 * @param {string}  [opts.label]
 * @param {string}  [opts.for]       id of the control (htmlFor)
 * @param {'stacked'|'inline'} [opts.layout]
 * @param {boolean} [opts.bold]
 * @param {string}  [opts.control]   pre-rendered control HTML
 * @param {string}  [opts.cls]
 */
export function fieldGroup({
  label = '',
  for: htmlFor = '',
  layout = 'stacked',
  bold = false,
  control = '',
  cls = '',
} = {}) {
  const layoutCls = layout === 'inline' ? ' za-field--inline' : '';
  const labelCls = bold ? ' za-input-label--bold' : '';
  const extra = cls ? ` ${cls}` : '';
  const forAttr = htmlFor ? ` for="${esc(htmlFor)}"` : '';
  return `
    <div class="za-field${layoutCls}${extra}">
      <label class="za-input-label${labelCls}"${forAttr}>${esc(label)}</label>
      ${control}
    </div>`;
}

/**
 * Search field behavior (DS):
 * empty → search icon · has text → clear icon only (never both).
 * Hides the native WebKit clear so it cannot stack with ZA-search.
 * Safe to call once globally; also syncs newly added fields on interaction.
 */
export function initSearchFields(root = document) {
  const syncField = (field) => {
    if (!field?.classList?.contains('za-input-field--search')) return;
    const input = field.querySelector('.ZATextInput');
    if (!input) return;
    const hasValue = String(input.value || '').length > 0;
    field.classList.toggle('has-value', hasValue);
    const searchBtn = field.querySelector('.za-input-affix--search');
    const clearBtn = field.querySelector('.za-input-affix--clear');
    if (searchBtn) searchBtn.hidden = hasValue;
    if (clearBtn) clearBtn.hidden = !hasValue;
  };

  const scope = root.querySelectorAll ? root : document;
  scope.querySelectorAll?.('.za-input-field--search').forEach(syncField);

  if (document.documentElement.dataset.zaSearchInit === '1') return;
  document.documentElement.dataset.zaSearchInit = '1';

  document.addEventListener('input', (e) => {
    const input = e.target?.closest?.('.za-input-field--search .ZATextInput');
    if (!input) return;
    syncField(input.closest('.za-input-field--search'));
  });

  document.addEventListener('click', (e) => {
    const clearBtn = e.target?.closest?.('.za-input-affix--clear');
    if (!clearBtn) return;
    const field = clearBtn.closest('.za-input-field--search');
    const input = field?.querySelector('.ZATextInput');
    if (!input || input.disabled) return;
    e.preventDefault();
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
    syncField(field);
  });
}

export function initSteppers(root = document) {
  root.querySelectorAll('.za-input-field--stepper').forEach((field) => {
    if (field.dataset.stepperBound === '1') return;
    field.dataset.stepperBound = '1';
    const input = field.querySelector('input');
    if (!input) return;
    field.querySelectorAll('.za-input-stepper__btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (input.disabled) return;
        const dir = btn.dataset.step === 'up' ? 1 : -1;
        const step = Number(input.step) || 1;
        const min = input.min === '' ? -Infinity : Number(input.min);
        const max = input.max === '' ? Infinity : Number(input.max);
        const next = Math.min(max, Math.max(min, (Number(input.value) || 0) + dir * step));
        input.value = String(next);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });
  });
}
