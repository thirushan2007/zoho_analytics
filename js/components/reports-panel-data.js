/* ============================================================
   reports-panel-data.js — Reports panel tree groups by view-by
   ============================================================ */

import { typeSectionsToTreeGroups } from '../pages/explorer/view-types-data.js';

const REPORT_ROUTE = '/reports/view';

/** Folder view — Figma / product: Project & Milestone Reports */
const FOLDER_GROUPS = [
  {
    label: 'Project & Milestone Reports',
    items: [
      { icon: 'ZR-chart24', label: 'User-wise Milestone Completion', route: REPORT_ROUTE },
      { icon: 'ZR-chart24', label: 'Target Milestones vs Actual Compl...', route: REPORT_ROUTE },
      { icon: 'ZR-chart24', label: 'Top 5 Delayed Open Milestones', route: REPORT_ROUTE },
      { icon: 'ZR-chart24', label: 'Tasks Status across all Milestones', route: REPORT_ROUTE },
      { icon: 'ZR-chart24', label: 'Projects - Planned vs Actual Time S...', route: REPORT_ROUTE },
      { icon: 'ZR-chart24', label: 'Project-wise Milestone Status', route: REPORT_ROUTE },
      { icon: 'ZR-summary24', label: 'Slowest Milestones', route: REPORT_ROUTE },
      { icon: 'ZR-chart24', label: 'Projects Estimation Accuracy', route: REPORT_ROUTE },
    ],
  },
];

const RELATED_GROUPS = [
  {
    label: 'Zoho Reports Team',
    items: [
      { icon: 'ZR-pivot24', label: 'Q1 2026 - Tasks Status', route: REPORT_ROUTE },
      { icon: 'ZR-pivot24', label: 'Milestones list', route: REPORT_ROUTE },
      { icon: 'ZR-chart24', label: 'Member Wise Task Count', route: REPORT_ROUTE },
      { icon: 'ZR-chart24', label: 'Viz Ownerwise Task Count', route: REPORT_ROUTE },
      { icon: 'ZR-tabular24', label: 'Viz Task Listing', route: REPORT_ROUTE },
    ],
  },
  {
    label: 'Users',
    items: [
      { icon: 'ZR-table24', label: 'Active Users', route: REPORT_ROUTE },
      { icon: 'ZR-chart24', label: 'Users by Role', route: REPORT_ROUTE },
    ],
  },
  {
    label: 'Tasks',
    items: [
      { icon: 'ZR-chart24', label: 'Top 5 Members with Open Tasks', route: REPORT_ROUTE },
      { icon: 'ZR-chart24', label: 'Top 10 Owners with Delayed Tasks', route: REPORT_ROUTE },
      { icon: 'ZR-pivot24', label: 'Top 10 Delayed Tasks', route: REPORT_ROUTE },
      { icon: 'ZR-pivot24', label: 'Task Progress Overview', route: REPORT_ROUTE },
    ],
  },
];

const CLASSIFIED_GROUPS = [
  {
    label: 'Recently Modified',
    items: [
      { icon: 'ZR-query24', label: 'Derived Resource Utilization', route: REPORT_ROUTE },
      { icon: 'ZR-query24', label: 'Derived Task Details', route: REPORT_ROUTE },
      { icon: 'ZR-query24', label: 'First Level Sub-Tasks', route: REPORT_ROUTE },
      { icon: 'ZR-query24', label: 'Chat Overview Dashboard', route: REPORT_ROUTE },
    ],
  },
  {
    label: 'Favorites',
    items: [
      {
        icon: 'ZR-pivot24',
        label: 'Q4 2025 - Q1 2026 - Agent Performance',
        route: REPORT_ROUTE,
      },
    ],
  },
  {
    label: 'Recently Viewed',
    items: [
      { icon: 'ZR-chart24', label: 'Task Work Hours Plan', route: REPORT_ROUTE },
      { icon: 'ZR-chart24', label: 'Pending Tasks across Projects', route: REPORT_ROUTE },
      { icon: 'ZR-chart24', label: 'Month over Month Visits', route: REPORT_ROUTE },
    ],
  },
  {
    label: 'Recently Created',
    items: [
      { icon: 'ZR-chart24', label: 'Distribution of Component', route: REPORT_ROUTE },
      { icon: 'ZR-chart24', label: 'Distribution of Category', route: REPORT_ROUTE },
    ],
  },
];

/** @param {string} viewById */
export function getReportsPanelGroups(viewById = 'folder') {
  switch (viewById) {
    case 'related':
      return RELATED_GROUPS;
    case 'types':
      return typeSectionsToTreeGroups();
    case 'classified':
      return CLASSIFIED_GROUPS;
    case 'folder':
    default:
      return FOLDER_GROUPS;
  }
}
