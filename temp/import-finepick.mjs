#!/usr/bin/env node
/* import-finepick.mjs — FinePick raw-table import (one-off)

   Reads temp/finepick-extracted.json (output of extract-finepick.mjs)
   and merges the 41 genuinely-new raw source tables into
   data/source-tables.json. ADDITIVE ONLY — existing tables are never
   touched.

   Decisions (see temp/finepick-tables-summary.txt Part 4):
   - 8 same-system overlaps are SKIPPED (thinner shape; the app already
     carries richer versions): CRM_Accounts/Contacts/Deals/Sales_Orders,
     DESK_Tickets/Contacts/Agents/Departments.
   - New source groups: hs (HubSpot), sapmm (SAP MM), sapfi (SAP FI),
     sf (Snowflake POS), az (Azure App & OMS). CRM_Club_Memberships
     joins the existing crm group; DESK_Customer_Happiness joins
     helpdesk.
   - Type mapping: Decimal -> Number. The consumer union is closed
     (Text/Number/Currency/Date/DateTime/Boolean — TYPE_ICON in
     pages/data.js + node-panel.js, TYPE_MAP in field-mapping-data.js),
     so Decimal is imported as the ZA "Number (with decimal)" type.
   - Keys: PK -> key:"PK"; PKFK -> key:"PK" + lookup; FK -> lookup only
     (matches existing convention: FK columns carry "lookup", no key).
   - Lookups come from the 49 raw FinePick joins (conformed-model joins
     are ignored). Parent column = the parent table's PK.
   - Cross-system joins into skipped tables are rewired to the app's
     equivalent tables:
       CRM_Club_Memberships.Contact        -> crm_contacts.Id
       DESK_Customer_Happiness.ticketId    -> helpdesk_tickets.ID

   Run: node temp/import-finepick.mjs
   Afterwards: npm run generate:data  (rows) + npm run verify:data    */

import { readFileSync, writeFileSync } from 'node:fs';

const ROOT = new URL('..', import.meta.url).pathname;
const app = JSON.parse(readFileSync(ROOT + 'data/source-tables.json', 'utf8'));
const fine = JSON.parse(readFileSync(ROOT + 'temp/finepick-extracted.json', 'utf8'));

/* ── Configuration ─────────────────────────────────────────── */

/* FinePick tables already represented (richer) in the app. */
const SKIP = new Set([
  'CRM_Accounts', 'CRM_Contacts', 'CRM_Deals', 'CRM_Sales_Orders',
  'DESK_Tickets', 'DESK_Contacts', 'DESK_Agents', 'DESK_Departments',
]);

/* FinePick system id -> app source group. crm/helpdesk exist; the
   other five are appended in this order. */
const GROUP_ID = { crm: 'crm', desk: 'helpdesk', hs: 'hs', sapmm: 'sapmm', sapfi: 'sapfi', sf: 'sf', az: 'az' };
const NEW_GROUPS = [
  { id: 'hs', label: 'HubSpot', fullLabel: 'HubSpot' },
  { id: 'sapmm', label: 'SAP MM', fullLabel: 'SAP Inventory and Purchasing' },
  { id: 'sapfi', label: 'SAP FI', fullLabel: 'SAP Finance' },
  { id: 'sf', label: 'Snowflake POS', fullLabel: 'Snowflake POS' },
  { id: 'az', label: 'Azure', fullLabel: 'Azure App and OMS' },
];

/* Table-id prefix per app group (both SAP groups share sap_). */
const ID_PREFIX = { crm: 'crm_', helpdesk: 'helpdesk_', hs: 'hs_', sapmm: 'sap_', sapfi: 'sap_', sf: 'sf_', az: 'az_' };

/* Joins whose parent was skipped (thinner app version) — rewired to
   the app's equivalent table + PK column. */
const CROSS_PARENT = {
  CRM_Contacts: { table: 'crm_contacts', column: 'Id' },
  DESK_Tickets: { table: 'helpdesk_tickets', column: 'ID' },
};

