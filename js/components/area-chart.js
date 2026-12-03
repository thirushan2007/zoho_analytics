/* ============================================================
   area-chart.js — Area chart (Figma component set 8530:39744)
   css/za-design-system/area-chart.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const FRAME = '0 0 670 300';

const POINTS_ANGULAR = `
        <path class="za-area-chart__point" d="M15.7749 107.156C17.3212 109.577 16.6125 112.793 14.1917 114.339C11.771 115.885 8.55501 115.177 7.00857 112.756C5.46214 110.335 6.17096 107.119 8.59169 105.573C11.0125 104.026 14.2284 104.735 15.7749 107.156Z" />
        <path class="za-area-chart__point" d="M132.289 40.1442C133.835 42.565 133.126 45.781 130.706 47.3274C128.285 48.8738 125.069 48.165 123.523 45.7443C121.976 43.3235 122.685 40.1076 125.106 38.5611C127.526 37.0147 130.742 37.7234 132.289 40.1442Z" />
        <path class="za-area-chart__point" d="M263.774 32.5348C265.321 34.9556 264.612 38.1716 262.191 39.718C259.77 41.2644 256.554 40.5556 255.008 38.1349C253.462 35.7141 254.17 32.4982 256.591 30.9517C259.012 29.4053 262.228 30.1141 263.774 32.5348Z" />
        <path class="za-area-chart__point" d="M412.132 21.8063C413.678 24.2271 412.969 27.4431 410.549 28.9895C408.128 30.5359 404.912 29.8271 403.365 27.4064C401.819 24.9856 402.528 21.7697 404.949 20.2232C407.369 18.6768 410.585 19.3855 412.132 21.8063Z" />
        <path class="za-area-chart__point" d="M537.103 6.04071C538.649 8.46149 537.94 11.6775 535.519 13.2239C533.099 14.7702 529.883 14.0615 528.336 11.6408C526.79 9.21999 527.499 6.00404 529.919 4.45758C532.34 2.91114 535.556 3.61991 537.103 6.04071Z" />
        <path class="za-area-chart__point" d="M663.913 67.6384C665.459 70.0591 664.751 73.2751 662.33 74.8215C659.909 76.3679 656.693 75.6591 655.147 73.2384C653.6 70.8176 654.309 67.6017 656.73 66.0552C659.151 64.5088 662.367 65.2176 663.913 67.6384Z" />`;

const POINTS_SMOOTH = `
        <path class="za-area-chart__point" d="M17.0733 109.165C18.6196 111.586 17.9109 114.802 15.4901 116.349C13.0694 117.895 9.8534 117.186 8.30695 114.765C6.76052 112.345 7.46934 109.129 9.89007 107.582C12.3109 106.036 15.5268 106.745 17.0733 109.165Z" />
        <path class="za-area-chart__point" d="M132.289 41.6622C133.835 44.083 133.126 47.2989 130.706 48.8454C128.285 50.3917 125.069 49.6829 123.522 47.2622C121.976 44.8415 122.685 41.6255 125.106 40.079C127.526 38.5326 130.742 39.2414 132.289 41.6622Z" />
        <path class="za-area-chart__point" d="M263.956 34.4194C265.502 36.8402 264.793 40.0561 262.373 41.6026C259.952 43.1489 256.736 42.4401 255.189 40.0194C253.643 37.5987 254.352 34.3827 256.772 32.8362C259.193 31.2898 262.409 31.9986 263.956 34.4194Z" />
        <path class="za-area-chart__point" d="M412.132 22.5597C413.678 24.9805 412.97 28.1965 410.549 29.7429C408.128 31.2893 404.912 30.5805 403.366 28.1598C401.819 25.739 402.528 22.5231 404.949 20.9766C407.369 19.4302 410.585 20.1389 412.132 22.5597Z" />
        <path class="za-area-chart__point" d="M536.873 7.26167C538.419 9.68246 537.71 12.8984 535.29 14.4449C532.869 15.9912 529.653 15.2824 528.106 12.8617C526.56 10.441 527.269 7.22501 529.69 5.67855C532.11 4.13211 535.326 4.84088 536.873 7.26167Z" />
        <path class="za-area-chart__point" d="M663.913 67.6384C665.459 70.0591 664.751 73.2751 662.33 74.8215C659.909 76.3679 656.693 75.6591 655.147 73.2384C653.6 70.8176 654.309 67.6017 656.73 66.0552C659.151 64.5088 662.367 65.2176 663.913 67.6384Z" />`;

function defsMarkup(id, layers = ['orange']) {
  const grad = (tone, y1, y2, flip) => {
    const hi = flip ? '0.15' : '0.9';
    const lo = flip ? '0.9' : '0.15';
    return `
      <linearGradient id="${id}-fill-${tone}" x1="335" y1="${y1}" x2="335" y2="${y2}" gradientUnits="userSpaceOnUse">
        <stop stop-color="var(--za-area-chart-${tone})" stop-opacity="${lo}"/>
        <stop offset="1" stop-color="var(--za-area-chart-${tone})" stop-opacity="${hi}"/>
      </linearGradient>`;
  };
  let out = '';
  if (layers.includes('orange')) out += grad('orange', '300', '10.265', false);
  if (layers.includes('purple')) out += grad('purple', '173', '298', true);
  if (layers.includes('blue')) out += grad('blue', '231', '298', true);
  return `<defs>${out}</defs>`;
}

const AREA_SPECS = {
  'angular-false': {
    defaultLabel: 'Area chart, straight line, no points, single series',
    layers: ['orange'],
    body: (id) => `
        <path class="za-area-chart__fill za-area-chart__fill--orange" fill="url(#${id}-fill-orange)" d="M128.06 44.5924L10 113.251V300L660 297.115V69.8881L531.207 10.2645L399.732 26.525L264.902 37.3651L128.06 44.5924Z" />
        <path class="za-area-chart__line za-area-chart__line--orange" d="M10.7417 113.238L128.208 44.7132L257.809 37.5287L332.057 31.3659L406.306 25.2031L532.294 10.2656L660.742 69.9697" />`,
  },
  'angular-true': {
    defaultLabel: 'Area chart, straight line, with point markers, single series',
    layers: ['orange'],
    body: (id) => `
        <path class="za-area-chart__fill za-area-chart__fill--orange" fill="url(#${id}-fill-orange)" d="M127.699 44.5936L9.63916 113.252V300.001L659.639 297.116V69.8892L530.846 10.2656L399.371 26.5261L264.541 37.3662L127.699 44.5936Z" />
        <path class="za-area-chart__line za-area-chart__line--orange" d="M10.7417 113.238L128.208 44.7132L257.809 37.5287L332.057 31.3659L406.306 25.2031L532.294 10.2656L660.742 69.9697" />
        ${POINTS_ANGULAR}`,
  },
  'angular-stacked': {
    defaultLabel: 'Area chart, straight line, stacked orange purple and blue series',
    layers: ['orange'],
    body: (id) => `
        <defs>
          <linearGradient id="${id}-stack-purple" x1="325" y1="0.913" x2="325" y2="125.563" gradientUnits="userSpaceOnUse">
            <stop stop-color="var(--za-area-chart-purple)" stop-opacity="0.9"/>
            <stop offset="1" stop-color="var(--za-area-chart-purple)" stop-opacity="0.15"/>
          </linearGradient>
          <linearGradient id="${id}-stack-blue" x1="325" y1="0.506" x2="325" y2="67.269" gradientUnits="userSpaceOnUse">
            <stop stop-color="var(--za-area-chart-blue)" stop-opacity="0.9"/>
            <stop offset="1" stop-color="var(--za-area-chart-blue)" stop-opacity="0.15"/>
          </linearGradient>
        </defs>
        <g transform="translate(9.648 10.26)">
          <path class="za-area-chart__fill za-area-chart__fill--orange" fill="url(#${id}-fill-orange)" d="M118.06 35.3545L0.000241816 104.013V290.762L650 287.877V60.6502L521.207 1.02655L389.732 17.2871L254.902 28.1271L118.06 35.3545Z" />
          <path class="za-area-chart__line za-area-chart__line--orange" d="M1.09811 103.999L118.366 35.4741L247.748 28.2896L321.871 22.1268L395.994 15.964L521.77 1.02655L650 60.7306" />
        </g>
        <g transform="translate(9.648 171.78)">
          <path class="za-area-chart__fill za-area-chart__fill--purple" fill="url(#${id}-stack-purple)" d="M105.258 44.7057L0.023887 49.7389V125.563H650.024V69.7252L549.756 6.44937L435.621 0.913126L319.915 29.6052L215.728 57.2896L105.258 44.7057Z" />
          <path class="za-area-chart__line za-area-chart__line--purple" d="M0.023887 49.3287L105.258 44.2955L215.728 56.8795L319.915 29.195L435.621 0.502969L549.756 6.03922L650.024 69.3151" />
        </g>
        <g transform="translate(9.648 230.07)">
          <path class="za-area-chart__fill za-area-chart__fill--blue" fill="url(#${id}-stack-blue)" d="M72.544 14.2056L0.189284 43.7993V67.2692H650.189V51.0263L590.295 35.6132L476.718 20.2L373.345 24.4814L251.782 14.2056L155.064 0.505844L72.544 14.2056Z" />
          <path class="za-area-chart__line za-area-chart__line--blue" d="M0.189284 43.7993L72.544 14.2056L155.064 0.505844L251.782 14.2056L373.345 24.4814L476.718 20.2L590.295 35.6132L650.189 51.0263" />
        </g>`,
  },
  'smooth-false': {
    defaultLabel: 'Area chart, smooth curve, no points, single series',
    layers: ['orange'],
    body: (id) => `
        <path class="za-area-chart__fill za-area-chart__fill--orange" fill="url(#${id}-fill-orange)" d="M128.175 44.8073C76.8867 59.847 9.63935 113.465 9.63935 113.465V300.214L662.261 297.33V70.1029C662.261 70.1029 584.35 17.8235 532.949 10.4793C481.548 3.13516 452.633 21.4781 400.943 26.7399C349.252 32.0016 318.496 34.0649 265.569 37.5799C212.643 41.0949 179.464 29.7676 128.175 44.8073Z" />
        <path class="za-area-chart__line za-area-chart__line--orange" d="M10.7415 113.237C10.7415 113.237 79.9227 58.7577 128.482 44.7124C177.041 30.6671 229.296 39.6446 258.386 37.5279C287.475 35.4113 303.744 33.7719 332.808 31.3651C361.871 28.9584 378.205 27.9858 407.23 25.2024C436.255 22.4189 484.354 3.35889 533.513 10.2649C582.672 17.1709 662.261 69.969 662.261 69.969" />`,
  },
  'smooth-true': {
    defaultLabel: 'Area chart, smooth curve, with point markers, single series',
    layers: ['orange'],
    body: (id) => `
        <path class="za-area-chart__fill za-area-chart__fill--orange" fill="url(#${id}-fill-orange)" d="M128.175 44.5928C76.8864 59.6325 9.6391 113.251 9.6391 113.251V300L662.26 297.115V69.8885C662.26 69.8885 584.349 17.609 532.948 10.2649C481.547 2.9207 400.942 26.5254 400.942 26.5254L265.569 37.3654C265.569 37.3654 179.464 29.5531 128.175 44.5928Z" />
        <path class="za-area-chart__line za-area-chart__line--orange" d="M10.7415 113.237C10.7415 113.237 79.9227 58.7577 128.482 44.7124C177.041 30.6671 229.296 39.6446 258.386 37.5279C287.475 35.4113 303.744 33.7719 332.808 31.3651C361.871 28.9584 378.205 27.9858 407.23 25.2024C436.255 22.4189 484.354 3.35889 533.513 10.2649C582.672 17.1709 662.261 69.969 662.261 69.969" />
        ${POINTS_SMOOTH}`,
  },
  'smooth-stacked': {
    defaultLabel: 'Area chart, smooth curve, stacked orange purple and blue series',
    layers: ['orange', 'purple', 'blue'],
    body: (id) => `
        <path class="za-area-chart__fill za-area-chart__fill--orange" fill="url(#${id}-fill-orange)" d="M127.699 44.5924C75.9732 59.8215 9.63916 113.251 9.63916 113.251V300L659.639 297.115V69.8881C659.639 69.8881 582.041 17.6087 530.846 10.2645C479.652 2.92032 450.854 21.2632 399.371 26.525C347.887 31.7868 317.255 33.8501 264.541 37.3651C211.827 40.8801 178.782 29.5527 127.699 44.5924Z" />
        <path class="za-area-chart__line za-area-chart__line--orange" d="M10.7417 113.238C10.7417 113.238 76.6114 59.6717 128.208 44.7131C176.654 30.6678 207.26 41.2153 257.809 37.5286C286.83 35.412 332.057 31.3659 332.057 31.3659C332.057 31.3659 377.348 27.9865 406.306 25.2031C455.64 20.461 483.25 3.3596 532.294 10.2656C587.641 18.0591 660.742 69.9697 660.742 69.9697" />
        <path class="za-area-chart__fill za-area-chart__fill--purple" fill="url(#${id}-fill-purple)" d="M114.873 216.923C73.7455 215.664 9.63916 221.956 9.63916 221.956V297.78H659.639V241.942C659.639 241.942 601.827 191.621 559.371 178.666C516.915 165.712 489.647 168.958 445.236 173.13C400.825 177.302 370.313 191.33 329.531 201.822C288.749 212.314 267.486 226.322 225.343 229.507C183.201 232.691 156.001 218.181 114.873 216.923Z" />
        <path class="za-area-chart__line za-area-chart__line--purple" d="M9.63916 221.546C9.63916 221.546 73.7455 215.254 114.873 216.512C156.001 217.771 183.201 232.281 225.343 229.096C267.486 225.912 288.749 211.904 329.531 201.412C370.313 190.92 400.825 176.892 445.236 172.72C489.647 168.548 516.915 165.302 559.371 178.256C601.827 191.21 659.639 241.532 659.639 241.532" />
        <path class="za-area-chart__fill za-area-chart__fill--blue" fill="url(#${id}-fill-blue)" d="M81.9938 244.718C52.5229 253.171 9.63916 274.311 9.63916 274.311V297.781H659.639V281.538C659.639 281.538 623.391 271.183 599.745 266.125C576.099 261.067 526.536 252.414 486.168 250.712C445.8 249.01 423.198 255.651 382.795 254.993C342.392 254.336 299.141 249.12 261.232 244.718C223.324 240.315 197.228 230.241 164.514 231.018C131.801 231.794 111.465 236.264 81.9938 244.718Z" />
        <path class="za-area-chart__line za-area-chart__line--blue" d="M9.63916 274.311C9.63916 274.311 52.5229 253.171 81.9938 244.718C111.465 236.264 131.801 231.794 164.514 231.018C197.228 230.241 223.324 240.315 261.232 244.718C299.141 249.12 342.392 254.336 382.795 254.993C423.198 255.651 445.8 249.01 486.168 250.712C526.536 252.414 576.099 261.067 599.745 266.125C623.391 271.183 659.639 281.538 659.639 281.538" />`,
  },
};

let areaInstance = 0;

function specKey({ smooth, point, stacked }) {
  if (stacked) return smooth ? 'smooth-stacked' : 'angular-stacked';
  if (smooth) return point ? 'smooth-true' : 'smooth-false';
  return point ? 'angular-true' : 'angular-false';
}

/**
 * @param {object} [opts]
 * @param {boolean} [opts.smooth] Figma Smooth Line
 * @param {boolean} [opts.point] Figma Point
 * @param {boolean} [opts.stacked] Figma Stacked
 * @param {string} [opts.ariaLabel]
 * @param {string} [opts.cls]
 */
