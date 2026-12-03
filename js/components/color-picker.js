/* ============================================================
   color-picker.js — ZA Color picker swatch + Color Picker panel
   Figma swatch 879:611 · panel set 6718:51471
   css/za-design-system/color-picker.css
   ============================================================ */

import { button } from './button.js';
import { checkbox } from './checkbox.js';
import { textField, selectField } from './input.js';
import { createDropdownMenu } from './popup-menu.js';
import { bindFocusTrap, focusFirst, restoreFocus, nextId } from './a11y.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

/* ── Preset grid (Figma Color prest · 8×10) ───────────────── */
export const COLOR_PICKER_PRESET_COLORS = [
  '#FFFFFF', '#F21816', '#F18217', '#F1B117', '#59C35A', '#2BD7BB', '#00D0EF', '#348EF3', '#C717EF', '#F2186F',
  '#F3F3F3', '#FDF4F4', '#FDF6F4', '#FDF9F4', '#F5FAF5', '#F4FBF9', '#F4FBFD', '#F4F7FE', '#FAF4FD', '#FDF4F5',
  '#E7E7E7', '#FDE7E7', '#FDEDE7', '#FCF2E7', '#EAF5EA', '#E8F8F3', '#E7F7FC', '#E8EEFD', '#F6E7FC', '#FDE7EB',
  '#CBCBCB', '#FACCCC', '#FAD8CC', '#FAE4CC', '#D2E9D1', '#CDF0E7', '#CBEEF9', '#CEDBFA', '#EBCCF9', '#FACCD5',
  '#AAAAAA', '#F8ABAB', '#F7C1AB', '#F7D5AB', '#B5DEB5', '#ACE8DA', '#A9E4F6', '#ADC6F8', '#E0ABF6', '#F8ABBB',
  '#7C7C7C', '#F47D7D', '#F4A57D', '#F3C47D', '#90D191', '#81E0CB', '#7ADAF2', '#84ADF5', '#D47DF2', '#F47D9B',
  '#595959', '#CE1211', '#CE6E11', '#CD9712', '#4BA64C', '#23B79F', '#00B1CC', '#2B78D0', '#AA12CC', '#CE125E',
  '#0C0E11', '#8D0908', '#8C4908', '#8C6608', '#317131', '#147D6C', '#00788B', '#1A508E', '#73098B', '#8D093E',
];

export const COLOR_PICKER_RECENT_COLORS = [
  '#A084DB', '#F21816', '#546ECD', '#00CCB1', '#59C35A',
  '#AC783C', '#F27959', '#E5C178', '#FFBB3E', '#FFC354',
];

export const COLOR_PICKER_PALETTES = [
  { id: 'za-default', label: 'ZA Default', colors: ['#6D90ED', '#33C9B7', '#F27584', '#F69E57', '#F6C95E'] },
  { id: 'za-light',   label: 'ZA Light',   colors: ['#A8BFF5', '#7FDED2', '#F7B0B8', '#FAC89A', '#FAE0A8'] },
  { id: 'za-dark',    label: 'ZA Dark',    colors: ['#3A5FBF', '#1A8F82', '#C44A58', '#C9773A', '#C9A03A'] },
  { id: 'hue',        label: 'Hue',        colors: ['#F21816', '#F18217', '#F1B117', '#59C35A', '#348EF3', '#C717EF'] },
  { id: 'crayola',    label: 'Crayola',    colors: ['#EE204D', '#FF7538', '#FCE883', '#1CAC78', '#1F75FE', '#926EAE'] },
  { id: 'grey',       label: 'Grey',       colors: ['#F3F3F3', '#CBCBCB', '#7C7C7C', '#595959', '#0C0E11'] },
  { id: 'blue',       label: 'Blue',       colors: ['#EAF0FC', '#80A3EB', '#2C66DD', '#1B49A6', '#14377C'] },
];