/* Decimal -> Number (closed consumer type union; see header). */
const TYPE = { Text: 'Text', Number: 'Number', Decimal: 'Number', Date: 'Date', DateTime: 'DateTime', Boolean: 'Boolean' };

/* Mock row counts shown in the tables list (string, like existing). */
const ROWS = {
  CRM_Club_Memberships: '412',
  HS_contacts: '18,540', HS_companies: '2,140', HS_campaigns: '86', HS_marketing_emails: '412', HS_email_events: '96,300',
  DESK_Customer_Happiness: '1,248',
  SAP_T001W: '58', SAP_LFA1: '1,420', SAP_MARA: '12,600', SAP_MAKT: '25,200', SAP_MCH1: '34,800',
  SAP_BATCH_CLASS: '52,100', SAP_MCHB: '148,000', SAP_EINA: '9,800', SAP_EINE: '9,400',
  SAP_EKKO: '18,200', SAP_EKPO: '46,700', SAP_LIKP: '21,300', SAP_LIPS: '39,500',
  SAP_MATDOC: '182,000', SAP_QALS: '7,600', SAP_QAVE: '7,400', SAP_EWM_ORDIM_C: '96,400',
  SAP_RBKP: '15,800', SAP_RSEG: '38,900', SAP_ACDOCA: '1,240,000', SAP_ACDOCP: '86,000', SAP_SKA1: '312',
  SF_POS_TRANSACTION_HEADER: '2,140,000', SF_POS_TRANSACTION_LINE: '5,860,000', SF_POS_TENDER: '2,480,000',
  SF_POS_PROMOTION: '148', SF_STORE_TRAFFIC: '1,680,000',
  AZ_APP_USERS: '84,200', AZ_APP_SESSIONS: '1,120,000', AZ_APP_EVENTS: '8,400,000',
  AZ_OMS_ORDERS: '312,000', AZ_OMS_ORDER_LINES: '764,000', AZ_OMS_FULFILLMENT_EVENTS: '1,020,000',
  AZ_SUPPLIER_ASN_FILES: '44,600',
};

/* Short descriptions where the raw name is cryptic (SAP shorthand,
   opaque ids). Obvious columns (email, firstname, …) stay bare. */
