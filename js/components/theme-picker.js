/* ============================================================
   theme-picker.js — Theme layout + color swatches (view themes)
   css/za-design-system/theme-picker.css
   ============================================================ */

import { icon } from '../icons.js';
import { colorPicker, bindColorPickerSwatch } from './color-picker.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

/** Pivot theme layout preview symbols (reportsThemes.svg). */
export const THEME_LAYOUT_ICONS = [
  'ZR-pivotPreview',
  'ZA-pivotTheme1',
  'ZA-pivotTheme2',
  'ZA-pivotTheme4',
  'ZA-pivotTheme5',
  'ZA-pivotTheme6',
  'ZA-pivotTheme7',
  'ZA-pivotTheme8',
];

export const THEME_LAYOUT_COUNT = THEME_LAYOUT_ICONS.length;

export const THEME_COLOR_OPTIONS = [
  { id: 'white', color: '#FFFFFF', label: 'White' },
  { id: 'gray', color: '#C4C4C4', label: 'Light gray' },
  { id: 'coral', color: '#E65000', label: 'Coral' },
  { id: 'salmon', color: '#D14D3F', label: 'Salmon' },
  { id: 'gold', color: '#EBB625', label: 'Gold' },
  { id: 'green', color: '#0C8844', label: 'Green' },
  { id: 'teal', color: '#249457', label: 'Teal' },
  { id: 'blue', color: '#2C66DD', label: 'Blue' },
  { id: 'indigo', color: '#1B49A6', label: 'Indigo' },
  { id: 'violet', color: '#3D4653', label: 'Violet' },
  { id: 'charcoal', color: '#313131', label: 'Charcoal' },
];

/** Resolve a theme color swatch id (or custom) to a hex value for layout previews. */
export function getThemeColorHex(colorId = 'green', customColor = '#0C8844') {
  if (colorId === 'custom') return customColor;
  const match = THEME_COLOR_OPTIONS.find((option) => option.id === colorId);
  return match?.color ?? THEME_COLOR_OPTIONS.find((option) => option.id === 'green').color;
}

function layoutOptionHtml(index, selected) {
  const iconId = THEME_LAYOUT_ICONS[index];
  const pressed = index === selected;
  return `
    <button type="button" class="za-theme-layout${pressed ? ' is-selected' : ''}"
            data-theme-layout="${index}" aria-label="Theme layout ${index + 1}"
            aria-pressed="${pressed}">
      ${icon(iconId, { size: 32, cls: 'za-theme-layout__icon za-icon--multicolor' })}
    </button>`;
}

/**
 * @param {object} [opts]
 * @param {number} [opts.selected]
 * @param {string} [opts.color] Theme color swatch id
 * @param {string} [opts.customColor] Hex when color is `custom`
 */
export function themeLayoutPicker({ selected = 3, color = 'green', customColor = '#0C8844' } = {}) {
  const themeColor = getThemeColorHex(color, customColor);
  return `
    <div class="za-theme-layout-picker" role="toolbar" aria-label="Theme layout"
         style="--za-theme-layout-color: ${esc(themeColor)}">
      ${THEME_LAYOUT_ICONS.map((_, i) => layoutOptionHtml(i, selected)).join('')}
    </div>`;
}

function colorSwatchHtml({ id, color, label }, selected) {
  const on = id === selected;
  return `
    <button type="button" class="za-color-picker za-theme-color${on ? ' is-selected' : ''}"
            data-theme-color="${esc(id)}"
            style="--za-color-picker-value: ${esc(color)}"
            aria-label="${esc(label)}" aria-pressed="${on}">
      <span class="za-color-picker__swatch"></span>
    </button>`;
}

/**
 * @param {object} [opts]
 * @param {string} [opts.selected]
 * @param {string} [opts.customColor]
 */
export function themeColorPicker({ selected = 'green', customColor = '#0C8844' } = {}) {
  return `
    <div class="za-theme-color-picker">
      <div class="za-theme-color-picker__swatches" role="toolbar" aria-label="Theme color">
        ${THEME_COLOR_OPTIONS.map((swatch) => colorSwatchHtml(swatch, selected)).join('')}
      </div>
      <div class="za-theme-color-picker__custom${selected === 'custom' ? ' is-selected' : ''}">
        ${colorPicker({
          color: customColor,
          label: 'Custom color',
          cls: `za-theme-color-custom__picker${selected === 'custom' ? ' is-selected' : ''}`,
        })}
        <span class="za-theme-color-picker__custom-label">Custom</span>
      </div>
    </div>`;
}

/**
 * Bind theme preset swatches + custom color picker panel.
 * @param {ParentNode} root
 * @param {object} [opts]
 * @param {string} [opts.selected]
 * @param {string} [opts.customColor]
 * @param {(detail:{color:string, customColor?:string, fromPreset:boolean})=>void} [opts.onChange]
 */
export function initThemeColorPicker(root, {
  selected = 'green',
  customColor = '#0C8844',
  onChange = () => {},
} = {}) {
  if (!root) return null;

  root.querySelectorAll('[data-theme-color]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onChange({
        color: btn.dataset.themeColor || 'green',
        customColor,
        fromPreset: true,
      });
    });
  });

  const customSwatch = root.querySelector('.za-theme-color-custom__picker');
  const customPicker = customSwatch
    ? bindColorPickerSwatch(customSwatch, {
      color: customColor,
      onApply: ({ color }) => {
        onChange({ color: 'custom', customColor: color, fromPreset: false });
      },
    })
    : null;

  return { customPicker };
}
