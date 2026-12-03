/* ============================================================
   view-routes.js — View types for left nav + topbar tabs
   ============================================================ */

import { storedTableLabel } from './pages/data/table-data.js';
import { storedOntologyLabel } from './pages/ontology/ontology-store.js';

export const VIEW_TYPES = [
  {
    id: 'data-table',
    navLabel: 'Data Table',
    route: '/data/table',
    icon: 'ZR-table24',
    tabLabel: 'Vendors',
    session: { key: 'dl-selected-table', value: 'Vendors' },
  },

  {
    id: 'reports',
    navLabel: 'Reports',
    route: '/reports/view',
    icon: 'ZR-chart24',
    tabLabel: 'Availability vs Performance',
    session: { key: 'rp-selected-report', value: 'Availability vs Performance' },
  },
  {
    id: 'query-tables',
    navLabel: 'Query Tables',
    route: '/query-table-view',
    icon: 'ZR-query24',
    tabLabel: 'Activities',
    session: { key: 'qt-selected-view', value: 'Activities' },
  },
  {
    id: 'pivots',
    navLabel: 'Pivots',
    route: '/pivot-view',
    icon: 'ZR-pivot24',
    tabLabel: 'Profit - Sum (% of Column)',
    session: { key: 'pv-selected-view', value: 'Profit - Sum (% of Column)' },
  },
  {
    id: 'summary-views',
    navLabel: 'Summary Views',
    route: '/summary-view',
    icon: 'ZR-summary24',
    tabLabel: 'New Summary',
    session: { key: 'sv-selected-view', value: 'New Summary' },
  },
  {
    id: 'tabular-reports',
    navLabel: 'Tabular Reports',
    route: '/tabular-view',
    icon: 'ZR-tabular24',
    tabLabel: 'P&L For Range - Tabular View',
    session: { key: 'tv-selected-view', value: 'P&L For Range - Tabular View' },
  },
  {
    id: 'ontology-model',
    navLabel: 'Model Editor',
    route: '/data/model-editor',
    icon: 'ZR-modelDiagram',
    /* Must match an entity in data/ontology-models.json — the definer
       resolves its columns + relationships by this label / id. */
    tabLabel: 'Customer',
    session: { key: 'ont-selected-model', value: 'Customer' },
  },
  {
    /* Matches /data/ontology/<id> only — the bare list view is a Data
       sub-tab, not a product tab (see matchViewRoute). */
    id: 'ontology',
    navLabel: 'Ontology',
    route: '/data/ontology',
    icon: 'ZR-modelDiagram',
    tabLabel: 'Ontology',
  },

];

export const DASHBOARD_SESSION_KEY = 'db-selected-dashboard';

/** Sidebar + tab catalog — slug keys match /dashboards/{slug} routes. */
export const DASHBOARD_CATALOG = {
  'chat-overview': {
    title: 'Chat Overview Dashboard',
    src: './dashboards/chat-overview/index.html',
  },
  'gold-vs-total-newtabl': {
    title: 'Gold VS Total Dashboard-NewTabl...',
  },
  'csvparser-tests-analysis': {
    title: 'CsvparserTests Analysis Dash...',
  },
  'gold-vs-total': {
    title: 'Gold VS Total Dashboard',
  },
};

/** @param {string} slug */
export function dashboardRouteFromSlug(slug) {
  return `/dashboards/${slug}`;
}

/** @param {string} path */
export function isDashboardRoute(path) {
  return path.startsWith('/dashboards/');
}

/** @param {string} path */
export function matchDashboardRoute(path) {
  if (!isDashboardRoute(path)) return null;
  return {
    route: path,
    icon: 'ZR-dashboard24',
    session: { key: DASHBOARD_SESSION_KEY },
  };
}

/** @param {string} path */
export function dashboardTabLabel(path) {
  const stored = sessionStorage.getItem(DASHBOARD_SESSION_KEY);
  if (stored) return stored;

  const slug = path.split('/').filter(Boolean)[1];
  if (slug && DASHBOARD_CATALOG[slug]) return DASHBOARD_CATALOG[slug].title;
  if (slug) {
    return slug
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }
  return 'Dashboard';
}

/** Canonical route for tab identity (avoids /reports vs /reports/view duplicates). */
export function normalizeViewRoute(path) {
  if (path === '/reports' || path.startsWith('/reports/')) {
    return '/reports/view';
  }
  return path;
}

/** View routes whose sub-path carries the entity id — the tab route
    keeps the full path so refresh / tab clicks restore the entity
    (/data/table/crm_leads, not bare /data/table). */
export function keepsFullPath(path) {
  return path.startsWith('/reports')
    || path.startsWith('/data/table/')
    || path.startsWith('/data/ontology/');
}


/** @param {string} path — hash path without # */
export function matchViewRoute(path) {
  if (path.startsWith('/reports')) {
    return VIEW_TYPES.find((v) => v.id === 'reports');
  }
  return VIEW_TYPES.find((v) => {
    if (v.id === 'ontology') return path.startsWith(`${v.route}/`);
    return path === v.route || path.startsWith(`${v.route}/`);
  });
}

/** Resolve tab id for a route (one tab per view type). */
export function tabIdForRoute(path) {
  return matchViewRoute(path)?.id || path;
}

/** @param {string} path */
export function tabLabelForRoute(path) {
  if (isDashboardRoute(path)) return dashboardTabLabel(path);

  if (path === '/data/edit-design') {
    const table = sessionStorage.getItem('dl-selected-table') || 'Vendors';
    return `Edit Design: ${table}`;
  }

  if (path === '/data/model-diagram') {
    return 'Model Diagram';
  }

  const view = matchViewRoute(path);
  if (!view) return path.replace(/^\//, '');
  /* /data/table/<id> — label comes from the table id (session map →
     prettified id) so a refreshed tab keeps the same identity. */
  if (view.id === 'data-table' && path.startsWith('/data/table/')) {
    const id = path.slice('/data/table/'.length);
    const label = storedTableLabel(id);
    if (label) return label;
  }
  /* /data/ontology/<id> — label comes from the ontology id (session
     map) so a refreshed tab keeps the same identity. */
  if (view.id === 'ontology' && path.startsWith('/data/ontology/')) {
    const id = path.slice('/data/ontology/'.length);
    const label = storedOntologyLabel(id);
    if (label) return label;
  }
  if (view.session?.key) {
    const stored = sessionStorage.getItem(view.session.key);
    if (stored) return stored;
  }
  return view.tabLabel;
}


/** @param {string} path */
export function iconForRoute(path) {
  if (isDashboardRoute(path)) return 'ZR-dashboard24';
  if (path === '/data/model-diagram') return 'ZR-modelDiagram';
  return matchViewRoute(path)?.icon || 'ZA-dashboard-tab';
}

/** @param {typeof VIEW_TYPES[number]} viewType */
export function applyViewSession(viewType) {
  if (viewType.session?.key && viewType.session?.value) {
    sessionStorage.setItem(viewType.session.key, viewType.session.value);
  }
}