const DESC = {
  WERKS: 'Plant — DC or store location code.',
  VLFKZ: 'Plant category (DC vs store).',
  REGIO: 'Region code.',
  LAND1: 'Country key.',
  ORT01: 'City.',
  LIFNR: 'Vendor account number.',
  KTOKK: 'Vendor account group.',
  ZTERM: 'Payment terms key.',
  MATNR: 'Material (item) number.',
  MATKL: 'Material group.',
  PRDHA: 'Product hierarchy.',
  MEINS: 'Base unit of measure.',
  EAN11: 'EAN / UPC barcode.',
  XCHPF: 'Batch management requirement flag.',
  MHDHB: 'Total shelf life in days.',
  MAKTX: 'Material description.',
  SPRAS: 'Language key.',
  CHARG: 'Batch (lot) number.',
  LICHA: 'Vendor batch number.',
  HSDAT: 'Production (pack) date.',
  VFDAT: 'Shelf-life expiry date.',
  HERKL: 'Country of origin.',
  ATNAM: 'Classification characteristic (e.g. GRADE, BRIX).',
  ATWRT: 'Characteristic value.',
  LGORT: 'Storage location.',
  CLABS: 'Unrestricted-use stock quantity.',
  CINSM: 'Stock in quality inspection.',
  CSPEM: 'Blocked stock quantity.',
  INFNR: 'Purchasing info record number.',
  IDNLF: 'Vendor item code (vendor material number).',
  EKORG: 'Purchasing organization.',
  NETPR: 'Net price.',
  PEINH: 'Price unit (per N units).',
  APLFZ: 'Planned delivery time in days.',
  EBELN: 'Purchase order number.',
  EBELP: 'Purchase order item number.',
  BSART: 'PO document type.',
  RESWK: 'Receiving plant (stock transport orders).',
  BEDAT: 'PO document date.',
  MENGE: 'Quantity.',
  EKET_EINDT: 'Delivery date.',
  VBELN: 'Delivery number.',
  LFART: 'Delivery type.',
  KUNNR: 'Ship-to customer number.',
  LFDAT: 'Delivery date.',
  WADAT_IST: 'Actual goods issue date.',
  BOLNR: 'Bill of lading number.',
  TRAID: 'Trailer / transport id.',
  POSNR: 'Delivery item number.',
  LFIMG: 'Delivered quantity.',
  VRKME: 'Sales unit of measure.',
  VGBEL: 'Reference PO number.',
  VGPOS: 'Reference PO item.',
  MBLNR: 'Material document number.',
  ZEILE: 'Material document item.',
  BWART: 'Movement type (101 receipt, 551 write-off, 701/702 count).',
  DMBTR: 'Amount in local currency.',
  BUDAT: 'Posting date.',
  VBELN_IM: 'Inbound delivery reference.',
  USNAM: 'User name.',
  PRUEFLOS: 'Inspection lot number.',
  LOSMENGE: 'Inspection lot quantity.',
  ENSTEHDAT: 'Inspection lot creation date.',
  VCODE: 'Usage decision code.',
  VAUSWAHLMG: 'Selected set / valuation result.',
  VDATUM: 'Usage decision date.',
  VNAME: 'User who recorded the decision.',
  TANUM: 'Warehouse task number.',
  LGNUM: 'Warehouse number.',
  PROCTY: 'Warehouse process type.',
  VSOLA: 'Requested quantity.',
  NISTA: 'Confirmed quantity.',
  VLTYP: 'Source storage type.',
  NLTYP: 'Destination storage type.',
  REFDOC: 'Reference document number.',
  BELNR: 'Accounting document number.',
  GJAHR: 'Fiscal year.',
  BLART: 'Document type.',
  BLDAT: 'Document date.',
  RMWWR: 'Gross invoice amount.',
  XRECH: 'Invoice flag.',
  ZFBDT: 'Baseline date for payment terms.',
  BUZEI: 'Invoice document line item.',
  WRBTR: 'Amount in document currency.',
  LFBNR: 'Reference material document number.',
  DOCLN: 'Ledger document line.',
  RLDNR: 'Ledger.',
  RBUKRS: 'Company code.',
  RACCT: 'G/L account number.',
  RCNTR: 'Cost center.',
  PRCTR: 'Profit center.',
  PS_POSID: 'WBS element (project).',
  HSL: 'Amount in local currency.',
  PLAN_ID: 'Plan document id.',
  CATEGORY: 'Plan category.',
  FISCYEARPER: 'Fiscal year / period.',
  SAKNR: 'G/L account number.',
  KTOPL: 'Chart of accounts.',
  TXT50: 'G/L account description.',
  XBILK: 'Balance sheet account flag.',
  GVTYP: 'P&L statement account type.',
  vid: 'HubSpot contact id.',
  associatedcompanyid: 'Primary associated company.',
  lifecyclestage: 'HubSpot lifecycle stage.',
  hs_email_optout: 'Opted out of marketing email.',
  companyId: 'HubSpot company id.',
  campaignId: 'HubSpot campaign id.',
  emailId: 'Marketing email id.',
  eventId: 'Event id.',
  recipient_vid: 'Recipient contact id.',
  TXN_ID: 'POS transaction id.',
  STORE_CODE: 'Store location code.',
  BUSINESS_DATE: 'Trading date.',
  TXN_TS: 'Transaction timestamp.',
  REGISTER_ID: 'Register / lane id.',
  LOYALTY_ID: 'Loyalty member id.',
  CHANNEL: 'Sales channel.',
  TOTAL_AMT: 'Basket total.',
  LINE_NO: 'Basket line number.',
  UPC: 'UPC / GTIN scanned at the lane.',
  PLU: 'Price look-up code (loose produce).',
  QTY: 'Units sold.',
  WEIGHT_LB: 'Catch weight in pounds.',
  UNIT_PRICE: 'Shelf price per unit.',
  DISCOUNT_AMT: 'Line discount amount.',
  EXT_AMT: 'Extended line amount.',
  PROMO_CODE: 'Promotion code.',
  PROMO_NAME: 'Promotion name.',
  PROMO_TYPE: 'Promotion mechanic.',
  DISCOUNT_PCT: 'Percent discount.',
  VENDOR_FUNDED: 'Supplier funds the discount.',
  VENDOR_ID: 'Funding supplier id.',
  TENDER_SEQ: 'Tender sequence within the transaction.',
  TENDER_TYPE: 'Payment tender (cash, card, wallet…).',
  AMOUNT: 'Tendered amount.',
  HOUR: 'Hour of day (0–23).',
  ENTRIES: 'People entering the store.',
  EXITS: 'People leaving the store.',
  SENSOR_ID: 'Door counter sensor id.',
  app_user_id: 'App user id.',
  email_hash: 'Hashed email (identity matching).',
  phone_hash: 'Hashed phone (identity matching).',
  signup_ts: 'Signup timestamp.',
  os: 'Device OS.',
  session_id: 'App session id.',
  start_ts: 'Session start.',
  end_ts: 'Session end.',
  store_checkin_code: 'Store checked into during the session.',
  device: 'Device model.',
  event_id: 'App event id.',
  event_ts: 'Event timestamp.',
  event_name: 'Event name (app_open, add_to_cart…).',
  sku: 'Item SKU referenced by the event/line.',
  payload_json: 'Raw event payload (JSON).',
  order_id: 'Online order id.',
  store_code: 'Fulfilling store code.',
  order_ts: 'Order placement timestamp.',
  fulfillment_type: 'Pickup vs delivery.',
  slot_start: 'Fulfillment slot start.',
  slot_end: 'Fulfillment slot end.',
  order_total: 'Order value.',
  delivery_fee: 'Delivery fee.',
  status: 'Order status.',
  line_no: 'Order line number.',
  qty_ordered: 'Units ordered.',
  qty_picked: 'Units actually picked.',
  sub_sku: 'Substitute SKU offered.',
  sub_accepted: 'Customer accepted the substitution.',
  picker_id: 'Associate who picked the line.',
  event_type: 'Fulfillment event type.',
  file_row_id: 'Row id within the landed ASN file.',
  blob_path: 'Object-store path of the landed file.',
  supplier_code: 'Supplier code as sent by the vendor.',
  raw_line: 'Unparsed raw line from the file.',
  landed_at: 'Time the file landed.',
  Contact: 'CRM contact the membership belongs to.',
  Membership_Type: 'Club tier (Gold, Silver, Family…).',
  Start_Date: 'Membership start.',
  Expiry_Date: 'Membership expiry.',
  Renewed_On: 'Last renewal date.',
  Status: 'Membership status.',
  Fee: 'Annual membership fee.',
  ticketId: 'Desk ticket the rating belongs to.',
  rating: 'Happiness rating (1–5).',
  feedback: 'Free-text feedback.',
  createdTime: 'Rating capture time.',
  id: 'Record id.',
  createdate: 'Record creation time.',
  created: 'Event time.',
  name: 'Name.',
  subject: 'Email subject line.',
  publishDate: 'Send / publish time.',
  budget: 'Campaign budget.',
  promo_code: 'Promo code wired to the POS promotion.',
  firstname: 'First name.',
  lastname: 'Last name.',
  email: 'Email address.',
  phone: 'Phone number.',
  loyalty_id: 'Loyalty member id.',
  domain: 'Company domain.',
  industry: 'Industry.',
  type: 'Type.',
  startDate: 'Start date.',
  endDate: 'End date.',
};

