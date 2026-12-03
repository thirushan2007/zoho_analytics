/* ============================================================
   line-chart.js — Line chart markup (Figma 8530:39881)
   css/za-design-system/line-chart.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const FRAME = '0 0 669 300';

/** @typedef {'line'|'smooth'|'step'} LineChartLineType */

const LINE_LABELS = {
  line: 'Line',
  smooth: 'Smooth Line',
  step: 'Step Line',
};

/** Figma default demo geometry — paths from Design System export */
const LINE_CHART_SPECS = {
  'line-false': {
    viewBox: FRAME,
    defaultLabel: 'Line chart, straight segments, no point markers',
    content: `
      <path class="za-line-chart__line" d="M39.4793 208.156L129.789 147.945L241.275 112.465L337.516 146.951L435.586 118.664L533.717 127.558L631.811 92.0566" />`,
  },
  'line-true': {
    viewBox: FRAME,
    defaultLabel: 'Line chart, straight segments, with point markers',
    content: `
      <g transform="translate(30 84)">
        <path class="za-line-chart__line" d="M9.45337 124.488L99.7626 64.2773L211.249 28.7968L307.49 63.2835L405.56 34.9965L503.691 43.8903L601.785 8.38867" />
        <circle class="za-line-chart__point" cx="8.28642" cy="124.39" r="5" transform="rotate(57.4289 8.28642 124.39)" />
        <circle class="za-line-chart__point" cx="98.4732" cy="65.3782" r="5" transform="rotate(57.4289 98.4732 65.3782)" />
        <circle class="za-line-chart__point" cx="210.289" cy="28.3372" r="5" transform="rotate(57.4289 210.289 28.3372)" />
        <circle class="za-line-chart__point" cx="305.481" cy="62.9778" r="5" transform="rotate(57.4289 305.481 62.9778)" />
        <circle class="za-line-chart__point" cx="405.476" cy="35.3372" r="5" transform="rotate(57.4289 405.476 35.3372)" />
        <circle class="za-line-chart__point" cx="504.264" cy="44.3138" r="5" transform="rotate(57.4289 504.264 44.3138)" />
        <circle class="za-line-chart__point" cx="601.596" cy="8.28642" r="5" transform="rotate(57.4289 601.596 8.28642)" />
      </g>`,
  },
  'smooth-false': {
    viewBox: FRAME,
    defaultLabel: 'Line chart, smooth curve, no point markers',
    content: `
      <path class="za-line-chart__line" d="M14.5 210.5C14.5 210.5 85.7562 179.595 121.895 150C158.034 120.406 182.05 96.7232 227.417 98.1425C272.784 99.5617 296.051 172.669 339.807 173.934C383.564 175.199 398.442 126.213 442.207 125.401C485.973 124.59 504.219 178.218 549.603 173.934C594.986 169.65 654.5 89.5 654.5 89.5" />`,
  },
  'smooth-true': {
    viewBox: FRAME,
    defaultLabel: 'Line chart, smooth curve, with point markers',
    content: `
      <g transform="translate(9 83)">
        <path class="za-line-chart__line" d="M0.397269 121.596C0.397269 121.596 71.6535 90.6903 107.792 61.0958C143.931 31.5013 167.947 7.81876 213.314 9.23801C258.681 10.6573 281.948 83.7641 325.705 85.0295C369.461 86.295 384.339 37.3081 428.105 36.4966C471.87 35.6851 490.116 89.3131 535.5 85.0295C580.883 80.7459 640.397 0.595531 640.397 0.595531" />
        <circle class="za-line-chart__point" cx="8.28642" cy="126.593" r="5" transform="rotate(57.4289 8.28642 126.593)" />
        <circle class="za-line-chart__point" cx="112.178" cy="65.5813" r="5" transform="rotate(57.4289 112.178 65.5813)" />
        <circle class="za-line-chart__point" cx="211.39" cy="16.5735" r="5" transform="rotate(57.4289 211.39 16.5735)" />
        <circle class="za-line-chart__point" cx="332.116" cy="92.5501" r="5" transform="rotate(57.4289 332.116 92.5501)" />
        <circle class="za-line-chart__point" cx="434.485" cy="44.138" r="5" transform="rotate(57.4289 434.485 44.138)" />
        <circle class="za-line-chart__point" cx="526.222" cy="92.1829" r="5" transform="rotate(57.4289 526.222 92.1829)" />
        <circle class="za-line-chart__point" cx="642.055" cy="8.28642" r="5" transform="rotate(57.4289 642.055 8.28642)" />
      </g>`,
  },
  'step-false': {
    viewBox: FRAME,
    defaultLabel: 'Line chart, step segments, no point markers',
    content: `
      <g transform="translate(14 78)">
        <path class="za-line-chart__line" d="M10.7379 133.263H102.434V95.4949V57.7264H240.21V25.0318H377.932V133.263H515.586V9.12305H631.242V88.3944" />
      </g>`,
  },
  'step-true': {
    viewBox: FRAME,
    defaultLabel: 'Line chart, step segments, with point markers',
    content: `
      <g transform="translate(14 78)">
        <path class="za-line-chart__line" d="M10.7379 133.263H102.434V95.4949V57.7264H240.21V25.0318H377.932V133.263H515.586V9.12305H631.242V88.3944" />
        <circle class="za-line-chart__point" cx="9.91553" cy="133.263" r="5.97949" transform="rotate(57.4289 9.91553 133.263)" />
        <circle class="za-line-chart__point" cx="102.229" cy="58.2884" r="5.97949" transform="rotate(57.4289 102.229 58.2884)" />
        <circle class="za-line-chart__point" cx="240.515" cy="27.1302" r="5.97949" transform="rotate(57.4289 240.515 27.1302)" />
        <circle class="za-line-chart__point" cx="379.27" cy="131.077" r="5.97949" transform="rotate(57.4289 379.27 131.077)" />
        <path class="za-line-chart__point" d="M520.063 6.69662C521.841 9.47959 521.026 13.1769 518.243 14.9547C515.46 16.7324 511.763 15.9175 509.985 13.1347C508.207 10.3517 509.022 6.65445 511.805 4.87659C514.588 3.09876 518.285 3.91362 520.063 6.69662Z" />
        <circle class="za-line-chart__point" cx="631.242" cy="88.9837" r="5.97949" transform="rotate(57.4289 631.242 88.9837)" />
      </g>`,
  },
};

