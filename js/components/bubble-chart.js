/* ============================================================
   bubble-chart.js — Bubble chart markup (Figma 8530:40036)
   css/za-design-system/bubble-chart.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const FRAME = '0 0 670 300';
const DEFAULT_LABEL = '20.4%';

/** @typedef {'bubble'|'geo-pie'} BubbleChartVariant */

const BUBBLE_DEMO = [
  { cx: 26.4, cy: 252, r: 25.4, label: DEFAULT_LABEL },
  { cx: 117, cy: 167.4, r: 43, label: DEFAULT_LABEL },
  { cx: 254.6, cy: 203.6, r: 36, label: DEFAULT_LABEL },
  { cx: 392.4, cy: 100.6, r: 49.5, label: DEFAULT_LABEL },
  { cx: 602.4, cy: 76.4, r: 55.5, label: DEFAULT_LABEL },
  { cx: 529.3, cy: 241.2, r: 37.5, label: DEFAULT_LABEL },
];

const GEO_PIE_1 = `
    <path class="za-bubble-chart__segment--1" d="M19.9066 39.9342C22.2408 39.9413 24.5581 39.5391 26.7534 38.7457L19.9672 19.9672L19.9066 39.9342Z" />
    <path class="za-bubble-chart__segment--2" d="M34.5454 6.32305C32.2835 3.90624 29.4562 2.0897 26.3179 1.03687C23.1796 -0.015959 19.8288 -0.272048 16.5669 0.291646C13.3051 0.85534 10.2346 2.22113 7.63164 4.26613C5.0287 6.31113 2.97501 8.97118 1.65536 12.0069C0.335699 15.0427 -0.208522 18.3589 0.0716587 21.6572C0.35184 24.9555 1.44763 28.1324 3.26044 30.9021C5.07325 33.6718 7.5462 35.9473 10.4568 37.5239C13.3674 39.1006 16.6243 39.9289 19.9345 39.9343L19.9672 19.9672L34.5454 6.32305Z" />
    <path class="za-bubble-chart__segment--3" d="M39.8869 21.3424C40.0759 18.6052 39.6987 15.8585 38.779 13.2736C37.8592 10.6886 36.4166 8.321 34.5411 6.3184L19.9672 19.9672L39.8869 21.3424Z" />
    <path class="za-bubble-chart__segment--4" d="M26.5681 38.8117C30.2953 37.5061 33.5517 35.1245 35.9254 31.9681C38.299 28.8118 39.6834 25.0224 39.9033 21.0793L19.9672 19.9672L26.5681 38.8117Z" />`;

const GEO_PIE_2 = `
    <path class="za-bubble-chart__segment--1" d="M17.126 0C14.1814 0 11.2867 0.759193 8.72111 2.20427C6.15557 3.64935 4.00594 5.7315 2.47981 8.24967C0.953673 10.7678 0.102579 13.637 0.00870682 16.58C-0.0851658 19.523 0.581354 22.4406 1.94391 25.0509L17.126 17.126V0Z" />
    <path class="za-bubble-chart__segment--2" d="M29.6299 5.42332C28.0218 3.70516 26.0769 2.33685 23.9165 1.40377C21.7561 0.47068 19.4266 0 17.0733 0L17.126 17.126L29.6299 5.42332Z" />
    <path class="za-bubble-chart__segment--3" d="M32.5187 24.6336C34.0411 21.5121 34.5786 18.0015 34.0598 14.5675C33.5409 11.1335 31.9903 7.93835 29.6136 5.40598L17.126 17.126L32.5187 24.6336Z" />
    <path class="za-bubble-chart__segment--4" d="M1.63992 24.4391C3.01816 27.3576 5.19307 29.8272 7.91396 31.5634C10.6349 33.2995 13.791 34.2314 17.0185 34.2516C20.246 34.2719 23.4136 33.3797 26.1561 31.6778C28.8985 29.976 31.1043 27.5339 32.519 24.6329L17.126 17.126L1.63992 24.4391Z" />`;

