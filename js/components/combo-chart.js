/* ============================================================
   combo-chart.js — Combo chart markup (Figma 8530:39916)
   css/za-design-system/combo-chart.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const FRAME = '0 0 670 301';
const W = 670;
const H = 301;

const BAR_STD = [
  [30.67, 86.32, 0, 0],
  [23, 69.05, 0, 17.26],
  [30.67, 51.79, 0, 34.53],
  [14, 34.53, 0, 51.79],
  [23, 17.26, 0, 69.05],
  [7, 0, 0, 86.32],
];

const BAR_AREA = [
  [34, 86.32, 0, 0],
  [26.67, 69.05, 0, 17.26],
  [34, 51.79, 0, 34.53],
  [18, 34.53, 0, 51.79],
  [26.67, 17.26, 0, 69.05],
  [11.33, 0, 0, 86.32],
];

function insetRect([top, right, bottom, left]) {
  const x = (W * left) / 100;
  const y = (H * top) / 100;
  const width = W - (W * left) / 100 - (W * right) / 100;
  const height = H - (H * top) / 100 - (H * bottom) / 100;
  return { x, y, width, height };
}

function barsMarkup(insets) {
  return insets
    .map((inset) => {
      const { x, y, width, height } = insetRect(inset);
      return `<rect class="za-combo-chart__bar" x="${x}" y="${y}" width="${width}" height="${height}" rx="4" ry="4" />`;
    })
    .join('\n        ');
}

const AREA_PATH =
  'M118.536 34.3279L0 102.986V289.735L652.621 286.85V59.6236L523.309 0L391.303 16.2605L255.93 27.1006L118.536 34.3279Z';

const AREA_LINE_PATH =
  'M1.00016 103.998L118.741 35.4739L248.644 28.2894L323.066 22.1266L397.489 15.9638L523.772 1.02634L652.519 60.7304';

const BAR_LINE_POINT_OVERLAY = `
        <path class="za-combo-chart__line" d="M6.37891 46.3154L127.873 22.979L243.401 5.71094L359.728 34.89L475.013 12.231L592.04 29.7847" />
        <circle class="za-combo-chart__point" cx="6.37926" cy="44.9103" r="4.11892" />
        <circle class="za-combo-chart__point" cx="128.481" cy="23.3126" r="4.11892" />
        <circle class="za-combo-chart__point" cx="243.233" cy="6.37905" r="4.11892" />
        <circle class="za-combo-chart__point" cx="357.495" cy="35.1251" r="4.11892" />
        <circle class="za-combo-chart__point" cx="473.161" cy="13.297" r="4.11892" />
        <circle class="za-combo-chart__point" cx="590.233" cy="30.0939" r="4.11892" />`;

const BAR_POINT_ONLY = `
        <circle class="za-combo-chart__point" cx="6.38" cy="44.91" r="4.12" />
        <circle class="za-combo-chart__point" cx="128.48" cy="23.31" r="4.12" />
        <circle class="za-combo-chart__point" cx="243.23" cy="6.38" r="4.12" />
        <circle class="za-combo-chart__point" cx="357.5" cy="35.13" r="4.12" />
        <circle class="za-combo-chart__point" cx="473.16" cy="13.3" r="4.12" />
        <circle class="za-combo-chart__point" cx="590.23" cy="30.09" r="4.12" />`;

/** Bar + bubble overlay positions (Figma 8530:39917) */
const BAR_BUBBLES = [
  { cx: 35, cy: 168, r: 35 },
  { cx: 114, cy: 159, r: 43 },
  { cx: 231, cy: 168, r: 34 },
  { cx: 345, cy: 158, r: 48 },
  { cx: 470, cy: 167, r: 35 },
  { cx: 575, cy: 149, r: 53 },
];

function bubbleMarkup({ cx, cy, r, label = '' }) {
  const text = label
    ? `<text class="za-combo-chart__bubble-text" x="${cx}" y="${cy}">${esc(label)}</text>`
    : '';
  return `<circle class="za-combo-chart__bubble" cx="${cx}" cy="${cy}" r="${r}" />${text}`;
}

function labeledBubblesMarkup() {
  return [
    { cx: 34, cy: 193, r: 25, label: '20.4%' },
    { cx: 91, cy: 127, r: 43, label: '20.4%' },
    { cx: 228, cy: 149, r: 36, label: '20.4%' },
    { cx: 346, cy: 143, r: 49, label: '20.4%' },
    { cx: 551, cy: 122, r: 55, label: '20.4%' },
    { cx: 461, cy: 180, r: 37, label: '20.4%' },
  ]
    .map(bubbleMarkup)
    .join('\n        ');
}

function areaLayersMarkup() {
  return `
      <g transform="translate(9.65 10.26)">
        <path class="za-combo-chart__area" d="${AREA_PATH}" />
        <path class="za-combo-chart__line" d="${AREA_LINE_PATH}" stroke-linecap="round" />
      </g>`;
}