/**
 * @param {LineChartLineType | 'smooth-line' | 'step-line'} value
 * @returns {LineChartLineType}
 */
function normalizeLineType(value) {
  const v = String(value ?? 'line').toLowerCase();
  if (v === 'smooth' || v === 'smooth-line' || v === 'smooth line') return 'smooth';
  if (v === 'step' || v === 'step-line' || v === 'step line') return 'step';
  return 'line';
}

/**
 * @param {object} [opts]
 * @param {LineChartLineType | 'smooth-line' | 'step-line'} [opts.line]
 * @param {boolean} [opts.point] Show point markers (Figma Point=True)
 * @param {string} [opts.ariaLabel]
 * @param {string} [opts.cls]
 */
export function lineChart({ line = 'line', point = false, ariaLabel = '', cls = '' } = {}) {
  const lineType = normalizeLineType(line);
  const key = `${lineType}-${point ? 'true' : 'false'}`;
  const spec = LINE_CHART_SPECS[key] || LINE_CHART_SPECS['line-false'];
  const label =
    ariaLabel ||
    spec.defaultLabel ||
    `${LINE_LABELS[lineType]} chart${point ? ' with points' : ''}`;
  const extra = cls ? ` ${esc(cls)}` : '';
  const mod = lineType === 'step' ? ' za-line-chart--step' : '';

  return `
    <figure class="za-line-chart za-line-chart--${esc(lineType)}${mod}${extra}" role="img" aria-label="${esc(label)}">
      <svg class="za-line-chart__svg" viewBox="${spec.viewBox}" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        ${spec.content}
      </svg>
    </figure>`;
}