const PATTERN_GROUPS = [
  {
    label: 'Strips',
    items: [
      'strip-v', 'strip-h', 'strip-d', 'strip-d2', 'strip-dense-v',
      'strip-dense-h', 'strip-wide-v', 'strip-wide-h', 'strip-cross', 'strip-hash',
      'strip-thin-d', 'strip-thin-d2', 'strip-triple',
    ],
  },
  {
    label: 'Dots',
    items: [
      'dot-sm', 'dot-md', 'dot-lg', 'dot-dense', 'dot-sparse',
      'dot-row', 'dot-col', 'dot-diag', 'dot-ring',
    ],
  },
  {
    label: 'Grid',
    items: [
      'grid-fine', 'grid-med', 'grid-coarse', 'grid-brick', 'grid-check',
      'grid-diamond', 'grid-tri', 'grid-weave', 'grid-mesh',
    ],
  },
  {
    label: 'Shapes',
    items: [
      'shape-tri', 'shape-diamond', 'shape-hex', 'shape-circ', 'shape-sq',
      'shape-wave', 'shape-chevron', 'shape-plus', 'shape-x', 'shape-star',
      'shape-arc', 'shape-leaf', 'shape-zig',
    ],
  },
];

const ICON_COLOR = `
  <svg class="za-color-picker-panel__glyph" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <ellipse cx="8" cy="8" rx="8" ry="7.98" fill="#F8981D"/>
    <path d="M16 8A8 8 0 0 1 3.55 1.34L8 8z" fill="#F6E339"/>
    <path d="M16 8A8 8 0 0 1 1.16 3.85L8 8z" fill="#74C94E"/>
    <path d="M16 8A8 8 0 0 1 1.02 11.88L8 8z" fill="#009CEE"/>
    <path d="M14.74 12.26A8 8 0 0 1 8 15.95L8 8z" fill="#953DAF"/>
    <path d="M14.76 3.76A8 8 0 0 1 14.78 12.25L8 8z" fill="#EC3223"/>
  </svg>`;

const ICON_PATTERN = `
  <svg class="za-color-picker-panel__glyph" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M1 1v6M4 1v6M7 1v6" stroke="currentColor" stroke-width="1"/>
    <path d="M9 1h6M9 4h6M9 7h6" stroke="currentColor" stroke-width="1"/>
    <path d="M1 9h6M1 12h6M1 15h6" stroke="currentColor" stroke-width="1"/>
    <path d="M9 9v6M12 9v6M15 9v6" stroke="currentColor" stroke-width="1"/>
  </svg>`;

const ICON_PATTERN_COLOR = `
  <svg class="za-color-picker-panel__glyph" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M1 1v6M4 1v6M7 1v6" stroke="#E22728" stroke-width="1"/>
    <path d="M9 1h6M9 4h6M9 7h6" stroke="#2C66DD" stroke-width="1"/>
    <path d="M1 9h6M1 12h6M1 15h6" stroke="#0C8844" stroke-width="1"/>
    <path d="M9 9v6M12 9v6M15 9v6" stroke="#EBB625" stroke-width="1"/>
  </svg>`;

const ICON_NO_FILL = `
  <svg class="za-color-picker-panel__glyph" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path fill-rule="evenodd" clip-rule="evenodd"
      d="M0 7a7 7 0 1 1 14 0A7 7 0 0 1 0 7Zm3.13 4.58A6 6 0 0 0 11.58 3.13L3.13 11.58Zm7.74-9.16L2.42 10.87A6 6 0 0 1 10.87 2.42Z"
      fill="currentColor"/>
  </svg>`;

