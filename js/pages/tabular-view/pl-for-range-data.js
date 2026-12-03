/* ============================================================
   pl-for-range-data.js — P&L For Range tabular report mock data
   ============================================================ */

export const TABULAR_VIEW = {
  title: 'P&L For Range - Tabular View',
  description: "Tabular view of P&L report for the range in 'Range' table",
};

/** @typedef {'section'|'line'|'subtotal'|'total'} PlRowKind */

/**
 * @type {Array<{
 *   kind: PlRowKind,
 *   type?: string,
 *   account?: string,
 *   label?: string,
 *   total?: string,
 *   negative?: boolean,
 * }>}
 */
export const PL_ROWS = [
  { kind: 'line', type: 'INCOME', account: 'Sales', total: '$181,689.450' },
  { kind: 'line', account: 'General Income', total: '$12,450.120' },
  { kind: 'line', account: 'Other Charges', total: '$8,320.500' },
  { kind: 'line', account: 'Shipping Charge', total: '$4,180.000' },
  { kind: 'line', account: 'Discount', total: '($2,140.250)', negative: true },
  { kind: 'line', account: 'Late Fee Income', total: '$980.400' },
  { kind: 'line', account: 'Interest Income', total: '$1,250.750' },
  { kind: 'subtotal', label: 'TOTAL OPERATING INCOME', total: '$181,689.450' },
  { kind: 'subtotal', label: 'COST OF GOODS SOLD', total: '($160.880)', negative: true },
  { kind: 'subtotal', label: 'GROSS PROFIT', total: '$181,850.330' },
  { kind: 'section', type: 'EXPENSE' },
  { kind: 'line', account: 'Other Expenses', total: '($68,366.870)', negative: true },
  { kind: 'line', account: 'Salaries and Employee Wages', total: '($22,450.120)', negative: true },
  { kind: 'line', account: 'Credit Card Charges', total: '($8,920.340)', negative: true },
  { kind: 'line', account: 'Travel Expense', total: '($4,180.560)', negative: true },
  { kind: 'line', account: 'IT and Internet Expenses', total: '($3,749.040)', negative: true },
  { kind: 'subtotal', label: 'TOTAL OPERATING EXPENSE', total: '($107,666.930)', negative: true },
  { kind: 'subtotal', label: 'OPERATING PROFIT', total: '$289,517.260' },
  { kind: 'subtotal', label: 'TOTAL NON OPERATING INCOME/EXPENSE', total: '' },
  { kind: 'total', label: 'NET PROFIT/LOSS', total: '$289,517.260' },
];
