/* ============================================================
   treemap-chart.js — Tree map markup (Figma 8530:39820)
   css/za-design-system/treemap-chart.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const FRAME = '0 0 670 300';

/** @typedef {{ x: number, y: number, width: number, height: number, tone: 'purple' | 'orange' }} TreemapCell */

/** Figma demo layout — rects from component inset specs (670×300) */
const TREEMAP_DEMO_CELLS = [
  { x: 0, y: 0, width: 53, height: 92.88, tone: 'purple' },
  { x: 56.21, y: 0, width: 53, height: 92.88, tone: 'purple' },
  { x: 112.43, y: 0, width: 53, height: 92.88, tone: 'purple' },
  { x: 168.64, y: 0, width: 53, height: 92.88, tone: 'purple' },
  { x: 0, y: 95.85, width: 100.84, height: 48.81, tone: 'purple' },
  { x: 0, y: 147.63, width: 100.84, height: 48.81, tone: 'purple' },
  { x: 168.64, y: 95.85, width: 53, height: 92.88, tone: 'purple' },
  { x: 104.05, y: 95.85, width: 61.37, height: 92.88, tone: 'purple' },
  { x: 168.64, y: 191.7, width: 53, height: 108.3, tone: 'purple' },
  { x: 104.05, y: 191.7, width: 61.37, height: 108.3, tone: 'purple' },
  { x: 0, y: 199.41, width: 100.84, height: 48.81, tone: 'purple' },
  { x: 0, y: 251.19, width: 100.84, height: 48.81, tone: 'purple' },
  { x: 225.66, y: 0.03, width: 138.82, height: 92.85, tone: 'orange' },
  { x: 225.66, y: 95.88, width: 138.82, height: 92.85, tone: 'orange' },
  { x: 225.66, y: 191.7, width: 138.82, height: 108.27, tone: 'orange' },
  { x: 367.7, y: 0.03, width: 138.89, height: 72.75, tone: 'orange' },
  { x: 367.7, y: 75.78, width: 138.89, height: 72.75, tone: 'orange' },
  { x: 367.7, y: 151.5, width: 138.89, height: 72.75, tone: 'orange' },
  { x: 367.7, y: 227.22, width: 138.89, height: 72.75, tone: 'orange' },
  { x: 509.8, y: 76.05, width: 159.93, height: 53.76, tone: 'orange' },
  { x: 509.8, y: 132.78, width: 159.93, height: 53.76, tone: 'orange' },
  { x: 509.8, y: 189.51, width: 159.93, height: 53.76, tone: 'orange' },
  { x: 509.8, y: 246.24, width: 159.93, height: 53.76, tone: 'orange' },
  { x: 618.81, y: 0, width: 51.19, height: 72.9, tone: 'orange' },
  { x: 564.41, y: 0, width: 51.19, height: 72.9, tone: 'orange' },
  { x: 510, y: 0, width: 51.19, height: 72.9, tone: 'orange' },
];

function cellMarkup({ x, y, width, height, tone }) {
  return `<rect class="za-treemap-chart__cell za-treemap-chart__cell--${tone}" x="${x}" y="${y}" width="${width}" height="${height}" />`;
}

/**
 * @param {object} [opts]
 * @param {TreemapCell[]} [opts.cells]
 * @param {string} [opts.ariaLabel]
 * @param {string} [opts.cls]
 */
export function treemapChart({ cells = TREEMAP_DEMO_CELLS, ariaLabel = '', cls = '' } = {}) {
  const list = Array.isArray(cells) && cells.length ? cells : TREEMAP_DEMO_CELLS;
  const purple = list.filter((c) => c.tone === 'purple').length;
  const orange = list.filter((c) => c.tone === 'orange').length;
  const label =
    ariaLabel ||
    `Tree map, ${list.length} cells, ${purple} purple and ${orange} orange regions`;
  const extra = cls ? ` ${esc(cls)}` : '';
  const rects = list.map(cellMarkup).join('\n        ');

  return `
    <figure class="za-treemap-chart${extra}" role="img" aria-label="${esc(label)}">
      <svg class="za-treemap-chart__svg" viewBox="${FRAME}" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        ${rects}
      </svg>
    </figure>`;
}

export { TREEMAP_DEMO_CELLS };
