/* ============================================================
   funnel-chart.js — Funnel chart (Figma 8530:39617)
   css/za-design-system/funnel-chart.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const FRAME = '0 0 634 360';

const DEFAULT_LABEL_TOP = '$215,526,90K';
const DEFAULT_LABEL_BOTTOM = '$21,40K';

/** @typedef {{ nativeW: number, nativeH: number, path: string, tone: string, slot: { x: number, y: number, w: number, h: number }, label: string }} FunnelStage */

const FUNNEL_STAGES = [
  {
    nativeW: 336.108,
    nativeH: 72.1875,
    tone: 'orange',
    slot: { x: 149.31, y: 10.584, w: 338.25, h: 72.17 },
    label: DEFAULT_LABEL_TOP,
    path:
      'M0.199301 2.73576C-0.424527 1.47637 0.491732 0 1.89716 0H334.21C335.624 0 336.54 1.49284 335.899 2.75335L301.13 71.1513C300.806 71.787 300.154 72.1875 299.441 72.1875H35.7776C35.0574 72.1875 34.3994 71.7791 34.0797 71.1337L0.199301 2.73576Z',
  },
  {
    nativeW: 257.372,
    nativeH: 57.4862,
    tone: 'purple',
    slot: { x: 187.55, y: 90.345, w: 259.64, h: 57.5 },
    label: DEFAULT_LABEL_TOP,
    path:
      'M0.187 2.71066C-0.412979 1.4532 0.503787 0 1.89706 0H255.475C256.877 0 257.793 1.46915 257.177 2.72798L230.884 56.4247C230.566 57.0744 229.905 57.4862 229.182 57.4862H27.5175C26.7872 57.4862 26.1219 57.0665 25.8075 56.4074L0.187 2.71066Z',
  },
  {
    nativeW: 190.666,
    nativeH: 52.295,
    tone: 'green',
    slot: { x: 220.9, y: 155.401, w: 192.94, h: 52.316 },
    label: DEFAULT_LABEL_TOP,
    path:
      'M0.191359 2.71963C-0.417864 1.45985 0.501794 -0.00297689 1.90115 4.54986e-06L188.773 0.398152C190.174 0.401137 191.087 1.87051 190.47 3.12789L167.201 50.5238C166.885 51.1694 166.229 51.5799 165.51 51.5835L25.3638 52.295C24.6336 52.2987 23.9663 51.8825 23.6484 51.2252L0.191359 2.71963Z',
  },
  {
    nativeW: 132.228,
    nativeH: 46.0969,
    tone: 'blue',
    slot: { x: 250.4, y: 215.306, w: 133.95, h: 46.115 },
    label: DEFAULT_LABEL_TOP,
    path:
      'M0.125832 2.56909C-0.347252 1.32691 0.572413 -0.00358876 1.90163 7.2733e-06L130.337 0.347474C131.666 0.351069 132.578 1.68598 132.099 2.92548L116.116 44.2644C115.835 44.9904 115.139 45.4708 114.361 45.4759L18.0215 46.0969C17.2308 46.1019 16.52 45.6155 16.2386 44.8765L0.125832 2.56909Z',
  },
  {
    nativeW: 78.0166,
    nativeH: 42.1812,
    tone: 'pink',
    slot: { x: 277.19, y: 269.011, w: 80.37, h: 42.151 },
    label: DEFAULT_LABEL_BOTTOM,
    path:
      'M0.182697 2.70166C-0.408818 1.44497 0.50808 0 1.89702 0H76.1192C77.5477 0 78.4625 1.52067 77.7931 2.78262L72.7907 12.213C72.6456 12.4865 72.5698 12.7913 72.5698 13.1009V40.2865C72.5698 41.3329 71.7215 42.1812 70.6751 42.1812H6.75038C5.70394 42.1812 4.85564 41.3329 4.85564 40.2865V13.0531C4.85564 12.7741 4.79404 12.4986 4.67523 12.2462L0.182697 2.70166Z',
  },
];

const BOTTOM_BAR = { x: 253.706, y: 327.42, w: 126.378, h: 32.58, label: DEFAULT_LABEL_BOTTOM };

function stageMarkup(stage) {
  const { nativeW, nativeH, path, tone, slot, label } = stage;
  const sx = slot.w / nativeW;
  const sy = slot.h / nativeH;
  const tx = slot.x;
  const ty = slot.y;
  const cx = tx + slot.w / 2;
  const cy = ty + slot.h / 2;
  return `
        <g transform="translate(${tx} ${ty}) scale(${sx} ${sy})">
          <path class="za-funnel-chart__stage za-funnel-chart__stage--${tone}" d="${path}" />
        </g>
        <text class="za-funnel-chart__label" x="${cx}" y="${cy}">${esc(label)}</text>`;
}

const DEFAULT_ARIA = 'Funnel chart, six stages with decreasing width and value labels';

/**
 * @param {object} [opts]
 * @param {FunnelStage[]} [opts.stages]
 * @param {string} [opts.ariaLabel]
 * @param {string} [opts.cls]
 */
export function funnelChart({ stages = FUNNEL_STAGES, ariaLabel = '', cls = '' } = {}) {
  const label = ariaLabel || DEFAULT_ARIA;
  const extra = cls ? ` ${esc(cls)}` : '';
  const list = Array.isArray(stages) && stages.length ? stages : FUNNEL_STAGES;
  const body = list.map(stageMarkup).join('');
  const barCx = BOTTOM_BAR.x + BOTTOM_BAR.w / 2;
  const barCy = BOTTOM_BAR.y + BOTTOM_BAR.h / 2;

  return `
    <figure class="za-funnel-chart${extra}" role="img" aria-label="${esc(label)}">
      <svg class="za-funnel-chart__svg" viewBox="${FRAME}" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        ${body}
        <rect class="za-funnel-chart__stage za-funnel-chart__stage--yellow" x="${BOTTOM_BAR.x}" y="${BOTTOM_BAR.y}" width="${BOTTOM_BAR.w}" height="${BOTTOM_BAR.h}" rx="1.895" />
        <text class="za-funnel-chart__label" x="${barCx}" y="${barCy}">${esc(BOTTOM_BAR.label)}</text>
      </svg>
    </figure>`;
}

export { FUNNEL_STAGES, DEFAULT_LABEL_TOP, DEFAULT_LABEL_BOTTOM, DEFAULT_ARIA };
