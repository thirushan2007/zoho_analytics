/* ============================================================
   slider.js — ZA Slider markup
   Figma: 6334:2580 · css/za-design-system/slider.css
   ============================================================ */

import { CHEVRON, CHEVRON_UP } from './input.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

function sliderValueField({ value = 0, disabled = false } = {}) {
  return `
    <div class="za-input-field za-input-field--stepper za-slider__field${disabled ? ' za-input-field--disabled' : ''}">
      <div class="za-input-field__control">
        <input type="text" class="ZATextInput" value="${esc(value)}" aria-label="Slider value"${disabled ? ' disabled' : ''} />
        <div class="za-input-stepper">
          <button type="button" class="za-input-stepper__btn za-input-stepper__btn--up" data-step="up" aria-label="Increase"${disabled ? ' disabled' : ''}>${CHEVRON_UP}</button>
          <button type="button" class="za-input-stepper__btn" data-step="down" aria-label="Decrease"${disabled ? ' disabled' : ''}>${CHEVRON}</button>
        </div>
      </div>
    </div>`;
}

/**
 * @param {object}  [opts]
 * @param {number}  [opts.level]  current value
 * @param {number}  [opts.min]
 * @param {number}  [opts.max]
 * @param {number}  [opts.step]
 * @param {boolean} [opts.disabled]
 * @param {boolean} [opts.showField]
 * @param {string}  [opts.cls]
 * @param {string}  [opts.label]  accessible name for the range input
 * @param {string}  [opts.id]
 */
export function slider({
  level = 0,
  min = 0,
  max = 100,
  step = 25,
  disabled = false,
  showField = true,
  cls = '',
  label = 'Slider',
  id = '',
} = {}) {
  const value = Math.max(min, Math.min(max, Number(level) || min));
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  const extra = cls ? ` ${cls}` : '';
  const idAttr = id ? ` id="${esc(id)}"` : '';
  return `
    <div class="za-slider-group${extra}">
      <div class="za-slider">
        <input type="range" class="za-slider__input"${idAttr} min="${min}" max="${max}" step="${step}"
               value="${value}" style="--za-slider-pct: ${pct}%"${disabled ? ' disabled' : ''}
               aria-label="${esc(label)}" aria-valuemin="${min}" aria-valuemax="${max}" aria-valuenow="${value}" />
        <div class="za-slider__ticks" aria-hidden="true">
          <span class="za-slider__tick"></span><span class="za-slider__tick"></span><span class="za-slider__tick"></span><span class="za-slider__tick"></span><span class="za-slider__tick"></span>
        </div>
      </div>
      ${showField ? sliderValueField({ value, disabled }) : ''}
    </div>`;
}

/** Wire range inputs to keep --za-slider-pct in sync. */
export function initSliders(root = document) {
  root.querySelectorAll('.za-slider__input').forEach((input) => {
    if (input.dataset.sliderReady === 'true') return;
    input.dataset.sliderReady = 'true';
    const sync = () => {
      const min = Number(input.min) || 0;
      const max = Number(input.max) || 100;
      const val = Number(input.value);
      const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
      input.style.setProperty('--za-slider-pct', `${pct}%`);
      input.setAttribute('aria-valuenow', String(val));
      const field = input.closest('.za-slider-group')?.querySelector('.za-slider__field .ZATextInput');
      if (field) field.value = input.value;
    };
    input.addEventListener('input', sync);
  });
}