export function areaChart({
  smooth = false,
  point = false,
  stacked = false,
  ariaLabel = '',
  cls = '',
} = {}) {
  const key = specKey({ smooth, point, stacked });
  const spec = AREA_SPECS[key] || AREA_SPECS['angular-false'];
  const gradId = `za-area-${areaInstance++}`;
  const label = ariaLabel || spec.defaultLabel;
  const extra = cls ? ` ${esc(cls)}` : '';
  const mod = [
    smooth ? 'za-area-chart--smooth' : 'za-area-chart--angular',
    point ? 'za-area-chart--points' : '',
    stacked ? 'za-area-chart--stacked' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return `
    <figure class="za-area-chart ${mod}${extra}" role="img" aria-label="${esc(label)}">
      <svg class="za-area-chart__svg" viewBox="${FRAME}" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        ${defsMarkup(gradId, spec.layers)}
        ${spec.body(gradId)}
      </svg>
    </figure>`;
}

export const AREA_CHART_VARIANTS = [
  { key: 'angular-false', label: 'Line · Point False · Stacked False', opts: { smooth: false, point: false, stacked: false } },
  { key: 'angular-true', label: 'Line · Point True · Stacked False', opts: { smooth: false, point: true, stacked: false } },
  { key: 'angular-stacked', label: 'Line · Point False · Stacked True', opts: { smooth: false, point: false, stacked: true } },
  { key: 'smooth-false', label: 'Smooth · Point False · Stacked False', opts: { smooth: true, point: false, stacked: false } },
  { key: 'smooth-true', label: 'Smooth · Point True · Stacked False', opts: { smooth: true, point: true, stacked: false } },
  { key: 'smooth-stacked', label: 'Smooth · Point False · Stacked True', opts: { smooth: true, point: false, stacked: true } },
];