const CHEVRON_RIGHT = `
  <svg width="4" height="8" viewBox="0 0 4 8" fill="none" aria-hidden="true">
    <path d="M0.5 0.5L3.5 4L0.5 7.5" stroke="currentColor" stroke-width="1"
          stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

/** Anchor panel to swatch trigger — viewport fixed coords (same model as popup-menu). */
function positionColorPickerPanel(panel, anchor) {
  if (!panel || !anchor) return;
  const gap = 2; /* component-behaviour: 2px below trigger */
  const pad = 8;
  const r = anchor.getBoundingClientRect();
  const dw = panel.offsetWidth || panel.getBoundingClientRect().width || 216;
  const dh = panel.offsetHeight || panel.getBoundingClientRect().height || 388;

  let left = r.left;
  let top = r.bottom + gap;

  if (top + dh > window.innerHeight - pad) {
    top = r.top - dh - gap;
  }

  if (left < pad) left = pad;
  if (left + dw > window.innerWidth - pad) {
    left = Math.max(pad, window.innerWidth - dw - pad);
  }
  if (top < pad) top = pad;
  if (top + dh > window.innerHeight - pad) {
    top = Math.max(pad, window.innerHeight - dh - pad);
  }

  panel.style.left = `${Math.round(left)}px`;
  panel.style.top = `${Math.round(top)}px`;
}

function palettePill(colors = []) {
  const stops = colors.map((c, i) => {
    const start = (i / colors.length) * 100;
    const end = ((i + 1) / colors.length) * 100;
    return `${esc(c)} ${start}% ${end}%`;
  }).join(', ');
  return `<span class="za-color-picker-panel__palette-pill" style="background: linear-gradient(90deg, ${stops})" aria-hidden="true"></span>`;
}

function modeButton(mode, active, label, glyph) {
  const on = mode === active;
  return `
    <button type="button"
            class="za-color-picker-panel__mode${on ? ' is-selected' : ''}"
            data-cp-mode="${esc(mode)}"
            aria-label="${esc(label)}"
            aria-pressed="${on ? 'true' : 'false'}">
      <span class="za-color-picker-panel__mode-icon">${glyph}</span>
      ${on ? '<span class="za-color-picker-panel__mode-line" aria-hidden="true"></span>' : ''}
    </button>`;
}

function colorTabs(selected = 'presets') {
  const tabs = [
    { id: 'presets', label: 'Presets' },
    { id: 'custom', label: 'Custom' },
  ];
  return `
    <div class="za-color-picker-panel__tabs" role="tablist" aria-label="Color source">
      ${tabs.map((t) => {
        const on = t.id === selected;
        return `
          <button type="button" role="tab"
                  class="za-color-picker-panel__tab${on ? ' is-selected' : ''}"
                  data-cp-tab="${esc(t.id)}"
                  aria-selected="${on ? 'true' : 'false'}"
                  tabindex="${on ? '0' : '-1'}">
            <span class="za-color-picker-panel__tab-label">${esc(t.label)}</span>
            ${on ? '<span class="za-color-picker-panel__tab-line" aria-hidden="true"></span>' : ''}
          </button>`;
      }).join('')}
    </div>`;
}

function swatchGrid(colors, { selected = '' } = {}) {
  return `
    <div class="za-color-picker-panel__grid" role="listbox" aria-label="Colors">
      ${colors.map((c, i) => {
        const on = c.toLowerCase() === String(selected).toLowerCase();
        return `
          <button type="button" role="option"
                  class="za-color-picker-panel__swatch${on ? ' is-selected' : ''}"
                  data-cp-color="${esc(c)}"
                  aria-label="${esc(c)}"
                  aria-selected="${on ? 'true' : 'false'}"
                  style="--za-cp-swatch: ${esc(c)}"></button>`;
      }).join('')}
    </div>`;
}

function recentRow(colors = COLOR_PICKER_RECENT_COLORS, selected = '') {
  return `
    <div class="za-color-picker-panel__recent">
      <p class="za-color-picker-panel__recent-label">Recently used Colors</p>
      <div class="za-color-picker-panel__recent-row" role="listbox" aria-label="Recently used colors">
        ${colors.map((c) => {
          const on = c.toLowerCase() === String(selected).toLowerCase();
          return `
            <button type="button" role="option"
                    class="za-color-picker-panel__recent-swatch${on ? ' is-selected' : ''}"
                    data-cp-color="${esc(c)}"
                    aria-label="${esc(c)}"
                    aria-selected="${on ? 'true' : 'false'}"
                    style="--za-cp-swatch: ${esc(c)}"></button>`;
        }).join('')}
      </div>
    </div>`;
}

function paletteMenuMarkup(paletteId = 'za-default') {
  return `
    <div class="za-color-picker-panel__palette-menu" role="presentation">
      ${COLOR_PICKER_PALETTES.map((p) => `
        <button type="button" class="za-color-picker-panel__palette-item${p.id === paletteId ? ' is-selected' : ''}"
                data-cp-palette="${esc(p.id)}">
          ${palettePill(p.colors)}
          <span>${esc(p.label)}</span>
        </button>
      `).join('')}
    </div>`;
}

function paletteTrigger(paletteId = 'za-default') {
  const palette = COLOR_PICKER_PALETTES.find((p) => p.id === paletteId) || COLOR_PICKER_PALETTES[0];
  return `
    <button type="button" class="za-color-picker-panel__palette"
            data-cp-palette-trigger
            aria-haspopup="menu"
            aria-expanded="false"
            aria-label="Color palette, ${esc(palette.label)}">
      <span class="za-color-picker-panel__palette-leading">
        ${palettePill(palette.colors)}
        <span class="za-color-picker-panel__palette-label">${esc(palette.label)}</span>
      </span>
      <span class="za-color-picker-panel__palette-chevron" aria-hidden="true">${CHEVRON_RIGHT}</span>
    </button>`;
}

function paletteBlock(paletteId = 'za-default', paletteOpen = false) {
  return `
    <div class="za-color-picker-panel__palette-wrap">
      ${paletteTrigger(paletteId)}
      ${paletteOpen ? paletteMenuMarkup(paletteId) : ''}
    </div>`;
}

function applyFooter({ applyToLegends = false, id = '' } = {}) {
  return `
    <div class="za-color-picker-panel__footer">
      ${checkbox({
        label: 'Apply this to all Legends',
        checked: applyToLegends,
        id: id || nextId('za-cp-legends'),
        cls: 'za-color-picker-panel__legends',
      })}
    </div>`;
}

function customBody({ color = '#1A50AB', hue = 214, colorTab = 'custom' } = {}) {
  return `
    <div class="za-color-picker-panel__custom">
      <div class="za-color-picker-panel__grid-block">
        ${colorTabs(colorTab)}
      <div class="za-color-picker-panel__sv"
           data-cp-sv
           style="--za-cp-hue: ${esc(String(hue))}deg"
           role="slider"
           aria-label="Saturation and brightness"
           aria-valuetext="${esc(color)}"
           tabindex="0">
        <span class="za-color-picker-panel__sv-thumb" data-cp-sv-thumb style="left: 82%; top: 30%"></span>
      </div>
      </div>
      <div class="za-color-picker-panel__hue-block">
        <label class="za-color-picker-panel__hue-label" for="">Hue</label>
        <input type="range" class="za-color-picker-panel__hue" data-cp-hue
               min="0" max="360" value="${esc(String(hue))}" aria-label="Hue" />
      </div>
      <div class="za-color-picker-panel__hex-row">
        ${selectField({ value: 'HEX', label: 'Color format', cls: 'za-color-picker-panel__format' })}
        ${textField({ value: color, label: 'Hex color', cls: 'za-color-picker-panel__hex' })}
      </div>
    </div>`;
}

function customActions() {
  return `
    <div class="za-color-picker-panel__actions">
      ${button({ label: 'Back', primary: false, cls: 'za-color-picker-panel__back' })}
      ${button({ label: 'Apply', primary: true, cls: 'za-color-picker-panel__apply' })}
    </div>`;
}

function patternBody({ selectedPattern = '' } = {}) {
  return `
    <div class="za-color-picker-panel__patterns">
      ${PATTERN_GROUPS.map((group) => `
        <div class="za-color-picker-panel__pattern-group">
          <p class="za-color-picker-panel__pattern-label">${esc(group.label)}</p>
          <div class="za-color-picker-panel__pattern-row" role="listbox" aria-label="${esc(group.label)} patterns">
            ${group.items.map((id) => {
              const on = id === selectedPattern;
              return `
                <button type="button" role="option"
                        class="za-color-picker-panel__pattern za-color-picker-panel__pattern--${esc(id)}${on ? ' is-selected' : ''}"
                        data-cp-pattern="${esc(id)}"
                        aria-label="${esc(id.replace(/-/g, ' '))}"
                        aria-selected="${on ? 'true' : 'false'}"></button>`;
            }).join('')}
          </div>
        </div>
      `).join('')}
    </div>`;
}

function presetsBody({
  color = '',
  paletteId = 'za-default',
  recent = COLOR_PICKER_RECENT_COLORS,
  colorTab = 'presets',
  paletteOpen = false,
} = {}) {
  return `
    <div class="za-color-picker-panel__presets">
      <div class="za-color-picker-panel__preset-block">
        <div class="za-color-picker-panel__grid-block">
          ${colorTabs(colorTab)}
          ${swatchGrid(COLOR_PICKER_PRESET_COLORS, { selected: color })}
        </div>
        ${paletteBlock(paletteId, paletteOpen)}
      </div>
      ${recentRow(recent, color)}
    </div>`;
}

function patternColorBody({
  color = '',
  paletteId = 'za-default',
  recent = COLOR_PICKER_RECENT_COLORS,
  noFill = false,
  paletteOpen = false,
} = {}) {
  return `
    <div class="za-color-picker-panel__pattern-color">
      <div class="za-color-picker-panel__preset-block">
        <div class="za-color-picker-panel__grid-block">
          <button type="button" class="za-color-picker-panel__no-fill${noFill ? ' is-selected' : ''}"
                  data-cp-no-fill aria-pressed="${noFill ? 'true' : 'false'}">
            ${ICON_NO_FILL}
            <span>No Fill</span>
          </button>
          ${swatchGrid(COLOR_PICKER_PRESET_COLORS, { selected: noFill ? '' : color })}
        </div>
        ${paletteBlock(paletteId, paletteOpen)}
      </div>
      ${recentRow(recent, color)}
    </div>`;
}

/**
 * Color picker swatch trigger (Figma 879:611).
 * @param {object}  [opts]
 * @param {string}  [opts.color]
 * @param {boolean} [opts.disabled]
 * @param {string}  [opts.label]
 * @param {string}  [opts.cls]
 */
export function colorPicker({
  color = '#2C66DD',
  disabled = false,
  label = 'Choose color',
  cls = '',
} = {}) {
  const extra = cls ? ` ${cls}` : '';
  return `
    <button type="button" class="za-color-picker${extra}"
            style="--za-color-picker-value: ${esc(color)}"
            aria-label="${esc(label)}" aria-haspopup="dialog"${disabled ? ' disabled' : ''}>
      <span class="za-color-picker__swatch"></span>
    </button>`;
}

/**
 * Static / live Color Picker panel markup (Figma 6718:51471).
 *
 * @param {object} [opts]
 * @param {'color'|'pattern'|'pattern-color'} [opts.mode]
 * @param {'presets'|'custom'} [opts.colorTab]
 * @param {string}  [opts.color]
 * @param {string}  [opts.paletteId]
 * @param {string[]} [opts.recent]
 * @param {boolean} [opts.applyToLegends]
 * @param {boolean} [opts.paletteOpen]  — showcase: show palette menu open
 * @param {string}  [opts.selectedPattern]
 * @param {boolean} [opts.noFill]
 * @param {number}  [opts.hue]
 * @param {string}  [opts.cls]
 * @param {string}  [opts.id]
 */
export function colorPickerPanel({
  mode = 'color',
  colorTab = 'presets',
  color = '#348EF3',
  paletteId = 'za-default',
  recent = COLOR_PICKER_RECENT_COLORS,
  applyToLegends = false,
  paletteOpen = false,
  selectedPattern = '',
  noFill = false,
  hue = 214,
  cls = '',
  id = '',
} = {}) {
  const extra = cls ? ` ${cls}` : '';
  const idAttr = id ? ` id="${esc(id)}"` : '';
  const showCustom = mode === 'color' && colorTab === 'custom';
  const showPresets = mode === 'color' && colorTab === 'presets';
  const showPattern = mode === 'pattern';
  const showPatternColor = mode === 'pattern-color';

  let body = '';
  if (showCustom) body = customBody({ color, hue, colorTab });
  else if (showPresets) {
    body = presetsBody({ color, paletteId, recent, colorTab, paletteOpen });
  } else if (showPattern) body = patternBody({ selectedPattern });
  else if (showPatternColor) {
    body = patternColorBody({ color, paletteId, recent, noFill, paletteOpen });
  }

  const footer = showCustom
    ? customActions()
    : applyFooter({ applyToLegends });

  const stateMod = showCustom
    ? ' za-color-picker-panel--custom'
    : showPattern
      ? ' za-color-picker-panel--pattern'
      : showPatternColor
        ? ' za-color-picker-panel--pattern-color'
        : ' za-color-picker-panel--presets';

  return `
    <div class="za-color-picker-panel${stateMod}${extra}"
         role="dialog"
         aria-label="Color picker"
         data-cp-mode="${esc(mode)}"
         data-cp-tab="${esc(colorTab)}"${idAttr}>
      <div class="za-color-picker-panel__body">
        <div class="za-color-picker-panel__modes" role="toolbar" aria-label="Picker mode">
          ${modeButton('color', mode, 'Solid color', ICON_COLOR)}
          ${modeButton('pattern', mode, 'Pattern', ICON_PATTERN)}
          ${modeButton('pattern-color', mode, 'Pattern color', ICON_PATTERN_COLOR)}
        </div>
        <div class="za-color-picker-panel__main">
          ${body}
        </div>
      </div>
      ${footer}
    </div>`;
}

/**
 * Interactive Color Picker panel. Appends to body; open from a swatch trigger.
 *
 * @param {object} [opts]
 * @param {string} [opts.color]
 * @param {'color'|'pattern'|'pattern-color'} [opts.mode]
 * @param {'presets'|'custom'} [opts.colorTab]
 * @param {(detail:{color:string, mode:string, pattern?:string, noFill?:boolean, applyToLegends?:boolean, paletteId?:string})=>void} [opts.onChange]
 * @param {(detail)=>void} [opts.onApply]
 */
export function createColorPicker(opts = {}) {
  const state = {
    color: opts.color || '#348EF3',
    mode: opts.mode || 'color',
    colorTab: opts.colorTab || 'presets',
    paletteId: opts.paletteId || 'za-default',
    recent: [...(opts.recent || COLOR_PICKER_RECENT_COLORS)],
    applyToLegends: !!opts.applyToLegends,
    selectedPattern: opts.selectedPattern || '',
    noFill: !!opts.noFill,
    hue: opts.hue ?? 214,
  };

  const onChange = typeof opts.onChange === 'function' ? opts.onChange : () => {};
  const onApply = typeof opts.onApply === 'function' ? opts.onApply : () => {};

  const el = document.createElement('div');
  el.className = 'za-color-picker-panel-host';
  el.inert = true;
  document.body.appendChild(el);

  let anchor = null;
  let paletteMenu = null;

  function emit() {
    onChange({
      color: state.color,
      mode: state.mode,
      colorTab: state.colorTab,
      pattern: state.selectedPattern,
      noFill: state.noFill,
      applyToLegends: state.applyToLegends,
      paletteId: state.paletteId,
    });
  }

  function render() {
    el.innerHTML = colorPickerPanel({
      ...state,
      paletteOpen: false,
    });
    bindPanel();
    if (el.classList.contains('is-open')) {
      requestAnimationFrame(() => reposition());
    }
  }

  function bindPanel() {
    const panel = el.querySelector('.za-color-picker-panel');
    if (!panel) return;

    panel.querySelectorAll('[data-cp-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mode = btn.dataset.cpMode;
        if (state.mode !== 'color') state.colorTab = 'presets';
        render();
        emit();
      });
    });

    panel.querySelectorAll('[data-cp-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.colorTab = btn.dataset.cpTab;
        render();
        emit();
      });
    });

    panel.querySelectorAll('[data-cp-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.color = btn.dataset.cpColor;
        state.noFill = false;
        render();
        emit();
      });
    });

    panel.querySelectorAll('[data-cp-pattern]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedPattern = btn.dataset.cpPattern;
        render();
        emit();
      });
    });

    panel.querySelector('[data-cp-no-fill]')?.addEventListener('click', () => {
      state.noFill = !state.noFill;
      render();
      emit();
    });

    panel.querySelector('.za-color-picker-panel__legends .za-checkbox__input')
      ?.addEventListener('change', (e) => {
        state.applyToLegends = e.target.checked;
        emit();
      });

    panel.querySelector('.za-color-picker-panel__back')?.addEventListener('click', () => {
      state.colorTab = 'presets';
      render();
      emit();
    });

    panel.querySelector('.za-color-picker-panel__apply')?.addEventListener('click', () => {
      const hexInput = panel.querySelector('.za-color-picker-panel__hex .ZATextInput');
      if (hexInput?.value) state.color = hexInput.value.trim();
      onApply({ ...state });
      emit();
      close();
    });

    const hueInput = panel.querySelector('[data-cp-hue]');
    hueInput?.addEventListener('input', () => {
      state.hue = Number(hueInput.value);
      const sv = panel.querySelector('[data-cp-sv]');
      if (sv) sv.style.setProperty('--za-cp-hue', `${state.hue}deg`);
    });

    const trigger = panel.querySelector('[data-cp-palette-trigger]');
    if (trigger) {
      if (!paletteMenu) {
        paletteMenu = createDropdownMenu(
          COLOR_PICKER_PALETTES.map((p) => ({
            id: p.id,
            label: p.label,
            icon: palettePill(p.colors),
            selected: p.id === state.paletteId,
            onClick: () => {
              state.paletteId = p.id;
              render();
              emit();
            },
          })),
          { width: 184, inset: true },
        );
        paletteMenu.el.classList.add('popup-menu--color-picker-palette');
      } else {
        /* refresh selected highlight */
        paletteMenu.el.querySelectorAll('[data-index]').forEach((row, i) => {
          const p = COLOR_PICKER_PALETTES[i];
          const on = p?.id === state.paletteId;
          row.classList.toggle('is-hover', on);
          row.classList.toggle('popup-menu__option--data-hover', on);
        });
      }
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        paletteMenu.toggle(trigger);
      });
    }
  }

  bindFocusTrap(el, () => el.classList.contains('is-open'));

  function reposition() {
    const panel = el.querySelector('.za-color-picker-panel');
    if (panel && anchor && el.classList.contains('is-open')) {
      positionColorPickerPanel(panel, anchor);
    }
  }

  function open(anchorEl) {
    anchor = anchorEl;
    anchor?.setAttribute('aria-expanded', 'true');
    render();
    el.inert = false;
    el.classList.add('is-open');
    requestAnimationFrame(() => {
      reposition();
      requestAnimationFrame(() => {
        reposition();
        focusFirst(el);
      });
    });
  }

  function close({ restore = true } = {}) {
    paletteMenu?.close({ restore: false });
    el.classList.remove('is-open');
    el.inert = true;
    anchor?.setAttribute('aria-expanded', 'false');
    if (restore) restoreFocus(anchor);
  }

  window.addEventListener('resize', reposition);
  window.addEventListener('scroll', reposition, true);

  function toggle(anchorEl) {
    if (el.classList.contains('is-open') && anchor === anchorEl) close();
    else open(anchorEl);
  }

  document.addEventListener('mousedown', (e) => {
    if (!el.classList.contains('is-open')) return;
    if (el.contains(e.target)) return;
    if (paletteMenu?.el?.contains(e.target)) return;
    if (anchor?.contains(e.target)) return;
    close();
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && el.classList.contains('is-open')) close();
  });

  return {
    open,
    close,
    toggle,
    el,
    getState: () => ({ ...state }),
    setColor(c) {
      state.color = c;
      if (el.classList.contains('is-open')) render();
    },
  };
}

function readSwatchColor(swatchEl, fallback = '#348EF3') {
  const inline = swatchEl.style.getPropertyValue('--za-color-picker-value').trim();
  if (inline && !inline.startsWith('var(')) return inline;
  const computed = getComputedStyle(swatchEl).getPropertyValue('--za-color-picker-value').trim();
  return computed || fallback;
}

/**
 * Wire a swatch button to an interactive Color Picker panel.
 * @param {HTMLElement} swatchEl
 * @param {object} [opts]
 * @param {string} [opts.color]
 * @param {(detail:{color:string, swatch:HTMLElement})=>void} [opts.onChange]
 * @param {(detail:{color:string, swatch:HTMLElement})=>void} [opts.onApply]
 */
export function bindColorPickerSwatch(swatchEl, opts = {}) {
  if (!swatchEl || swatchEl.dataset.colorPickerBound === '1') return null;
  swatchEl.dataset.colorPickerBound = '1';

  const fallback = opts.color || '#348EF3';
  const picker = createColorPicker({
    ...opts,
    color: readSwatchColor(swatchEl, fallback),
    onChange: (detail) => {
      swatchEl.style.setProperty('--za-color-picker-value', detail.color);
      opts.onChange?.({ ...detail, swatch: swatchEl });
    },
    onApply: (detail) => {
      swatchEl.style.setProperty('--za-color-picker-value', detail.color);
      opts.onApply?.({ color: detail.color, swatch: swatchEl });
    },
  });

  swatchEl.addEventListener('click', (e) => {
    if (swatchEl.disabled) return;
    e.stopPropagation();
    picker.setColor(readSwatchColor(swatchEl, fallback));
    picker.toggle(swatchEl);
  });

  return picker;
}

/**
 * Bind all eligible color swatches under a root (excludes theme preset swatches).
 * @param {ParentNode} [root]
 * @param {object} [opts]
 * @param {string} [opts.selector]
 */
export function initColorPickers(root = document, opts = {}) {
  const selector = opts.selector
    || '.za-color-picker:not([disabled]):not([data-theme-color])';
  return [...root.querySelectorAll(selector)].map((swatch) => bindColorPickerSwatch(swatch, opts));
}
