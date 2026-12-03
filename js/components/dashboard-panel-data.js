/* ============================================================
   dashboard-panel-data.js — Dashboard panel tree groups by view-by
   ============================================================ */

import {
  DASHBOARD_CATALOG,
  dashboardRouteFromSlug,
} from '../view-routes.js';

const FOLDER_SLUGS = [
  'chat-overview',
  'gold-vs-total-newtabl',
  'csvparser-tests-analysis',
  'gold-vs-total',
];

const FOLDER_GROUPS = [
  {
    label: 'Dashboards',
    items: [{ slug: 'chat-overview' }],
  },
  {
    label: 'Table & Reports',
    items: [{ slug: 'gold-vs-total-newtabl' }],
  },
  {
    label: 'Auto Generated Reports',
    items: [{ slug: 'csvparser-tests-analysis' }],
  },
  {
    label: 'Gold VS Total',
    items: [{ slug: 'gold-vs-total' }],
  },
];

function slugItems(slugs) {
  return slugs.map((slug) => ({
    icon: 'ZR-dashboard24',
    label: DASHBOARD_CATALOG[slug].title,
    route: dashboardRouteFromSlug(slug),
  }));
}

function groupsFromFolderLayout(layout) {
  return layout.map(({ label, items }) => ({
    label,
    items: slugItems(items.map(({ slug }) => slug)),
  }));
}

const RELATED_GROUPS = groupsFromFolderLayout([
  {
    label: 'Visits & Events',
    items: [{ slug: 'chat-overview' }],
  },
  {
    label: 'Marketing',
    items: [{ slug: 'gold-vs-total' }],
  },
]);

const TYPES_GROUPS = [
  {
    label: 'Dashboards',
    items: slugItems(FOLDER_SLUGS),
  },
];

const CLASSIFIED_GROUPS = [
  {
    label: 'Recently Viewed',
    items: slugItems(['chat-overview', 'gold-vs-total']),
  },
  {
    label: 'Recently Modified',
    items: slugItems(['csvparser-tests-analysis', 'gold-vs-total-newtabl']),
  },
];

/** @param {string} viewById */
export function getDashboardPanelGroups(viewById = 'folder') {
  switch (viewById) {
    case 'related':
      return RELATED_GROUPS;
    case 'types':
      return TYPES_GROUPS;
    case 'classified':
      return CLASSIFIED_GROUPS;
    case 'folder':
    default:
      return groupsFromFolderLayout(FOLDER_GROUPS);
  }
}
