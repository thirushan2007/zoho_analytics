/* ============================================================
   open-view-tab.js — Shared open-view → topbar tab behaviour
   Used by Explorer, Reports/Data/Dashboard side panels
   ============================================================ */

import { openTab } from './components/topbar-tabs.js';
import {
  DASHBOARD_CATALOG,
  DASHBOARD_SESSION_KEY,
  dashboardRouteFromSlug,
  iconForRoute,
  normalizeViewRoute,
  tabIdForRoute,
} from './view-routes.js';

const SESSION_BY_ROUTE = [
  { test: (route) => route.startsWith('/dashboards/'), key: DASHBOARD_SESSION_KEY },
  { test: (route) => route === '/pivot-view', key: 'pv-selected-view' },
  { test: (route) => route === '/tabular-view', key: 'tv-selected-view' },
  { test: (route) => route === '/summary-view', key: 'sv-selected-view' },
  { test: (route) => route === '/query-table-view', key: 'qt-selected-view' },
  { test: (route) => route === '/data', key: 'dl-selected-table' },
  { test: (route) => route.startsWith('/reports'), key: 'rp-selected-report' },
];

/** @param {string} thumb */
export function inferViewTypeFromThumb(thumb = '') {
  if (thumb.includes('dashboard')) return 'dashboard';
  if (thumb.includes('query')) return 'query';
  if (thumb.includes('pivot')) return 'pivot';
  if (thumb.includes('summary')) return 'summary';
  if (thumb.includes('tabular')) return 'tabular';
  if (thumb.includes('table')) return 'table';
  return 'chart';
}

/** @param {string} title */
function dashboardSlugForTitle(title = '') {
  const match = Object.entries(DASHBOARD_CATALOG).find(([, entry]) => entry.title === title);
  if (match) return match[0];
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Resolve a hash path for a view from explicit href or thumb/type metadata.
 * @param {{ href?: string, thumb?: string, type?: string, title?: string }} opts
 */
export function resolveViewRoute({ href = '', thumb = '', type = '', title = '' } = {}) {
  if (href) return href.replace(/^#/, '');

  const viewType = type || inferViewTypeFromThumb(thumb);
  switch (viewType) {
    case 'dashboard':
      return dashboardRouteFromSlug(dashboardSlugForTitle(title));
    case 'table':
      return '/data';
    case 'query':
      return '/query-table-view';
    case 'pivot':
      return '/pivot-view';
    case 'summary':
      return '/summary-view';
    case 'tabular':
      return '/tabular-view';
    case 'chart':
    default:
      return '/reports/view';
  }
}

/** @param {string} route @param {string} title */
export function applyViewSessionForRoute(route, title) {
  if (!title) return;
  const path = normalizeViewRoute(route.replace(/^#/, ''));
  const rule = SESSION_BY_ROUTE.find(({ test }) => test(path));
  if (rule) sessionStorage.setItem(rule.key, title);
}

/**
 * Open or focus a topbar tab and optionally navigate to the view route.
 * @param {{ route: string, label: string, navigate?: boolean }} opts
 */
export function openViewTab({ route, label, iconId, navigate = true }) {
  const path = route.replace(/^#/, '');
  applyViewSessionForRoute(path, label);
  openTab({
    route: path,
    label,
    iconId: iconId || iconForRoute(path),
    id: tabIdForRoute(path),
    navigate,
  });
}