function lineBubbleNoBarMarkup() {
  return `
      <g transform="translate(30 84)">
        <path class="za-combo-chart__line" d="M9.45337 124.488L99.7626 64.2773L211.249 28.7968L307.49 63.2835L405.56 34.9965L503.691 43.8903L601.785 8.38867" />
        <circle class="za-combo-chart__point" cx="8.28642" cy="124.39" r="5" />
        <circle class="za-combo-chart__point" cx="98.4732" cy="65.3782" r="5" />
        <circle class="za-combo-chart__point" cx="210.289" cy="28.3372" r="5" />
        <circle class="za-combo-chart__point" cx="305.48" cy="62.9778" r="5" />
        <circle class="za-combo-chart__point" cx="405.476" cy="35.3372" r="5" />
        <circle class="za-combo-chart__point" cx="504.264" cy="44.3138" r="5" />
        <circle class="za-combo-chart__point" cx="601.596" cy="8.28642" r="5" />
      </g>
      ${labeledBubblesMarkup()}`;
}

const COMBO_PRESETS = {
  '8530:39917': {
    bar: true,
    point: false,
    line: false,
    bubble: true,
    area: false,
    defaultLabel: 'Combo chart, bars with bubble overlay',
    content: `
        ${barsMarkup(BAR_STD)}
        ${BAR_BUBBLES.map((b) => bubbleMarkup(b)).join('\n        ')}`,
  },
  '8530:39932': {
    bar: true,
    point: true,
    line: true,
    bubble: false,
    area: false,
    defaultLabel: 'Combo chart, bars with line and point markers',
    content: `
        ${barsMarkup(BAR_STD)}
        <g transform="translate(36.65 211.57)">
          ${BAR_LINE_POINT_OVERLAY}
        </g>`,
  },
  '8530:39949': {
    bar: true,
    point: true,
    line: false,
    bubble: false,
    area: false,
    defaultLabel: 'Combo chart, bars with point markers',
    content: `
        ${barsMarkup(BAR_STD)}
        <g transform="translate(36.65 187)">
          ${BAR_POINT_ONLY}
        </g>`,
  },
  '8530:39964': {
    bar: true,
    point: true,
    line: true,
    bubble: false,
    area: true,
    defaultLabel: 'Combo chart, bars with area, line, and points',
    content: `
        ${areaLayersMarkup()}
        ${barsMarkup(BAR_AREA)}
        <g transform="translate(36.65 211.57)">
          ${BAR_LINE_POINT_OVERLAY}
        </g>`,
  },
  '8530:39980': {
    bar: false,
    point: true,
    line: true,
    bubble: true,
    area: true,
    defaultLabel: 'Combo chart, area and line with labeled bubbles',
    content: `
        ${areaLayersMarkup()}
        ${lineBubbleNoBarMarkup()}`,
  },
  '8530:40008': {
    bar: false,
    point: true,
    line: true,
    bubble: true,
    area: false,
    defaultLabel: 'Combo chart, line with labeled bubbles',
    content: lineBubbleNoBarMarkup(),
  },
};

export const COMBO_CHART_PRESET_IDS = Object.keys(COMBO_PRESETS);

function boolFlag(value) {
  return value === true || value === 'true' || value === 'True';
}

function resolvePreset({ bar, point, line, bubble, area }) {
  const flags = {
    bar: boolFlag(bar),
    point: boolFlag(point),
    line: boolFlag(line),
    bubble: boolFlag(bubble),
    area: boolFlag(area),
  };
  const match = Object.entries(COMBO_PRESETS).find(([, spec]) =>
    spec.bar === flags.bar &&
    spec.point === flags.point &&
    spec.line === flags.line &&
    spec.bubble === flags.bubble &&
    spec.area === flags.area
  );
  return match ? match[1] : COMBO_PRESETS['8530:39949'];
}

function gradientDefs() {
  return `
      <defs>
        <linearGradient id="za-combo-area-gradient" x1="326.311" y1="289.735" x2="326.311" y2="0" gradientUnits="userSpaceOnUse">
          <stop stop-color="var(--za-combo-chart-area-bottom)" />
          <stop offset="1" stop-color="var(--za-combo-chart-area-top)" />
        </linearGradient>
      </defs>`;
}

/**
 * @param {object} [opts]
 * @param {boolean} [opts.bar]
 * @param {boolean} [opts.point]
 * @param {boolean} [opts.line]
 * @param {boolean} [opts.bubble]
 * @param {boolean} [opts.area]
 * @param {string} [opts.presetId] Figma variant node id (e.g. 8530:39932)
 * @param {string} [opts.ariaLabel]
 * @param {string} [opts.cls]
 */
export function comboChart({
  bar = true,
  point = true,
  line = false,
  bubble = false,
  area = false,
  presetId = '',
  ariaLabel = '',
  cls = '',
} = {}) {
  const spec =
    presetId && COMBO_PRESETS[presetId]
      ? COMBO_PRESETS[presetId]
      : resolvePreset({ bar, point, line, bubble, area });
  const label = ariaLabel || spec.defaultLabel;
  const extra = cls ? ` ${esc(cls)}` : '';
  const needsGradient = spec.area;

  return `
    <figure class="za-combo-chart${extra}" role="img" aria-label="${esc(label)}">
      <svg class="za-combo-chart__svg" viewBox="${FRAME}" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        ${needsGradient ? gradientDefs() : ''}
        ${spec.content}
      </svg>
    </figure>`;
}
