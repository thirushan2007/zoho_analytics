/* ============================================================
   router.js — Hash-based client router
   ============================================================ */

import {
  ensureTabForRoute,
  syncActiveTab,
  syncHomeTabState,
  syncTopbarTabForRoute,
} from './components/topbar-tabs.js';
import { isDashboardRoute, matchViewRoute } from './view-routes.js';

const DEFAULT_PATH = '/explorer';
const routes = {};
let activeMod = null;

export function register(path, loader) {
  routes[path] = loader;
}

function normalizePath(raw) {
  if (!raw) return '';
  let path = String(raw).split('?')[0].trim();
  if (!path.startsWith('/')) path = `/${path}`;
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
  return path;
}

/** Pathname deep link when hash is missing (e.g. /manage-organizations). */
function pathFromLocation() {
  let p = location.pathname.replace(/\/index\.html$/i, '');
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  if (routes[p]) return p;
  const segments = p.split('/').filter(Boolean);
  const tail = segments.length ? `/${segments[segments.length - 1]}` : '';
  if (tail && routes[tail]) return tail;
  return null;
}

/** Full URL for opening a hash route (preserves current entry path on hosted deploys). */
export function appPageUrl(hashPath) {
  const route = hashPath.startsWith('#')
    ? hashPath
    : `#${hashPath.startsWith('/') ? hashPath : `/${hashPath}`}`;
  return `${location.href.split('#')[0]}${route}`;
}

/** Canonical LAN standalone page (Vite `host: true`, port 5173). */
export const MANAGE_ORGANIZATIONS_STANDALONE_URL =
  'http://10.69.151.246:5173/#/manage-organizations';

export function manageOrganizationsUrl() {
  return MANAGE_ORGANIZATIONS_STANDALONE_URL;
}

function resolve(path) {
  path = normalizePath(path);
  if (routes[path]) return { match: path, loader: routes[path] };
  /* Prefix match so /dashboards/chat-overview uses the dashboards page. */
  const prefix = Object.keys(routes)
    .filter((key) => key !== DEFAULT_PATH && path.startsWith(`${key}/`))
    .sort((a, b) => b.length - a.length)[0];
  if (prefix) return { match: prefix, loader: routes[prefix] };
  return { match: DEFAULT_PATH, loader: routes[DEFAULT_PATH] };
}

let navGen = 0;

function applyShellRoute(matchPath) {
  const onHome = matchPath === '/home' || matchPath === '/home-v2';
  const onMo = matchPath === '/manage-organizations' || matchPath === '/manage-organization';
  document.body.classList.toggle('home-route', onHome);
  document.body.classList.toggle('mo-route', onMo);
}

export async function navigate(path) {
  const gen = ++navGen;
  const { match, loader } = resolve(path);
  if (!loader) return;
  if (activeMod?.destroy) {
    activeMod.destroy();
    activeMod = null;
  }
  /* Set shell before the page module loads so Home chrome (org name)
     is not stuck on the workspace topbar if init is skipped or a
     second navigate overlaps. */
  applyShellRoute(match);
  const mod = await loader();
  if (gen !== navGen) return;
  activeMod = mod;
  const shell = document.getElementById('pageShell');
  if (shell && mod.render) shell.innerHTML = mod.render();
  if (mod.init) mod.init();
  applyShellRoute(match);
  updateActiveNav(match, path);
  if (matchViewRoute(path) || isDashboardRoute(path) || path === '/import') {
    ensureTabForRoute(path);
    syncActiveTab(path);
  } else if (path.startsWith('/model-registry')) {
    syncTopbarTabForRoute(path);
  }
  if (shell) shell.parentElement?.scrollTo(0, 0);
}

function currentPath() {
  const hashPart = location.hash.replace(/^#/, '').split('?')[0];
  if (hashPart) return normalizePath(hashPart) || DEFAULT_PATH;
  return pathFromLocation() || DEFAULT_PATH;
}

function syncHashFromPath(path) {
  if (!path || path === DEFAULT_PATH) return;
  const want = `#${path}`;
  if (location.hash === want) return;
  history.replaceState(null, '', `${location.pathname}${location.search}${want}`);
}

/** Re-apply route-driven nav selection (e.g. after an overlay panel closes). */
export function syncNavSelection() {
  const path = currentPath();
  const { match } = resolve(path);
  updateActiveNav(match, path);
}

function updateActiveNav(matchPath, fullPath = matchPath) {
  const onHome = matchPath === '/home' || matchPath === '/home-v2';

  document.querySelectorAll('.sidebar-nav-item').forEach((el) => {
    const href = el.getAttribute('href') || '';
    const path = href.replace('#', '');
    /* Prefix match keeps a module rail item active on its sub-routes
       (e.g. Ontology → #/ontology/models). */
    const on = path === matchPath || path.startsWith(`${matchPath}/`);
    el.classList.toggle('active', on);
    if (on) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
  document.querySelectorAll('.topbar-link[data-nav="home"]').forEach((el) => {
    el.classList.toggle('active', onHome);
    if (onHome) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });

  /* Secondary sub-nav (e.g. Ontology) — visible only while its module runs */
  const subnav = document.getElementById('sidebarSecondary');
  if (subnav) {
    let anyVisible = false;
    subnav.querySelectorAll('.subnav-item').forEach((el) => {
      const show = el.dataset.module === matchPath;
      el.hidden = !show;
      anyVisible = anyVisible || show;
      const on = show && el.getAttribute('href') === `#${fullPath}`;
      el.classList.toggle('active', on);
      if (on) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });
    subnav.classList.toggle('hidden', !anyVisible);
  }

  syncHomeTabState(onHome);
}

export function init() {
  const path = currentPath();
  if (!location.hash.replace(/^#/, '') && pathFromLocation()) {
    syncHashFromPath(path);
  }
  window.addEventListener('hashchange', () => navigate(currentPath()));
  navigate(path);
}
