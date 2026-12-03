/* ============================================================
   data-panel-data.js — Data panel tree groups by view-by
   ============================================================ */

import { TYPES_SECTIONS } from '../pages/explorer/view-types-data.js';

const DATA_ROUTE = '/data';

const TABLES = [
  'Vendors', 'Accounts', 'Cases', 'Contacts', 'Leads', 'Opportunities', 'Orders',
  'Price List Items', 'Price Lists', 'Product', 'Quotes', 'Users',
];

function tableItems(names) {
  return names.map((label) => ({
    icon: 'ZR-table24',
    label,
    route: DATA_ROUTE,
  }));
}

const FOLDER_GROUPS = [
  {
    label: 'Table & Reports',
    items: tableItems(TABLES),
  },
];

const RELATED_GROUPS = [
  {
    label: 'Zoho SalesIQ Modules (Data)',
    items: [
      { icon: 'ZR-table24', label: 'Agent Performance', route: DATA_ROUTE },
    ],
  },
  {
    label: 'Super Store',
    items: tableItems(['Orders', 'Returns', 'People', 'Products']),
  },
];

const TYPES_GROUPS = (TYPES_SECTIONS.find((section) => section.id === 'type-tables')?.cards || [])
  .map((card) => ({
    icon: 'ZR-table24',
    label: card.title,
    route: DATA_ROUTE,
  }));

const CLASSIFIED_GROUPS = [
  {
    label: 'Recently Viewed',
    items: tableItems(['Tasks', 'Milestones', 'Users']),
  },
  {
    label: 'Recently Modified',
    items: tableItems(['Orders', 'Returns', 'People']),
  },
];

/** @param {string} viewById */
export function getDataPanelGroups(viewById = 'folder') {
  switch (viewById) {
    case 'related':
      return RELATED_GROUPS;
    case 'types':
      return [{ label: 'Tables', items: TYPES_GROUPS }];
    case 'classified':
      return CLASSIFIED_GROUPS;
    case 'folder':
    default:
      return FOLDER_GROUPS;
  }
}