const GEO_PIE_3 = `
    <path class="za-bubble-chart__segment--1" d="M28.3496 0C23.4754 0 18.6834 1.25674 14.4366 3.64886C10.1897 6.04098 6.63127 9.48768 4.10497 13.6562C1.57867 17.8246 0.169806 22.574 0.0144129 27.4458C-0.14098 32.3176 0.962349 37.1471 3.21786 41.4681L28.3496 28.3496V0Z" />
    <path class="za-bubble-chart__segment--2" d="M49.048 8.97753C46.3861 6.13337 43.1666 3.86832 39.5903 2.32373C36.0141 0.779144 32.158 0 28.2625 0L28.3496 28.3496L49.048 8.97753Z" />
    <path class="za-bubble-chart__segment--3" d="M53.8329 40.7715C56.3476 35.6126 57.2373 29.8119 56.3844 24.1364C55.5315 18.461 52.9761 13.178 49.056 8.98614L28.3496 28.3496L53.8329 40.7715Z" />
    <path class="za-bubble-chart__segment--4" d="M2.71465 40.4554C4.99613 45.2866 8.59638 49.3747 13.1004 52.2486C17.6045 55.1225 22.829 56.6651 28.1717 56.6987C33.5144 56.7322 38.7578 55.2553 43.2976 52.4381C47.8374 49.621 51.4887 45.5784 53.8306 40.7762L28.3496 28.3496L2.71465 40.4554Z" />`;

const GEO_PIE_4 = `
    <path class="za-bubble-chart__segment--1" d="M53.6465 0C45.8315 0 38.1108 1.70746 31.0246 5.00294C23.9384 8.29841 17.6577 13.1023 12.622 19.0786C7.58628 25.0549 3.91709 32.0593 1.87111 39.6017C-0.174884 47.1442 -0.548263 55.0426 0.777087 62.7444C2.10244 70.4462 5.09451 77.7655 9.544 84.1902C13.9935 90.6149 19.793 95.9898 26.5367 99.9391C33.2804 103.888 40.8056 106.317 48.5858 107.054C56.3659 107.791 64.2132 106.819 71.5787 104.207L53.6465 53.6465V0Z" />
    <path class="za-bubble-chart__segment--2" d="M92.8144 16.9883C87.7772 11.6063 81.6849 7.3201 74.9175 4.39724C68.1502 1.47439 60.8531 0 53.4816 0L53.6465 53.6465L92.8144 16.9883Z" />
    <path class="za-bubble-chart__segment--3" d="M107.166 57.3414C107.673 49.9873 106.66 42.6076 104.189 35.6625C101.718 28.7175 97.8416 22.3563 92.8027 16.9759L53.6465 53.6465L107.166 57.3414Z" />
    <path class="za-bubble-chart__segment--4" d="M71.3814 104.277C81.3955 100.769 90.1445 94.3703 96.5219 85.8899C102.899 77.4096 106.619 67.2286 107.21 56.6344L53.6465 53.6465L71.3814 104.277Z" />`;

const GEO_PIE_5 = `
    <path class="za-bubble-chart__segment--1" d="M49.8264 0C41.2596 0 32.8375 2.2088 25.3732 6.41312C17.909 10.6174 11.6549 16.6753 7.21477 24.0016C2.77462 31.328 0.298445 39.6755 0.0253317 48.2379C-0.247782 56.8004 1.6914 65.2887 5.65562 72.8831L49.8264 49.8264V0Z" />
    <path class="za-bubble-chart__segment--2" d="M86.2053 15.7786C81.5268 10.7798 75.8682 6.79884 69.5828 4.08412C63.2973 1.3694 56.5199 0 49.6732 0L49.8264 49.8264L86.2053 15.7786Z" />
    <path class="za-bubble-chart__segment--3" d="M94.5859 71.7185C99.0235 62.6455 100.599 52.4381 99.1037 42.4492C97.6083 32.4604 93.1126 23.1619 86.2124 15.7863L49.8264 49.8264L94.5859 71.7185Z" />
    <path class="za-bubble-chart__segment--4" d="M4.77119 71.1031C8.78104 79.5943 15.1087 86.7795 23.0249 91.8306C30.9411 96.8817 40.1235 99.5929 49.5137 99.6519C58.9039 99.7108 68.1196 97.115 76.0986 92.1637C84.0775 87.2124 90.4949 80.1072 94.611 71.667L49.8264 49.8264L4.77119 71.1031Z" />`;