/* ── Helpers ────────────────────────────────────────────────── */
const byName = {};
for (const s of fine.sourceSystems) {
  for (const t of s.tables) byName[t.name] = { sys: s.id, t };
}
const tableId = (name) => ID_PREFIX[GROUP_ID[byName[name].sys]] + name.toLowerCase();

/* lookup map from the raw FinePick joins (skip conformed-model joins,
   skip joins whose child is not imported). */
const LOOKUP = {}; // `${childTable}.${childCol}` -> { table, column }
for (const j of fine.joins) {
  const child = byName[j.child];
  const parent = byName[j.parent];
  if (!child || !parent) continue; // conformed tables are not imported
  if (SKIP.has(j.child)) continue;
  let target = null;
  if (SKIP.has(j.parent)) target = CROSS_PARENT[j.parent] ?? null;
  else {
    const pk = parent.t.pk[0];
    if (!pk) throw new Error(`join parent ${j.parent} has no single PK`);
    target = { table: tableId(j.parent), column: pk };
  }
  if (target) LOOKUP[`${j.child}.${j.column}`] = target;
}

function buildColumn(tableName, c) {
  const col = { name: c.name, type: TYPE[c.type] ?? 'Text' };
  if (c.key === 'PK' || c.key === 'PKFK') col.key = 'PK';
  const lk = LOOKUP[`${tableName}.${c.name}`];
  if (lk) col.lookup = lk;
  if (DESC[c.name] !== undefined) col.description = DESC[c.name];
  return col;
}

