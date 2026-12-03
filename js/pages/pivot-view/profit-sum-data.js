/* Super Store pivot sample — Profit - Sum (% of Column) */

export const PIVOT_VIEW = {
  title: 'Profit - Sum (% of Column)',
  description: 'Pivot table for product category and region-wise profits as a percentage of overall profits.',
};

export const REGIONS = ['West', 'East', 'Central'];

const z = () => ({ profit: '0.0%', cost: '$0', sales: '$0' });
const r = (profit, cost, sales) => ({
  profit,
  cost: `$${cost}`,
  sales: `$${sales}`,
});

/** @typedef {{ profit: string, cost: string, sales: string }} RegionMetrics */

/**
 * @type {Array<{
 *   kind: 'category' | 'product',
 *   category: string,
 *   product?: string,
 *   west: RegionMetrics,
 *   east: RegionMetrics,
 *   central: RegionMetrics,
 * }>}
 */
export const PIVOT_ROWS = [
  {
    kind: 'category',
    category: 'Furniture',
    west: r('1.3%', '28,060', '47,184'),
    east: r('0.6%', '15,456', '26,616'),
    central: r('0.8%', '18,416', '29,408'),
  },
  { kind: 'product', category: 'Furniture', product: 'Clocks', west: z(), east: z(), central: z() },
  {
    kind: 'product',
    category: 'Furniture',
    product: 'End Tables',
    west: r('0.3%', '5,696', '10,224'),
    east: r('0.1%', '1,808', '3,492'),
    central: r('0.1%', '2,032', '3,664'),
  },
  { kind: 'product', category: 'Furniture', product: 'Frames', west: z(), east: z(), central: z() },
  {
    kind: 'product',
    category: 'Furniture',
    product: 'Furnishings',
    west: r('0.2%', '4,608', '7,328'),
    east: r('0.1%', '2,464', '4,092'),
    central: r('0.1%', '2,464', '4,092'),
  },
  {
    kind: 'product',
    category: 'Furniture',
    product: 'Meeting Room Tables',
    west: r('0.2%', '4,608', '7,328'),
    east: r('0.1%', '2,464', '4,092'),
    central: r('0.1%', '2,464', '4,092'),
  },
  {
    kind: 'product',
    category: 'Furniture',
    product: 'Office Chairs',
    west: r('0.1%', '1,936', '3,472'),
    east: r('0.0%', '944', '1,792'),
    central: r('0.0%', '944', '1,792'),
  },
  { kind: 'product', category: 'Furniture', product: 'Office Machines', west: z(), east: z(), central: z() },
  {
    kind: 'product',
    category: 'Furniture',
    product: 'Storage Cabinets',
    west: r('0.1%', '2,880', '4,848'),
    east: r('0.0%', '912', '1,728'),
    central: r('0.1%', '2,032', '3,664'),
  },
  {
    kind: 'product',
    category: 'Furniture',
    product: 'Tables',
    west: r('0.5%', '8,332', '13,936'),
    east: r('0.2%', '4,864', '8,420'),
    central: r('0.3%', '5,480', '9,496'),
  },
  {
    kind: 'category',
    category: 'Grocery',
    west: r('0.4%', '8,640', '14,560'),
    east: r('0.2%', '4,320', '7,280'),
    central: r('0.3%', '6,480', '10,920'),
  },
  {
    kind: 'product',
    category: 'Grocery',
    product: 'Baking Goods',
    west: r('0.1%', '2,160', '3,640'),
    east: r('0.0%', '1,080', '1,820'),
    central: r('0.1%', '1,620', '2,730'),
  },
  {
    kind: 'product',
    category: 'Grocery',
    product: 'Beverages',
    west: r('0.1%', '2,160', '3,640'),
    east: r('0.1%', '1,080', '1,820'),
    central: r('0.1%', '1,620', '2,730'),
  },
  {
    kind: 'product',
    category: 'Grocery',
    product: 'Breakfast Foods',
    west: r('0.1%', '2,160', '3,640'),
    east: r('0.0%', '1,080', '1,820'),
    central: r('0.0%', '1,080', '1,820'),
  },
  {
    kind: 'category',
    category: 'Stationery',
    west: r('0.3%', '6,480', '10,920'),
    east: r('0.2%', '4,320', '7,280'),
    central: r('0.2%', '4,320', '7,280'),
  },
  {
    kind: 'product',
    category: 'Stationery',
    product: 'Envelopes',
    west: r('0.1%', '2,160', '3,640'),
    east: r('0.0%', '1,080', '1,820'),
    central: r('0.1%', '1,620', '2,730'),
  },
  {
    kind: 'product',
    category: 'Stationery',
    product: 'Pens',
    west: r('0.1%', '2,160', '3,640'),
    east: r('0.1%', '1,620', '2,730'),
    central: r('0.0%', '1,080', '1,820'),
  },
  {
    kind: 'product',
    category: 'Stationery',
    product: 'Rubber Bands',
    west: r('0.1%', '2,160', '3,640'),
    east: r('0.0%', '1,620', '2,730'),
    central: r('0.1%', '1,620', '2,730'),
  },
];
