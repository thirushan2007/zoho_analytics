/* ============================================================
   icons.js — ZA icon sprite loader + <use> helper
   ------------------------------------------------------------
   Sprites live in images/icons/*.svg as <symbol> definitions.
   External <use href="file.svg#id"> is unsupported in Safari, so
   the sprites are fetched once and inlined into a hidden host.

   Usage:
     import { loadSprites, icon } from './icons.js';
     await loadSprites();
     el.innerHTML = icon('ZA-search', { size: 16 });
   ============================================================ */

const SPRITE_DIR = 'images/icons';

/* Only the sprites the app shell actually references. */
/* Order is precedence, not just load order. Several sprites ship the same
   symbol id with different artwork and viewBoxes (e.g. ZR-explorer exists in
   both sideNavBarIcons and baseIcons), so the first sprite listed wins and
   duplicates from later sprites are dropped. */
const SPRITES = [
  'sideNavBarIcons.svg', // ZR-explorer · ZR-dashboards · ZR-reports · ZR-data · ZR-zia · ZR-dataSocure · ZR-settings · ZR-trash
  'commonIcons.svg',     // ZA-search · ZA-notification · ZA-settings · ZA-help · ZA-AIStudio · ZA-AutoML_nav · ZA-collapse
  'baseIcons.svg',       // ZR-dropDown · ZR-close · ZR-user · ZR-unsubscribe · ZR-info · ZR-star
  'shellIcons.svg',      // ZA-appLauncher
  'navBarIcons.svg',     // ZA-dashboard-tab · ZA-codestudioDefault
  'zaCommonIcons.svg',   // ZR-createNew
  'ZALogos.svg',         // ZA-prodLogo
  'zaExplorerIcons.svg', // ZA-Tag · ZA-tagFilled · ZA-Copy · ZA-Paste · ZA-Undo
  'ProfileSlider.svg',   // ZA-Dark · ZA-Light · ZA-Night · ZA-System · ZA-apple · ZA-googlePlay
  'datatype.svg',        // DT-dataTypeText · DT-dataTypeNumber · DT-dataTypeDate · DT-dataTypeCurrency
  'chartchooser.svg',    // icon-bar-flat · icon-line1 · icon-scattered · icon-map1
  'zaZiaCopilot.svg',    // ZA-send · ZA-speak · ZA-wand · ZIA-*-border-gradient
  'logo.svg',            // logo-files · logo-feeds · connector marks for Import
  'emptyStates.svg',     // emptyCodeStudio · emptyMLModel · other empty illustrations
  'dialogueIcons.svg',   // ZR-discussion · ZR-commenting
  'thirdPartyServices.svg', // logo-slack · other third-party marks
  'reportsThemes.svg',   // ZR-pivotPreview · ZA-pivotTheme1–8
  'otherBIIntegrations.svg', // int-general · int-apps · int-elements · other int-* marks
  'analyticsBursting.svg',   // ZA-analyticsBursting · ZA-manageBursting
];

let loaded = null;

/** Fetch and inline every sprite once. Safe to call repeatedly. */
export function loadSprites(files = SPRITES) {
  if (loaded) return loaded;

  const host = document.createElement('div');
  host.id = 'za-icon-sprites';
  host.setAttribute('aria-hidden', 'true');
  host.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  document.body.prepend(host);

  /* Fetch in parallel, but inline in SPRITES order so precedence holds. Each
     sprite is inlined whole — its <defs> carry gradients and patterns the
     symbols reference — and only its duplicate symbols are stripped. */
  const pending = files.map(async (file) => {
    try {
      const res = await fetch(`${SPRITE_DIR}/${file}`);
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      return await res.text();
    } catch (err) {
      console.warn(`[icons] failed to load ${file}:`, err.message);
      return '';
    }
  });

  loaded = (async () => {
    const seen = new Set();

    for (const request of pending) {
      const markup = await request;
      if (!markup) continue;

      const sprite = document.createElement('div');
      sprite.innerHTML = markup;
      sprite.querySelectorAll('symbol[id]').forEach((symbol) => {
        if (seen.has(symbol.id)) symbol.remove();
        else seen.add(symbol.id);
      });

      while (sprite.firstChild) host.appendChild(sprite.firstChild);
    }

    return host;
  })();

  return loaded;
}

/**
 * Markup for one sprite icon.
 * @param {string} id      symbol id, e.g. 'ZA-search'
 * @param {object} [opts]
 * @param {number} [opts.size]   square size in px (default 16)
 * @param {number} [opts.width]  overrides size
 * @param {number} [opts.height] overrides size
 * @param {string} [opts.cls]    extra class names
 * @param {string} [opts.title]  accessible label; omit for decorative icons
 */
export function icon(id, { size = 16, width, height, cls = '', title } = {}) {
  const w = width ?? size;
  const h = height ?? size;
  const a11y = title ? `role="img" aria-label="${title}"` : 'aria-hidden="true" focusable="false"';
  return `<svg class="za-icon${cls ? ` ${cls}` : ''}" width="${w}" height="${h}" ${a11y}><use href="#${id}"></use></svg>`;
}
