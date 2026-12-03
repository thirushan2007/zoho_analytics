/* ============================================================
   scatter-chart.js — Scatter plot markup (Figma 8530:39812)
   css/za-design-system/scatter-chart.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const FRAME = '0 0 685 300';
const PLOT_OFFSET = { x: 21.5, y: 38.5 };
const POINT_R = 6.91;
const POINT_STROKE = 2.4;

/** Figma Frame 162 demo — ellipse top-left in plot frame + radius */
const SCATTER_DEMO_POINTS = [
  { x: 11.64, y: 204.22 },
  { x: 102.29, y: 132.46 },
  { x: 239.92, y: 0 },
  { x: 377.21, y: 101.11 },
  { x: 515.06, y: 137.51 },
  { x: 635.52, y: 37.68 },
];

function pointMarkup({ x, y }) {
  const cx = PLOT_OFFSET.x + x + POINT_R;
  const cy = PLOT_OFFSET.y + y + POINT_R;
  return `<circle class="za-scatter-chart__point" cx="${cx}" cy="${cy}" r="${POINT_R}" />`;
}

/**
 * @param {object} [opts]
 * @param {Array<{ x: number, y: number }>} [opts.points] Plot-frame coordinates (top-left of 13.82px marker)
 * @param {string} [opts.ariaLabel]
 * @param {string} [opts.cls]
 */
export function scatterChart({ points = SCATTER_DEMO_POINTS, ariaLabel = '', cls = '' } = {}) {
  const list = Array.isArray(points) && points.length ? points : SCATTER_DEMO_POINTS;
  const label =
    ariaLabel || `Scatter plot, ${list.length} points, purple markers on white fill`;
  const extra = cls ? ` ${esc(cls)}` : '';
  const circles = list.map(pointMarkup).join('\n        ');

  return `
    <figure class="za-scatter-chart${extra}" role="img" aria-label="${esc(label)}">
      <svg class="za-scatter-chart__svg" viewBox="${FRAME}" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        ${circles}
      </svg>
    </figure>`;
}

export { SCATTER_DEMO_POINTS, POINT_R, POINT_STROKE };
