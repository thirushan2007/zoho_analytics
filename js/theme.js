/* ============================================================
   theme.js — Appearance / day-night theme controller
   ------------------------------------------------------------
   Appearance (user preference):
     dark  — dark sidebar + light content (ZA Dark)
     light — light sidebar + light content (day)
     night — dark content surfaces (night)
     auto  — follows prefers-color-scheme (light ↔ night)

   Resolved theme on <html data-za-theme="dark|light|night">.
   Header Color is disabled in night — topbar uses the night token.
   ============================================================ */

const STORAGE_KEY = 'za-appearance';
const HEADER_KEY = 'za-header-color';
const VALID = new Set(['dark', 'light', 'night', 'auto']);

let mediaQuery = null;
let mediaHandler = null;

export function getAppearance() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (VALID.has(saved)) return saved;
  } catch {
    /* ignore */
  }
  return 'dark';
}

export function resolveTheme(appearance = getAppearance()) {
  if (appearance === 'auto') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'night'
      : 'light';
  }
  return appearance;
}

export function getTheme() {
  return document.documentElement.getAttribute('data-za-theme') || resolveTheme();
}

export function getHeaderColor() {
  try {
    return localStorage.getItem(HEADER_KEY) || '';
  } catch {
    return '';
  }
}

/** Persist + apply a header color (ignored while theme is night). */
export function setHeaderColor(value) {
  try {
    if (value) localStorage.setItem(HEADER_KEY, value);
    else localStorage.removeItem(HEADER_KEY);
  } catch {
    /* ignore */
  }
  applyHeaderColor(resolveTheme());
}

function applyHeaderColor(theme) {
  const root = document.documentElement;
  if (theme === 'night') {
    /* Night owns the topbar — drop any custom override */
    root.style.removeProperty('--za-shell-topbar');
    return;
  }
  const saved = getHeaderColor();
  if (saved) root.style.setProperty('--za-shell-topbar', saved);
  else root.style.removeProperty('--za-shell-topbar');
}

export function applyTheme(theme) {
  const root = document.documentElement;
  root.setAttribute('data-za-theme', theme);
  root.style.colorScheme = theme === 'night' ? 'dark' : 'light';
  applyHeaderColor(theme);
}

export function setAppearance(appearance) {
  const next = VALID.has(appearance) ? appearance : 'dark';
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* ignore */
  }
  const theme = resolveTheme(next);
  applyTheme(theme);
  syncAutoListener(next);
  document.dispatchEvent(new CustomEvent('za:appearancechange', {
    detail: { appearance: next, theme },
  }));
  return next;
}

function syncAutoListener(appearance) {
  if (!mediaQuery) {
    mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  }
  if (mediaHandler) {
    mediaQuery.removeEventListener('change', mediaHandler);
    mediaHandler = null;
  }
  if (appearance === 'auto') {
    mediaHandler = () => {
      const theme = resolveTheme('auto');
      applyTheme(theme);
      document.dispatchEvent(new CustomEvent('za:appearancechange', {
        detail: { appearance: 'auto', theme },
      }));
    };
    mediaQuery.addEventListener('change', mediaHandler);
  }
}

/** Boot theme before paint-sensitive UI mounts. Safe to call repeatedly. */
export function initTheme() {
  const appearance = getAppearance();
  applyTheme(resolveTheme(appearance));
  syncAutoListener(appearance);
  return appearance;
}
