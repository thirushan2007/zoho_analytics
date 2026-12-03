/* ============================================================
   new-summary-data.js — New Summary view mock data
   ============================================================ */

export const SUMMARY_VIEW = {
  title: 'New Summary',
  description: 'Summary view of account expenses and totals.',
};

/**
 * @typedef {object} SummaryRow
 * @property {string} accountId
 * @property {string} accountName
 * @property {string} description
 * @property {string} accountType
 * @property {string} currencyCode
 * @property {string} [accountsAccountId]
 * @property {string} total
 */

/** @type {SummaryRow[]} */
export const SUMMARY_ROWS = [
  {
    accountId: '87370000000000400',
    accountName: 'Office Supplies',
    description:
      'All expenses on purchasing office supplies like stationery are recorded into this account.',
    accountType: 'Expense',
    currencyCode: 'USD',
    total: '$794,232.22',
  },
  {
    accountId: '87370000000000403',
    accountName: 'Advertising And Marketing',
    description:
      'Your expenses on promotional, marketing and advertising activities like banners, web ads, trade shows, etc. are recorded in this account.',
    accountType: 'Expense',
    currencyCode: 'USD',
    total: '$1,017,479.33',
  },
  {
    accountId: '87370000000000409',
    accountName: 'Bank Fees and Charges',
    description:
      'Any bank fees levied is recorded into the bank fees and charges account. A bank account maintenance fee or a transaction fee is an example.',
    accountType: 'Expense',
    currencyCode: 'USD',
    total: '$1,291,046.10',
  },
  {
    accountId: '87370000000000412',
    accountName: 'Credit Card Charges',
    description:
      'Service fees charged by credit card companies for transactions are recorded into this account.',
    accountType: 'Expense',
    currencyCode: 'USD',
    total: '$542,118.45',
  },
  {
    accountId: '87370000000000415',
    accountName: 'Travel Expense',
    description:
      'Expenses on business travels like hotel bookings, flight charges, etc. are recorded into this account.',
    accountType: 'Expense',
    currencyCode: 'USD',
    total: '$368,902.17',
  },
  {
    accountId: '87370000000000418',
    accountName: 'IT and Internet Expenses',
    description:
      'Money spent on your IT infrastructure and internet usage is recorded into this account.',
    accountType: 'Expense',
    currencyCode: 'USD',
    total: '$215,640.88',
  },
  {
    accountId: '87370000000000421',
    accountName: 'Salaries and Employee Wages',
    description:
      'Salaries for your employees and the payments made to workers who are hired on contract are recorded under this account.',
    accountType: 'Expense',
    currencyCode: 'USD',
    total: '$2,184,750.00',
  },
];