function buildTable(t) {
  return {
    id: tableId(t.name),
    label: t.name,
    rows: ROWS[t.name] ?? '1,000',
    columns: t.columns.map((c) => buildColumn(t.name, c)),
  };
}

/* ── Merge ──────────────────────────────────────────────────── */
const errors = [];
const added = [];
const perGroup = new Map(); // app group id -> [tables]
for (const s of fine.sourceSystems) {
  const gid = GROUP_ID[s.id];
  for (const t of s.tables) {
    if (SKIP.has(t.name)) continue;
    const built = buildTable(t);
    if (!perGroup.has(gid)) perGroup.set(gid, []);
    perGroup.get(gid).push(built);
    added.push(t.name);
  }
}
if (added.length !== 41) errors.push(`expected 41 new tables, built ${added.length}`);

const existingIds = new Set(app.sources.flatMap((s) => s.tables.map((t) => t.id)));
for (const tables of perGroup.values()) {
  for (const t of tables) if (existingIds.has(t.id)) errors.push(`id collision: ${t.id}`);
}

/* Append into existing groups (crm, helpdesk) and append new groups. */
for (const src of app.sources) {
  if (perGroup.has(src.id)) src.tables.push(...perGroup.get(src.id));
}
for (const g of NEW_GROUPS) {
  app.sources.push({ id: g.id, label: g.label, fullLabel: g.fullLabel, tables: perGroup.get(g.id) ?? [] });
}

/* ── Assertions on the merged model ────────────────────────── */
const all = app.sources.flatMap((s) => s.tables);
const byId = Object.fromEntries(all.map((t) => [t.id, t]));

let lookupCount = 0;
for (const t of all) {
  for (const c of t.columns) {
    if (!c.lookup) continue;
    lookupCount += 1;
    const p = byId[c.lookup.table];
    if (!p) { errors.push(`${t.id}.${c.name}: lookup table ${c.lookup.table} missing`); continue; }
    if (!p.columns.some((pc) => pc.name === c.lookup.column)) {
      errors.push(`${t.id}.${c.name}: lookup column ${c.lookup.table}.${c.lookup.column} missing`);
    }
  }
}
for (const name of added) {
  const t = byId[tableId(name)];
  const finePk = byName[name].t.pk;
  if (finePk.length && !t.columns.some((c) => c.key === 'PK')) errors.push(`${t.id}: PK lost in mapping`);
}
const ids = all.map((t) => t.id);
if (new Set(ids).size !== ids.length) errors.push('duplicate table ids after merge');

if (errors.length) {
  console.error('Import aborted — checks failed:');
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}

writeFileSync(ROOT + 'data/source-tables.json', JSON.stringify(app, null, 2) + '\n');

console.log(`OK — ${added.length} FinePick raw tables merged into data/source-tables.json`);
console.log(`  skipped (already in app, richer): ${[...SKIP].join(', ')}`);
console.log(`  groups now: ${app.sources.map((s) => `${s.id}(${s.tables.length})`).join(' ')}`);
console.log(`  tables total: ${all.length} · lookup columns total: ${lookupCount}`);
console.log('  note: Decimal imported as Number (closed consumer type union).');
console.log('Next: npm run generate:data && npm run verify:data');
