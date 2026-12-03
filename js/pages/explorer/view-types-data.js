/* ============================================================
   view-types-data.js — Explorer Types sections (shared with Reports panel)
   ============================================================ */

export const SALES_MODIFIED = 'Last Modified 06 Oct 2025';

export const TYPES_SECTIONS = [
  {
    id: 'type-tables',
    label: 'Tables',
    iconId: 'ZR-table24',
    expanded: false,
    cards: [
      { title: 'Orders', modified: SALES_MODIFIED, thumb: 'ZR-table24', description: 'Super Store order line items', tags: ['Tables'] },
      { title: 'Returns', modified: SALES_MODIFIED, thumb: 'ZR-table24', description: 'Product returns by order', tags: ['Tables'] },
      { title: 'People', modified: SALES_MODIFIED, thumb: 'ZR-table24', description: 'Customers and regional managers', tags: ['Tables'] },
      { title: 'Products', modified: SALES_MODIFIED, thumb: 'ZR-table24', description: 'Product catalog with categories', tags: ['Tables'] },
    ],
  },
  {
    id: 'type-query-tables',
    label: 'Query Tables',
    iconId: 'ZR-query24',
    expanded: false,
    cards: [
      { title: 'Activities', modified: SALES_MODIFIED, thumb: 'ZR-query24', description: 'All Activities table, which contains all tasks, events and calls record.', tags: ['Query'], href: '#/query-table-view' },
      { title: 'Sales by Ship Mode Query', modified: SALES_MODIFIED, thumb: 'ZR-query24', description: 'Sales totals grouped by ship mode', tags: ['Query'], href: '#/query-table-view' },
      { title: 'Regional Profit Analysis', modified: SALES_MODIFIED, thumb: 'ZR-query24', description: 'Profit and sales by region and state', tags: ['Query'], href: '#/query-table-view' },
      { title: 'Product Category Sales Query', modified: SALES_MODIFIED, thumb: 'ZR-query24', description: 'Category and sub-category sales rollup', tags: ['Query'], href: '#/query-table-view' },
      { title: 'Year over Year Sales Query', modified: SALES_MODIFIED, thumb: 'ZR-query24', description: 'Sales comparison across 2010–2014', tags: ['Query'], href: '#/query-table-view' },
    ],
  },
  {
    id: 'type-charts',
    label: 'Charts',
    iconId: 'ZR-chart24',
    expanded: false,
    cards: [
      { title: 'Sales Trend by Year', modified: SALES_MODIFIED, thumb: 'ZR-chart24', description: 'Annual sales trend from 2010 to 2014', tags: ['Charts'] },
      { title: 'Profit by Category', modified: SALES_MODIFIED, thumb: 'ZR-chart24', description: 'Profit distribution across product categories', tags: ['Charts'] },
      { title: 'Sales by Segment', modified: SALES_MODIFIED, thumb: 'ZR-chart24', description: 'Consumer, Corporate, and Home Office split', tags: ['Charts'] },
      { title: 'Discount vs Profit', modified: SALES_MODIFIED, thumb: 'ZR-chart24', description: 'Discount impact on profit by region', tags: ['Charts'] },
    ],
  },
  {
    id: 'type-pivots',
    label: 'Pivots',
    iconId: 'ZR-pivot24',
    expanded: true,
    cards: [
      { title: 'Profit - Sum (% of Column)', modified: SALES_MODIFIED, thumb: 'ZR-pivot24', description: 'Profit as a percentage of column total', tags: ['Pivots'], href: '#/pivot-view' },
      { title: 'Profit and Sales for Year and Region', modified: SALES_MODIFIED, thumb: 'ZR-pivot24', description: 'Profit and sales by year and region', tags: ['Pivots'], href: '#/pivot-view' },
      { title: 'Profit distribution across Categories', modified: SALES_MODIFIED, thumb: 'ZR-pivot24', description: 'Profit share across product categories', tags: ['Pivots'], href: '#/pivot-view' },
      { title: 'Profit for Different Product Sub-Categories', modified: SALES_MODIFIED, thumb: 'ZR-pivot24', description: 'Profit breakdown by sub-category', tags: ['Pivots'], href: '#/pivot-view' },
      { title: 'Profits - Sum (Running Total)', modified: SALES_MODIFIED, thumb: 'ZR-pivot24', description: 'Running total of profit over time', tags: ['Pivots'], href: '#/pivot-view' },
      { title: 'Sales Pivot', modified: SALES_MODIFIED, thumb: 'ZR-pivot24', description: 'Sales totals by region and category', tags: ['Pivots'], href: '#/pivot-view' },
      { title: 'Sales, % Difference distribution across Years', modified: SALES_MODIFIED, thumb: 'ZR-pivot24', description: 'Year-over-year sales percent difference', tags: ['Pivots'], href: '#/pivot-view' },
    ],
  },
  {
    id: 'type-summary-views',
    label: 'Summary Views',
    iconId: 'ZR-summary24',
    expanded: false,
    cards: [
      { title: 'New Summary', modified: SALES_MODIFIED, thumb: 'ZR-summary24', description: 'Summary view of account expenses and totals', tags: ['Summary'], href: '#/summary-view' },
      { title: 'Sales Summary by Region', modified: SALES_MODIFIED, thumb: 'ZR-summary24', description: 'Regional sales totals and averages', tags: ['Summary'], href: '#/summary-view' },
      { title: 'Profit Summary by Segment', modified: SALES_MODIFIED, thumb: 'ZR-summary24', description: 'Profit summary for each customer segment', tags: ['Summary'], href: '#/summary-view' },
      { title: 'Discount Summary by Category', modified: SALES_MODIFIED, thumb: 'ZR-summary24', description: 'Average discount by product category', tags: ['Summary'], href: '#/summary-view' },
      { title: 'Quantity Summary by Ship Mode', modified: SALES_MODIFIED, thumb: 'ZR-summary24', description: 'Units shipped by mode and region', tags: ['Summary'], href: '#/summary-view' },
    ],
  },
  {
    id: 'type-tabular-reports',
    label: 'Tabular Reports',
    iconId: 'ZR-tabular24',
    expanded: false,
    cards: [
      { title: 'P&L For Range - Tabular View', modified: SALES_MODIFIED, thumb: 'ZR-tabular24', description: "Tabular view of P&L report for the range in 'Range' table", tags: ['Tabular'], href: '#/tabular-view' },
      { title: 'Super Store Sales Details', modified: SALES_MODIFIED, thumb: 'ZR-tabular24', description: 'Detailed sales rows with order metadata', tags: ['Tabular'], href: '#/tabular-view' },
      { title: 'Orders by Customer Report', modified: SALES_MODIFIED, thumb: 'ZR-tabular24', description: 'Order history grouped by customer', tags: ['Tabular'], href: '#/tabular-view' },
      { title: 'Product Performance Report', modified: SALES_MODIFIED, thumb: 'ZR-tabular24', description: 'Sales and profit by product', tags: ['Tabular'], href: '#/tabular-view' },
      { title: 'Regional Sales Report', modified: SALES_MODIFIED, thumb: 'ZR-tabular24', description: 'Sales breakdown by region and state', tags: ['Tabular'], href: '#/tabular-view' },
    ],
  },
  {
    id: 'type-dashboards',
    label: 'Dashboards',
    iconId: 'ZR-dashboard24',
    expanded: false,
    cards: [
      { title: 'Sales Overview Dashboard', modified: SALES_MODIFIED, thumb: 'ZR-dashboard24', description: 'KPI overview for Super Store sales', tags: ['Dashboards'] },
      { title: 'Regional Performance Dashboard', modified: SALES_MODIFIED, thumb: 'ZR-dashboard24', description: 'Regional sales and profit dashboard', tags: ['Dashboards'] },
    ],
  },
];

/** Type sections shown as extra groups in the Reports sidebar panel. */
export const REPORTS_PANEL_TYPE_IDS = [
  'type-pivots',
  'type-query-tables',
  'type-summary-views',
  'type-tabular-reports',
];

function cardRoute(card) {
  if (card.href) return card.href.replace(/^#/, '');
  return '/explorer';
}

/**
 * Map Explorer type sections to tree-panel groups for the Reports module panel.
 * @param {string[]} [sectionIds]
 */
export function typeSectionsToTreeGroups(sectionIds = REPORTS_PANEL_TYPE_IDS) {
  const idSet = new Set(sectionIds);
  return TYPES_SECTIONS.filter((section) => idSet.has(section.id)).map((section) => ({
    label: section.label,
    items: (section.cards || []).map((card) => ({
      icon: section.iconId,
      label: card.title,
      route: cardRoute(card),
      sectionId: section.id,
      viewTitle: card.title,
    })),
  }));
}