const GEO_PIE_6 = `
    <path class="za-bubble-chart__segment--1" d="M7.97647 16.6942C4.64786 21.2172 2.28415 26.3758 1.03197 31.8502L40.99 40.99L7.97647 16.6942Z" />
    <path class="za-bubble-chart__segment--2" d="M56.1154 2.89272C47.5834 -0.49464 38.1613 -0.919984 29.3588 1.68484C20.5564 4.28967 12.883 9.77387 7.56835 17.2587L40.99 40.99L56.1154 2.89272Z" />
    <path class="za-bubble-chart__segment--3" d="M0.305708 45.9868C1.18785 53.1692 3.95567 59.9901 8.3279 65.7562C12.7001 71.5224 18.5209 76.0283 25.1987 78.8161C31.8765 81.6039 39.1734 82.5742 46.3476 81.6283C53.5219 80.6825 60.318 77.8543 66.0451 73.431C71.7722 69.0078 76.2263 63.1473 78.9547 56.445C81.6832 49.7427 82.5887 42.4376 81.5792 35.2719C80.5697 28.1063 77.6813 21.3357 73.2074 15.648C68.7336 9.96035 62.8337 5.55844 56.1075 2.8896L40.99 40.99L0.305708 45.9868Z" />
    <path class="za-bubble-chart__segment--4" d="M1.40474 30.351C-0.0307763 35.6923 -0.370512 41.2688 0.405992 46.7448L40.99 40.99L1.40474 30.351Z" />`;

/** Figma 8530:40056 — pie size + top-left in 670×300 frame */
const GEO_PIE_DEMO = [
  { x: 107.67, y: 218.76, width: 39.93, height: 39.93, paths: GEO_PIE_1 },
  { x: 242.07, y: 238.71, width: 34.24, height: 34.26, paths: GEO_PIE_2 },
  { x: 507.32, y: 175.32, width: 56.68, height: 56.7, paths: GEO_PIE_3 },
  { x: 0.4, y: 27.03, width: 107.27, height: 107.28, paths: GEO_PIE_4 },
  { x: 553.29, y: 50.34, width: 99.63, height: 99.66, paths: GEO_PIE_5 },
  { x: 351.42, y: 93.33, width: 82.01, height: 81.99, paths: GEO_PIE_6 },
];

const VARIANT_META = {
  bubble: {
    defaultLabel: 'Bubble chart, six labeled bubbles, default demo values',
  },
  'geo-pie': {
    defaultLabel: 'Geo pie chart, six pie markers on a map-style layout',
  },
};

/**
 * @param {BubbleChartVariant | 'geo-pie-chart' | 'Geo Pie Chart'} value
 * @returns {BubbleChartVariant}
 */
function normalizeVariant(value) {
  const v = String(value ?? 'bubble').toLowerCase();
  if (v === 'geo-pie' || v === 'geo-pie-chart' || v === 'geo pie chart') return 'geo-pie';
  return 'bubble';
}

function bubbleMarkup({ cx, cy, r, label = DEFAULT_LABEL }) {
  return `
        <g>
          <circle class="za-bubble-chart__bubble" cx="${cx}" cy="${cy}" r="${r}" />
          <text class="za-bubble-chart__label" x="${cx}" y="${cy}">${esc(label)}</text>
        </g>`;
}

function geoPieMarkup({ x, y, width, height, paths }) {
  return `
        <g transform="translate(${x} ${y})">
          <svg x="0" y="0" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" aria-hidden="true">
            ${paths}
          </svg>
        </g>`;
}

/**
 * @param {object} [opts]
 * @param {BubbleChartVariant | 'geo-pie-chart'} [opts.variant]
 * @param {Array<{ cx: number, cy: number, r: number, label?: string }>} [opts.bubbles]
 * @param {typeof GEO_PIE_DEMO} [opts.geoPies]
 * @param {string} [opts.ariaLabel]
 * @param {string} [opts.cls]
 */
export function bubbleChart({
  variant = 'bubble',
  bubbles = BUBBLE_DEMO,
  geoPies = GEO_PIE_DEMO,
  ariaLabel = '',
  cls = '',
} = {}) {
  const v = normalizeVariant(variant);
  const meta = VARIANT_META[v];
  const label = ariaLabel || meta.defaultLabel;
  const extra = cls ? ` ${esc(cls)}` : '';
  const mod = ` za-bubble-chart--${v}`;

  const body =
    v === 'geo-pie'
      ? geoPies.map(geoPieMarkup).join('')
      : bubbles.map(bubbleMarkup).join('');

  return `
    <figure class="za-bubble-chart${mod}${extra}" role="img" aria-label="${esc(label)}">
      <svg class="za-bubble-chart__svg" viewBox="${FRAME}" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        ${body}
      </svg>
    </figure>`;
}

export { BUBBLE_DEMO, GEO_PIE_DEMO, DEFAULT_LABEL };
