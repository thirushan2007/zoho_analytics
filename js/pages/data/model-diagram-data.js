/* Mock ER diagram — workspace tables (Vendors context) */

/** @type {{ id: string, label: string, x: number, y: number, focus?: boolean, columns: string[] }[]} */
export const MODEL_DIAGRAM_NODES = [
  {
    id: 'accounts',
    label: 'Accounts',
    x: 48,
    y: 56,
    columns: ['ACCOUNTID', 'Account Name', 'Account Owner'],
  },
  {
    id: 'contacts',
    label: 'Contacts',
    x: 48,
    y: 248,
    columns: ['CONTACTID', 'Full Name', 'Email'],
  },
  {
    id: 'vendors',
    label: 'Vendors',
    x: 360,
    y: 152,
    focus: true,
    columns: ['ID', 'Vendor Name', 'GL Account'],
  },
  {
    id: 'products',
    label: 'Product',
    x: 672,
    y: 56,
    columns: ['PRODUCTID', 'Product Name', 'Unit Price'],
  },
  {
    id: 'orders',
    label: 'Orders',
    x: 672,
    y: 248,
    columns: ['ORDERID', 'Order Name', 'Grand Total'],
  },
  {
    id: 'gl',
    label: 'Chart of Accounts',
    x: 360,
    y: 360,
    columns: ['Account ID', 'Account Name'],
  },
];

/** @type {{ from: string, to: string, label?: string }[]} */
export const MODEL_DIAGRAM_EDGES = [
  { from: 'accounts', to: 'vendors', label: '1 : N' },
  { from: 'contacts', to: 'accounts', label: 'N : 1' },
  { from: 'vendors', to: 'gl', label: 'N : 1' },
  { from: 'orders', to: 'accounts', label: 'N : 1' },
  { from: 'orders', to: 'products', label: 'N : M' },
];
