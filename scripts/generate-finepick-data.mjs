#!/usr/bin/env node
/* ============================================================
   generate-finepick-data.mjs — Mock rows for FinePick raw tables

   Companion to generate-table-data.mjs. Covers the 41 FinePick
   source tables merged into data/source-tables.json by
   temp/import-finepick.mjs — the five new source groups (hs,
   sapmm, sapfi, sf, az) plus crm_club_memberships and
   helpdesk_customer_happiness — and writes:

     data/rows/<tableId>.csv   — 8-30 rows per table, FK-wired

   Same conventions as the main generator: deterministic seeded
   PRNG, schemas + FK wiring derive from the per-column
   lookup: { table, column } metadata in data/source-tables.json
   (never hardcoded parent ids), every schema column is filled.

   Cross-system parents that live in pre-existing tables
   (crm_contacts.Id, helpdesk_tickets.ID) are read from the CSVs
   the main generator wrote — so run it first (npm run
   generate:data wires both; predev / prebuild do too).

   Run: node ./scripts/generate-finepick-data.mjs
   ============================================================ */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCsv } from '../js/pages/data/table-data.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const sourceTables = JSON.parse(readFileSync(join(ROOT, 'data/source-tables.json'), 'utf8'));

const ROWS_DIR = join(ROOT, 'data/rows');
mkdirSync(ROWS_DIR, { recursive: true });

/* ── FinePick table selection ─────────────────────────────── */
const FINEPICK_GROUPS = new Set(['hs', 'sapmm', 'sapfi', 'sf', 'az']);
const FINEPICK_TABLES = new Set(['crm_crm_club_memberships', 'helpdesk_desk_customer_happiness']);
const isFinepick = (sourceId, tableId) => FINEPICK_GROUPS.has(sourceId) || FINEPICK_TABLES.has(tableId);

const schemaById = {};
for (const source of sourceTables.sources) {
  for (const t of source.tables) {
    if (isFinepick(source.id, t.id)) schemaById[t.id] = t;
  }
}

/* ── Lookup (FK) index — declared in source-tables.json ────── */
const LOOKUPS = {};
for (const t of Object.values(schemaById)) {
  for (const col of t.columns) {
    if (col.lookup) (LOOKUPS[t.id] ??= {})[col.name] = col.lookup;
  }
}
const lookupOf = (tableId, colName) => {
  const lk = LOOKUPS[tableId]?.[colName];
  if (!lk) throw new Error(`No lookup defined in source-tables.json for ${tableId}."${colName}"`);
  return lk;
};

/* ── Deterministic PRNG ───────────────────────────────────── */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261007);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const int = (min, max) => min + Math.floor(rand() * (max - min + 1));
const chance = (p) => rand() < p;
const pad = (x) => String(x).padStart(2, '0');

/* ── Dates (anchored to the workspace "today") ────────────── */
const NOW = new Date(2026, 9, 5, 9, 30, 0); // 2026-10-05
const DAY = 86400000;
const pastDate = (maxDays, minDays = 1) =>
  new Date(NOW.getTime() - int(minDays, maxDays) * DAY - int(0, 40000) * 1000);
const futureDate = (maxDays, minDays = 1) =>
  new Date(NOW.getTime() + int(minDays, maxDays) * DAY + int(0, 40000) * 1000);
const fmtDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmtDateTime = (d) => `${fmtDate(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

/* ── Sequences ────────────────────────────────────────────── */
const seqs = {};
/** Prefixed zero-padded sequence: seq('mblnr', '49', 8) → 49000001, 49000002… */
const seq = (name, prefix, width = 5, start = 1) => {
  const s = (seqs[name] ??= { prefix, width, n: start - 1 });
  return `${s.prefix}${String(++s.n).padStart(s.width, '0')}`;
};
/** Numeric sequence (Number PKs): num('vid', 950001) → "950001", "950002"… */
const num = (name, start) => String((seqs[name] ??= { n: start - 1 }).n += 1) && String(seqs[name].n);
/** Per-parent item numbers for composite PKs (EBELP per EBELN, …). */
const perParent = new Map();
const itemNo = (tableId, parentVal, width) => {
  const k = `${tableId}.${parentVal}`;
  const n = (perParent.get(k) ?? 0) + 1;
  perParent.set(k, n);
  return String(n).padStart(width, '0');
};

/* ── FinePick value pools (grocery retail, produce-heavy) ─── */
const DC_PLANTS = [
  { code: 'DC01', name: 'FinePick DC Dallas', region: 'TX', city: 'Dallas' },
  { code: 'DC02', name: 'FinePick DC Atlanta', region: 'GA', city: 'Atlanta' },
];
const STORE_CITIES = [
  ['Austin', 'TX'], ['Plano', 'TX'], ['Houston', 'TX'], ['Miami', 'FL'], ['Orlando', 'FL'],
  ['Atlanta', 'GA'], ['Charlotte', 'NC'], ['Nashville', 'TN'], ['Phoenix', 'AZ'], ['Tucson', 'AZ'],
  ['Denver', 'CO'], ['Boulder', 'CO'], ['Portland', 'OR'], ['Seattle', 'WA'], ['Sacramento', 'CA'],
  ['Fresno', 'CA'], ['San Diego', 'CA'], ['Las Vegas', 'NV'],
];
const SUPPLIERS = [
  { name: 'FreshFarms Co', country: 'US', grp: 'ZPRO', terms: 'NT30' },
  { name: 'Valley Produce Group', country: 'US', grp: 'ZPRO', terms: 'NT30' },
  { name: 'SunOrchard Citrus', country: 'US', grp: 'ZPRO', terms: 'NT45' },
  { name: 'Pacific Berry Farms', country: 'US', grp: 'ZPRO', terms: 'NT30' },
  { name: 'Rio Grande Avocados', country: 'MX', grp: 'ZPRO', terms: 'NT45' },
  { name: 'Golden State Dairy', country: 'US', grp: 'ZDRY', terms: 'NT30' },
  { name: 'Heartland Meats', country: 'US', grp: 'ZMET', terms: 'NT30' },
  { name: 'BlueWave Seafood', country: 'CL', grp: 'ZMET', terms: 'NT60' },
  { name: 'GreenLeaf Organics', country: 'US', grp: 'ZPRO', terms: 'NT30' },
  { name: 'Harvest Grain Co', country: 'US', grp: 'ZDRY', terms: 'NT45' },
  { name: 'Casa Verde Imports', country: 'PE', grp: 'ZIMP', terms: 'NT60' },
  { name: 'Evergreen Farms', country: 'US', grp: 'ZPRO', terms: 'NT30' },
  { name: 'Coastal Catch', country: 'US', grp: 'ZMET', terms: 'NT30' },
  { name: 'Prairie Foods', country: 'CA', grp: 'ZDRY', terms: 'NT45' },
  { name: 'Mountain Spring Water', country: 'US', grp: 'ZBEV', terms: 'NT30' },
];
const ITEMS = [
  { name: 'Bananas Organic', grp: 'PRODUCE', hier: 'FOOD/PRODUCE/FRUIT', uom: 'LB', plu: '94011', shelf: 5 },
  { name: 'Avocado Hass', grp: 'PRODUCE', hier: 'FOOD/PRODUCE/FRUIT', uom: 'EA', plu: '94046', shelf: 4 },
  { name: 'Roma Tomatoes', grp: 'PRODUCE', hier: 'FOOD/PRODUCE/VEGETABLE', uom: 'LB', plu: '94087', shelf: 6 },
  { name: 'Baby Spinach 5oz', grp: 'PRODUCE', hier: 'FOOD/PRODUCE/SALAD', uom: 'EA', plu: '', shelf: 8 },
  { name: 'Strawberries 1lb', grp: 'PRODUCE', hier: 'FOOD/PRODUCE/BERRY', uom: 'EA', plu: '94022', shelf: 3 },
  { name: 'Sweet Onions 3lb', grp: 'PRODUCE', hier: 'FOOD/PRODUCE/VEGETABLE', uom: 'EA', plu: '94663', shelf: 21 },
  { name: 'Potatoes Russet 5lb', grp: 'PRODUCE', hier: 'FOOD/PRODUCE/VEGETABLE', uom: 'EA', plu: '94072', shelf: 30 },
  { name: 'Whole Milk 1gal', grp: 'DAIRY', hier: 'FOOD/DAIRY/MILK', uom: 'EA', plu: '', shelf: 12 },
  { name: 'Greek Yogurt 32oz', grp: 'DAIRY', hier: 'FOOD/DAIRY/YOGURT', uom: 'EA', plu: '', shelf: 21 },
  { name: 'Cheddar Cheese Block', grp: 'DAIRY', hier: 'FOOD/DAIRY/CHEESE', uom: 'EA', plu: '', shelf: 60 },
  { name: 'Large Eggs 12ct', grp: 'DAIRY', hier: 'FOOD/DAIRY/EGGS', uom: 'EA', plu: '', shelf: 28 },
  { name: 'Chicken Breast', grp: 'MEAT', hier: 'FOOD/MEAT/POULTRY', uom: 'LB', plu: '', shelf: 5 },
  { name: 'Atlantic Salmon Fillet', grp: 'MEAT', hier: 'FOOD/MEAT/SEAFOOD', uom: 'LB', plu: '', shelf: 3 },
  { name: 'Sourdough Loaf', grp: 'BAKERY', hier: 'FOOD/BAKERY/BREAD', uom: 'EA', plu: '', shelf: 4 },
  { name: 'Orange Juice 52oz', grp: 'BEVERAGE', hier: 'FOOD/BEVERAGE/JUICE', uom: 'EA', plu: '', shelf: 21 },
  { name: 'Spring Water 1L', grp: 'BEVERAGE', hier: 'FOOD/BEVERAGE/WATER', uom: 'EA', plu: '', shelf: 365 },
  { name: 'Ice Cream Vanilla 1.5qt', grp: 'FROZEN', hier: 'FOOD/FROZEN/ICE_CREAM', uom: 'EA', plu: '', shelf: 180 },
  { name: 'Pasta Penne 16oz', grp: 'GROCERY', hier: 'FOOD/GROCERY/PASTA', uom: 'EA', plu: '', shelf: 540 },
  { name: 'EV Olive Oil 750ml', grp: 'GROCERY', hier: 'FOOD/GROCERY/OIL', uom: 'EA', plu: '', shelf: 540 },
  { name: 'Ground Coffee 12oz', grp: 'GROCERY', hier: 'FOOD/GROCERY/COFFEE', uom: 'EA', plu: '', shelf: 270 },
];
const GL_ACCOUNTS = [
  { no: '400010', txt: 'Produce Purchases', bs: false, typ: 'PL' },
  { no: '400020', txt: 'Dairy Purchases', bs: false, typ: 'PL' },
  { no: '400030', txt: 'Meat and Seafood Purchases', bs: false, typ: 'PL' },
  { no: '500010', txt: 'Inbound Freight', bs: false, typ: 'PL' },
  { no: '600010', txt: 'Store Labor', bs: false, typ: 'PL' },
  { no: '600020', txt: 'DC Labor', bs: false, typ: 'PL' },
  { no: '700010', txt: 'Shrink and Write-offs', bs: false, typ: 'PL' },
  { no: '300100', txt: 'Inventory — Perishables', bs: true, typ: '' },
  { no: '130000', txt: 'Accounts Payable', bs: true, typ: '' },
  { no: '100100', txt: 'Operating Cash', bs: true, typ: '' },
];
const HS_COMPANIES = [
  { name: 'FreshMart Distributors', domain: 'freshmart.com', industry: 'Wholesale' },
  { name: 'GreenGrocer Alliance', domain: 'greengrocer.co', industry: 'Retail' },
  { name: 'Harvest Events', domain: 'harvestevents.com', industry: 'Events' },
  { name: 'Neighborhood Eats', domain: 'neighborhoodeats.com', industry: 'Food Service' },
  { name: 'PureBasket', domain: 'purebasket.com', industry: 'Retail' },
  { name: 'Sunny Side Catering', domain: 'sunnysidecatering.com', industry: 'Food Service' },
  { name: 'Urban Pantry Group', domain: 'urbanpantry.com', industry: 'Retail' },
  { name: 'FarmBox Direct', domain: 'farmboxdirect.com', industry: 'Subscription' },
  { name: 'CrispSalad Bars', domain: 'crispsalad.com', industry: 'Food Service' },
  { name: 'LocalRoots Co-op', domain: 'localroots.coop', industry: 'Wholesale' },
  { name: 'PeakSeason Foods', domain: 'peakseason.com', industry: 'Wholesale' },
  { name: 'BrightTable Media', domain: 'brighttable.com', industry: 'Media' },
];
const CAMPAIGNS = [
  { name: 'Summer Citrus Splash', type: 'Email' },
  { name: 'Back to School Snacks', type: 'Email' },
  { name: 'Fall Harvest Fest', type: 'Social' },
  { name: 'Holiday Entertaining Guide', type: 'Email' },
  { name: 'New Year Fresh Start', type: 'Paid Ads' },
  { name: 'Spring Produce Picks', type: 'Email' },
  { name: 'Grilling Season Kickoff', type: 'Social' },
  { name: 'Club Member Exclusive', type: 'Email' },
];
const PROMOTIONS = [
  { code: 'CITRUS10', name: '10% off Citrus', type: 'PCT_OFF', pct: 10, funded: true },
  { code: 'BOGO-BERRY', name: 'Buy 1 Get 1 Berries', type: 'BOGO', pct: 50, funded: false },
  { code: 'AVO-2FOR5', name: 'Avocados 2 for $5', type: 'BUNDLE', pct: 0, funded: true },
  { code: 'MILK-DEAL', name: 'Milk Price Hold', type: 'PRICE_HOLD', pct: 0, funded: false },
  { code: 'HARVEST15', name: 'Harvest Sale 15%', type: 'PCT_OFF', pct: 15, funded: false },
  { code: 'CLUB-5OFF', name: 'Club Member $5 Off', type: 'MEMBER', pct: 0, funded: false },
  { code: 'SALMON-WKND', name: 'Weekend Salmon Special', type: 'PCT_OFF', pct: 20, funded: true },
  { code: 'COFFEE-25', name: 'Coffee 25% off', type: 'PCT_OFF', pct: 25, funded: true },
];
const FIRST_NAMES = ['Ava', 'Liam', 'Maya', 'Noah', 'Sofia', 'Ethan', 'Isla', 'Lucas', 'Amara', 'Owen', 'Priya', 'Diego', 'Nina', 'Kai', 'Ruby', 'Omar', 'Elena', 'Marcus', 'Tara', 'Jonah'];
const LAST_NAMES = ['Nguyen', 'Garcia', 'Patel', 'Kim', 'Lopez', 'Brooks', 'Reyes', 'Chen', 'Watson', 'Ali', 'Fischer', 'Torres', 'Hayes', 'Osei', 'Berg', 'Nair'];
const WAREHOUSE_USERS = ['MRIVERA', 'JTURNER', 'SOWO', 'AKIM', 'DBARNES', 'LNGUYEN'];
const PICKERS = ['EMP-1042', 'EMP-1088', 'EMP-1121', 'EMP-1175', 'EMP-1203', 'EMP-1268'];
const FEEDBACK = ['Quick resolution, very happy.', 'Agent was friendly and helpful.', 'Refund took longer than expected.', 'Issue resolved on first contact.', 'Had to call twice, but sorted now.', 'Great support experience.', ''];
const MEMBER_TYPES = [
  { name: 'Silver', fee: 49 },
  { name: 'Gold', fee: 99 },
  { name: 'Family', fee: 149 },
];
const EVENT_NAMES = ['app_open', 'view_item', 'add_to_cart', 'checkout_start', 'scan_receipt', 'view_promo', 'search'];
const DEVICES = ['iPhone 15', 'iPhone 14', 'Pixel 8', 'Galaxy S24', 'Pixel 7', 'iPad Air'];
const hex12 = () => Array.from({ length: 12 }, () => '0123456789abcdef'[int(0, 15)]).join('');

/* ── Table store + FK helpers ─────────────────────────────── */
const tables = {};
const rowsOf = (id) => tables[id]?.rows ?? [];
const pickRow = (id) => pick(rowsOf(id));
const fkRow = (childTable, childCol) => pickRow(lookupOf(childTable, childCol).table);
const fkValue = (childTable, childCol) => {
  const lk = lookupOf(childTable, childCol);
  return pickRow(lk.table)?.[lk.column] ?? '';
};

/** Cross-system parents live in pre-existing tables whose CSVs the
    main generator already wrote — read the join column from disk and
    register it as the parent row set so fkValue/pickRow stay uniform. */
function registerDiskParent(tableId, joinColumn) {
  const p = join(ROWS_DIR, `${tableId}.csv`);
  if (!existsSync(p)) {
    throw new Error(`${p} missing — run the main generator first (npm run generate:data)`);
  }
  const [header, ...rows] = parseCsv(readFileSync(p, 'utf8'));
  const idx = header.indexOf(joinColumn);
  if (idx === -1) throw new Error(`${tableId}.csv has no column "${joinColumn}"`);
  tables[tableId] = { rows: rows.map((r) => ({ [joinColumn]: r[idx] })).filter((r) => r[joinColumn]) };
}

/* ── Generic column filler (safety net) ───────────────────── */
function generic(tableId, col) {
  switch (col.type) {
    case 'Number': return String(int(1, 100));
    case 'Date': return fmtDate(pastDate(60));
    case 'DateTime': return fmtDateTime(pastDate(60));
    case 'Boolean': return String(chance(0.5));
    default: return '';
  }
}

function makeRows(tableId, count, fill = () => {}) {
  const schema = schemaById[tableId];
  if (!schema) throw new Error(`Unknown table ${tableId}`);
  const out = [];
  for (let i = 0; i < count; i++) {
    const carrier = { _i: i };
    fill(carrier, i);
    const row = {};
    for (const col of schema.columns) {
      row[col.name] = carrier[col.name] ?? generic(tableId, col, carrier);
    }
    out.push(row);
  }
  tables[tableId] = { schema, rows: out };
}

/* ============================================================
   Dimensions first (plants, vendors, items, G/L, companies…)
   ============================================================ */
makeRows('sap_sap_t001w', DC_PLANTS.length + STORE_CITIES.length, (c, i) => {
  const isDc = i < DC_PLANTS.length;
  const p = isDc
    ? DC_PLANTS[i]
    : { code: `ST${pad(i - DC_PLANTS.length + 1)}`, name: `FinePick ${STORE_CITIES[i - DC_PLANTS.length][0]}`, region: STORE_CITIES[i - DC_PLANTS.length][1], city: STORE_CITIES[i - DC_PLANTS.length][0] };
  c.WERKS = p.code;
  c.NAME1 = p.name;
  c.VLFKZ = isDc ? 'DC' : 'STORE';
  c.REGIO = p.region;
  c.LAND1 = 'US';
  c.ORT01 = p.city;
});
const storePlants = () => rowsOf('sap_sap_t001w').filter((r) => r.VLFKZ === 'STORE');

makeRows('sap_sap_lfa1', SUPPLIERS.length, (c, i) => {
  const s = SUPPLIERS[i];
  c.LIFNR = seq('lifnr', 'V', 4);
  c.NAME1 = s.name;
  c.LAND1 = s.country;
  c.KTOKK = s.grp;
  c.ZTERM = s.terms;
});

makeRows('sap_sap_ska1', GL_ACCOUNTS.length, (c, i) => {
  const g = GL_ACCOUNTS[i];
  c.SAKNR = g.no;
  c.KTOPL = 'FPUS';
  c.TXT50 = g.txt;
  c.XBILK = String(g.bs);
  c.GVTYP = g.typ;
});

makeRows('sap_sap_mara', ITEMS.length, (c, i) => {
  const it = ITEMS[i];
  c.MATNR = seq('matnr', '10', 4);
  c.MATKL = it.grp;
  c.PRDHA = it.hier;
  c.MEINS = it.uom;
  c.EAN11 = `004${String(int(100000000, 999999999))}`;
  c.XCHPF = String(it.grp === 'PRODUCE' || it.grp === 'MEAT');
  c.MHDHB = String(it.shelf);
  c._item = it;
});

makeRows('hs_hs_companies', HS_COMPANIES.length, (c, i) => {
  const co = HS_COMPANIES[i];
  c.companyId = num('companyId', 900001);
  c.name = co.name;
  c.domain = co.domain;
  c.industry = co.industry;
});

makeRows('az_az_app_users', 22, (c) => {
  c.app_user_id = seq('appuser', 'U', 6);
  c.loyalty_id = chance(0.7) ? `LY${int(100000000, 999999999)}` : '';
  c.email_hash = `h_${hex12()}`;
  c.phone_hash = chance(0.8) ? `h_${hex12()}` : '';
  c.signup_ts = fmtDateTime(pastDate(400, 20));
  c.os = pick(['iOS', 'iOS', 'Android']);
});

makeRows('sf_sf_pos_promotion', PROMOTIONS.length, (c, i) => {
  const p = PROMOTIONS[i];
  c.PROMO_CODE = p.code;
  c.PROMO_NAME = p.name;
  c.PROMO_TYPE = p.type;
  c.DISCOUNT_PCT = String(p.pct);
  c.START_DATE = fmtDate(pastDate(30));
  c.END_DATE = fmtDate(futureDate(45));
  c.VENDOR_FUNDED = String(p.funded);
  c.VENDOR_ID = p.funded ? pickRow('sap_sap_lfa1')?.LIFNR ?? '' : '';
});

makeRows('sf_sf_pos_transaction_header', 24, (c) => {
  const ts = pastDate(14);
  c.TXN_ID = seq('txn', 'TXN', 6);
  c.STORE_CODE = pick(storePlants()).WERKS;
  c.BUSINESS_DATE = fmtDate(ts);
  c.TXN_TS = fmtDateTime(ts);
  c.REGISTER_ID = `REG-0${int(1, 6)}`;
  c.LOYALTY_ID = chance(0.55) ? `LY${int(100000000, 999999999)}` : '';
  c.CHANNEL = chance(0.85) ? 'IN_STORE' : 'ONLINE_PICKUP';
  c.TOTAL_AMT = (int(400, 22000) / 100).toFixed(2);
});

makeRows('hs_hs_campaigns', CAMPAIGNS.length, (c, i) => {
  const cp = CAMPAIGNS[i];
  c.campaignId = seq('camp', 'CAMP-', 4);
  c.name = cp.name;
  c.type = cp.type;
  c.startDate = fmtDate(pastDate(60, 5));
  c.endDate = fmtDate(futureDate(60, 5));
  c.budget = String(int(5000, 90000));
  c.promo_code = chance(0.6) ? pick(PROMOTIONS).code : '';
});

/* Cross-system parents (from the main generator's CSVs). */
registerDiskParent('crm_contacts', 'Id');
registerDiskParent('helpdesk_tickets', 'ID');

makeRows('crm_crm_club_memberships', 22, (c) => {
  const mt = pick(MEMBER_TYPES);
  c.id = seq('member', 'MBR', 5);
  c.Contact = fkValue('crm_crm_club_memberships', 'Contact');
  c.Membership_Type = mt.name;
  c.Start_Date = fmtDate(pastDate(500, 40));
  c.Expiry_Date = fmtDate(futureDate(400, 20));
  c.Renewed_On = chance(0.4) ? fmtDate(pastDate(60)) : '';
  c.Status = pick(['Active', 'Active', 'Active', 'Expired', 'Cancelled']);
  c.Fee = String(mt.fee);
});

makeRows('helpdesk_desk_customer_happiness', 18, (c) => {
  c.id = seq('happiness', 'HAP', 5);
  c.ticketId = fkValue('helpdesk_desk_customer_happiness', 'ticketId');
  c.rating = pick(['5', '5', '4', '4', '3', '2', '1']);
  c.feedback = pick(FEEDBACK);
  c.createdTime = fmtDateTime(pastDate(45));
});

/* ============================================================
   Level 2 — depend on dimensions
   ============================================================ */
makeRows('hs_hs_contacts', 24, (c) => {
  const first = pick(FIRST_NAMES);
  const last = pick(LAST_NAMES);
  const co = fkRow('hs_hs_contacts', 'associatedcompanyid');
  const domain = rowsOf('hs_hs_companies').find((x) => x.companyId === co?.companyId)?.domain ?? 'example.com';
  c.vid = num('vid', 950001);
  c.email = `${first.toLowerCase()}.${last.toLowerCase()}@${domain}`;
  c.firstname = first;
  c.lastname = last;
  c.phone = chance(0.8) ? `+1 ${int(200, 989)} 555 ${String(int(0, 9999)).padStart(4, '0')}` : '';
  c.loyalty_id = chance(0.5) ? `LY${int(100000000, 999999999)}` : '';
  c.associatedcompanyid = co?.companyId ?? '';
  c.lifecyclestage = pick(['customer', 'customer', 'lead', 'subscriber', 'opportunity']);
  c.hs_email_optout = String(chance(0.12));
  c.createdate = fmtDateTime(pastDate(400, 10));
});

makeRows('hs_hs_marketing_emails', 14, (c) => {
  const camp = fkRow('hs_hs_marketing_emails', 'campaignId');
  const topic = pick(['Weekly Deals', 'New Arrivals', 'Recipe Ideas', 'Club Perks', 'Weekend Specials', 'Fresh Picks']);
  c.emailId = num('emailId', 960001);
  c.campaignId = camp?.campaignId ?? '';
  c.name = `${camp?.name ?? 'Campaign'} — ${topic}`;
  c.subject = `${topic}: fresh savings inside`;
  c.channel = 'EMAIL';
  c.publishDate = fmtDateTime(pastDate(60));
});

makeRows('az_az_app_sessions', 26, (c) => {
  const start = pastDate(30);
  c.session_id = seq('session', 'S', 8);
  c.app_user_id = fkValue('az_az_app_sessions', 'app_user_id');
  c.start_ts = fmtDateTime(start);
  c.end_ts = fmtDateTime(new Date(start.getTime() + int(2, 45) * 60000));
  c.store_checkin_code = chance(0.6) ? pick(storePlants()).WERKS : '';
  c.device = pick(DEVICES);
});

makeRows('az_az_oms_orders', 22, (c) => {
  const ts = pastDate(21);
  const slotStart = new Date(ts.getTime() + DAY + int(8, 18) * 3600000);
  c.order_id = seq('order', 'ORD-', 6);
  c.app_user_id = fkValue('az_az_oms_orders', 'app_user_id');
  c.store_code = pick(storePlants()).WERKS;
  c.order_ts = fmtDateTime(ts);
  c.fulfillment_type = pick(['PICKUP', 'PICKUP', 'DELIVERY']);
  c.slot_start = fmtDateTime(slotStart);
  c.slot_end = fmtDateTime(new Date(slotStart.getTime() + 3600000));
  c.order_total = (int(1500, 18000) / 100).toFixed(2);
  c.delivery_fee = pick(['0', '3.99', '5.99']);
  c.status = pick(['DELIVERED', 'PICKED_UP', 'PICKED_UP', 'CANCELLED', 'IN_PROGRESS']);
});

makeRows('sap_sap_makt', ITEMS.length, (c, i) => {
  const mara = rowsOf('sap_sap_mara')[i];
  c.MATNR = mara.MATNR;
  c.SPRAS = 'EN';
  c.MAKTX = ITEMS[i].name;
});

makeRows('sap_sap_mch1', 24, (c) => {
  const mara = pickRow('sap_sap_mara');
  const lfa1 = fkRow('sap_sap_mch1', 'LIFNR');
  const made = pastDate(30);
  c.MATNR = mara.MATNR;
  c.CHARG = seq('charg', 'LOT', 5);
  c.LIFNR = lfa1?.LIFNR ?? '';
  c.LICHA = `VB${int(10000, 99999)}`;
  c.HSDAT = fmtDate(made);
  c.VFDAT = fmtDate(new Date(made.getTime() + int(4, 30) * DAY));
  c.HERKL = pick(['US', 'US', 'MX', 'CL', 'PE']);
});
/** Pick an MCH1 batch, optionally constrained to a material. */
const batchFor = (matnr) => {
  const matches = rowsOf('sap_sap_mch1').filter((r) => r.MATNR === matnr);
  return matches.length ? pick(matches) : pickRow('sap_sap_mch1');
};

makeRows('sap_sap_eina', 18, (c) => {
  const mara = fkRow('sap_sap_eina', 'MATNR');
  const lfa1 = fkRow('sap_sap_eina', 'LIFNR');
  const sup = SUPPLIERS.find((s) => s.name === lfa1?.NAME1);
  c.INFNR = seq('infnr', '53', 5);
  c.MATNR = mara?.MATNR ?? '';
  c.LIFNR = lfa1?.LIFNR ?? '';
  c.IDNLF = `${(sup?.name ?? 'VEN').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase()}-${mara?.MATNR ?? ''}`;
  c.MEINS = mara?.MEINS ?? 'EA';
});

makeRows('sap_sap_ekko', 20, (c) => {
  const isSTO = chance(0.25);
  c.EBELN = seq('ebeln', '45', 8);
  c.BSART = isSTO ? 'UB' : 'NB';
  c.LIFNR = fkValue('sap_sap_ekko', 'LIFNR');
  c.RESWK = isSTO ? pick(storePlants()).WERKS : '';
  c.BEDAT = fmtDate(pastDate(35));
  c.EKORG = 'FP01';
});

makeRows('sap_sap_likp', 20, (c) => {
  const d = pastDate(25);
  c.VBELN = seq('vbeln', '80', 6);
  c.LFART = 'EL';
  c.LIFNR = fkValue('sap_sap_likp', 'LIFNR');
  c.KUNNR = pick(storePlants()).WERKS;
  c.LFDAT = fmtDate(d);
  c.WADAT_IST = fmtDate(d);
  c.BOLNR = `BOL${int(10000000, 99999999)}`;
  c.TRAID = `TRLR-${int(1000, 9999)}`;
});

makeRows('sap_sap_rbkp', 20, (c) => {
  const d = pastDate(40);
  c.BELNR = seq('rbkp', '51', 8);
  c.GJAHR = '2026';
  c.BLART = 'RE';
  c.LIFNR = fkValue('sap_sap_rbkp', 'LIFNR');
  c.BLDAT = fmtDate(d);
  c.BUDAT = fmtDate(d);
  c.RMWWR = (int(50000, 900000) / 100).toFixed(2);
  c.XRECH = 'true';
  c.ZFBDT = fmtDate(d);
});

/* ============================================================
   Level 3 — line items / stock / events
   ============================================================ */
makeRows('hs_hs_email_events', 26, (c) => {
  c.eventId = seq('event', 'EVT-', 6);
  c.emailId = fkValue('hs_hs_email_events', 'emailId');
  c.recipient_vid = fkValue('hs_hs_email_events', 'recipient_vid');
  c.type = pick(['DELIVERED', 'DELIVERED', 'OPEN', 'OPEN', 'CLICK', 'BOUNCE']);
  c.created = fmtDateTime(pastDate(45));
});

makeRows('az_az_app_events', 30, (c) => {
  const session = fkRow('az_az_app_events', 'session_id');
  const name = pick(EVENT_NAMES);
  c.event_id = seq('appevent', 'E', 8);
  c.session_id = session?.session_id ?? '';
  c.event_ts = fmtDateTime(pastDate(30));
  c.event_name = name;
  c.sku = name === 'view_item' || name === 'add_to_cart' ? pickRow('sap_sap_mara')?.MATNR ?? '' : '';
  c.payload_json = c.sku ? `{"screen":"item","sku":"${c.sku}"}` : `{"screen":"${pick(['home', 'search', 'cart', 'deals'])}"}`;
});

makeRows('az_az_oms_order_lines', 28, (c) => {
  const order = fkRow('az_az_oms_order_lines', 'order_id');
  const mara = pickRow('sap_sap_mara');
  const ordered = int(1, 5);
  const shorted = chance(0.15);
  c.order_id = order?.order_id ?? '';
  c.line_no = itemNo('az_az_oms_order_lines', c.order_id, 1);
  c.sku = mara?.MATNR ?? '';
  c.qty_ordered = String(ordered);
  c.qty_picked = String(shorted ? Math.max(0, ordered - 1) : ordered);
  c.sub_sku = shorted ? pickRow('sap_sap_mara')?.MATNR ?? '' : '';
  c.sub_accepted = shorted ? String(chance(0.7)) : 'false';
  c.picker_id = pick(PICKERS);
});

makeRows('az_az_oms_fulfillment_events', 26, (c) => {
  const order = fkRow('az_az_oms_fulfillment_events', 'order_id');
  c.event_id = seq('fulevent', 'FE', 6);
  c.order_id = order?.order_id ?? '';
  c.event_type = pick(['ORDER_PLACED', 'PICKING_STARTED', 'ORDER_READY', 'CUSTOMER_ARRIVED', 'HANDED_OVER', 'DELIVERED']);
  c.event_ts = fmtDateTime(pastDate(21));
});

makeRows('az_az_supplier_asn_files', 20, (c) => {
  const lfa1 = pickRow('sap_sap_lfa1');
  c.file_row_id = seq('asn', 'ASN-', 6);
  c.blob_path = `s3://finepick-landing/asn/2026/10/${(lfa1?.NAME1 ?? 'supplier').toLowerCase().replace(/[^a-z]/g, '')}-${int(1, 40)}.csv`;
  c.supplier_code = lfa1?.LIFNR ?? '';
  c.raw_line = `${lfa1?.LIFNR ?? ''}|${pickRow('sap_sap_eina')?.IDNLF ?? ''}|${int(10, 400)}|CS|${fmtDate(pastDate(10))}`;
  c.landed_at = fmtDateTime(pastDate(10));
});

makeRows('sf_sf_pos_transaction_line', 30, (c) => {
  const header = fkRow('sf_sf_pos_transaction_line', 'TXN_ID');
  const i = int(0, ITEMS.length - 1);
  const it = ITEMS[i];
  const mara = rowsOf('sap_sap_mara')[i];
  const qty = int(1, 6);
  const price = int(99, 1499) / 100;
  const discount = chance(0.3) ? (price * qty * 0.1).toFixed(2) : '0';
  c.TXN_ID = header?.TXN_ID ?? '';
  c.LINE_NO = itemNo('sf_sf_pos_transaction_line', c.TXN_ID, 1);
  c.UPC = mara?.EAN11 ?? '';
  c.PLU = it.plu;
  c.QTY = String(qty);
  c.WEIGHT_LB = it.uom === 'LB' ? (int(3, 35) / 10).toFixed(1) : '';
  c.UNIT_PRICE = price.toFixed(2);
  c.DISCOUNT_AMT = discount;
  c.PROMO_CODE = chance(0.35) ? fkValue('sf_sf_pos_transaction_line', 'PROMO_CODE') : '';
  c.EXT_AMT = (qty * price - Number(discount)).toFixed(2);
});

makeRows('sf_sf_pos_tender', 26, (c) => {
  const header = fkRow('sf_sf_pos_tender', 'TXN_ID');
  c.TXN_ID = header?.TXN_ID ?? '';
  c.TENDER_SEQ = itemNo('sf_sf_pos_tender', c.TXN_ID, 1);
  c.TENDER_TYPE = pick(['CARD', 'CARD', 'CASH', 'WALLET', 'EBT']);
  c.AMOUNT = (int(400, 22000) / 100).toFixed(2);
});

makeRows('sf_sf_store_traffic', 24, (c) => {
  const store = pick(storePlants());
  c.STORE_CODE = store.WERKS;
  c.BUSINESS_DATE = fmtDate(pastDate(14));
  c.HOUR = String(int(6, 22));
  c.ENTRIES = String(int(40, 400));
  c.EXITS = String(int(40, 400));
  c.SENSOR_ID = `SENS-${store.WERKS}-0${int(1, 2)}`;
});

makeRows('sap_sap_batch_class', 24, (c) => {
  const batch = fkRow('sap_sap_batch_class', 'CHARG');
  const attr = pick([
    ['GRADE', pick(['US#1', 'US#2', 'FANCY', 'CHOICE'])],
    ['BRIX', String(int(8, 16))],
    ['COLOR', pick(['DEEP_RED', 'GREEN', 'YELLOW', 'ORANGE'])],
    ['FIRMNESS', pick(['FIRM', 'RIPE', 'VERY_RIPE'])],
  ]);
  c.MATNR = batch?.MATNR ?? '';
  c.CHARG = batch?.CHARG ?? '';
  c.ATNAM = attr[0];
  c.ATWRT = attr[1];
});

makeRows('sap_sap_mchb', 26, (c) => {
  const batch = fkRow('sap_sap_mchb', 'CHARG');
  const onHand = int(0, 400);
  const inQa = int(0, 40);
  c.MATNR = batch?.MATNR ?? '';
  c.WERKS = fkValue('sap_sap_mchb', 'WERKS');
  c.LGORT = pick(['FG01', 'RM01', 'QA01', 'BLK1']);
  c.CHARG = batch?.CHARG ?? '';
  c.CLABS = String(onHand);
  c.CINSM = String(inQa);
  c.CSPEM = String(chance(0.2) ? int(1, 20) : 0);
});

makeRows('sap_sap_eine', 20, (c) => {
  const eina = fkRow('sap_sap_eine', 'INFNR');
  c.INFNR = eina?.INFNR ?? '';
  c.EKORG = 'FP01';
  c.WERKS = pick(DC_PLANTS).code;
  c.NETPR = (int(50, 2000) / 100).toFixed(2);
  c.PEINH = '1';
  c.APLFZ = String(int(2, 14));
});

makeRows('sap_sap_ekpo', 30, (c) => {
  const ekko = fkRow('sap_sap_ekpo', 'EBELN');
  const mara = fkRow('sap_sap_ekpo', 'MATNR');
  c.EBELN = ekko?.EBELN ?? '';
  c.EBELP = itemNo('sap_sap_ekpo', c.EBELN, 5).replace(/^0+(?=\d{2})/, ''); // 10, 20, 30…
  c.EBELP = String(Number(c.EBELP) * 10).padStart(5, '0');
  c.MATNR = mara?.MATNR ?? '';
  c.WERKS = ekko?.RESWK || fkValue('sap_sap_ekpo', 'WERKS');
  c.MENGE = String(int(10, 400));
  c.MEINS = mara?.MEINS ?? 'EA';
  c.NETPR = (int(50, 2000) / 100).toFixed(2);
  c.EKET_EINDT = fmtDate(chance(0.5) ? futureDate(20) : pastDate(10));
});

/* ============================================================
   Level 4 — deliveries, material docs, invoices
   ============================================================ */
makeRows('sap_sap_lips', 26, (c) => {
  const likp = fkRow('sap_sap_lips', 'VBELN');
  const ekpo = fkRow('sap_sap_lips', 'VGBEL');
  const batch = batchFor(ekpo?.MATNR);
  c.VBELN = likp?.VBELN ?? '';
  c.POSNR = itemNo('sap_sap_lips', c.VBELN, 6);
  c.MATNR = ekpo?.MATNR ?? '';
  c.CHARG = batch?.CHARG ?? '';
  c.WERKS = ekpo?.WERKS || fkValue('sap_sap_lips', 'WERKS');
  c.LFIMG = String(int(5, 200));
  c.VRKME = 'CS';
  c.VGBEL = ekpo?.EBELN ?? '';
  c.VGPOS = ekpo?.EBELP ?? '';
});

makeRows('sap_sap_matdoc', 30, (c) => {
  const ekpo = fkRow('sap_sap_matdoc', 'EBELN');
  const batch = batchFor(ekpo?.MATNR);
  c.MBLNR = seq('mblnr', '49', 8);
  c.ZEILE = itemNo('sap_sap_matdoc', c.MBLNR, 4);
  c.BWART = pick(['101', '101', '101', '551', '701', '702']);
  c.MATNR = ekpo?.MATNR ?? '';
  c.CHARG = batch?.CHARG ?? '';
  c.WERKS = ekpo?.WERKS || fkValue('sap_sap_matdoc', 'WERKS');
  c.LGORT = pick(['FG01', 'RM01', 'QA01']);
  c.MENGE = String(int(5, 300));
  c.DMBTR = (int(1000, 80000) / 100).toFixed(2);
  c.BUDAT = fmtDate(pastDate(20));
  c.EBELN = ekpo?.EBELN ?? '';
  c.VBELN_IM = fkValue('sap_sap_matdoc', 'VBELN_IM');
  c.USNAM = pick(WAREHOUSE_USERS);
});

makeRows('sap_sap_rseg', 26, (c) => {
  const rbkp = fkRow('sap_sap_rseg', 'BELNR');
  const ekpo = fkRow('sap_sap_rseg', 'EBELN');
  c.BELNR = rbkp?.BELNR ?? '';
  c.BUZEI = itemNo('sap_sap_rseg', c.BELNR, 3);
  c.EBELN = ekpo?.EBELN ?? '';
  c.EBELP = ekpo?.EBELP ?? '';
  c.MATNR = ekpo?.MATNR ?? '';
  c.MENGE = String(int(10, 300));
  c.WRBTR = (int(5000, 200000) / 100).toFixed(2);
  c.LFBNR = fkValue('sap_sap_rseg', 'LFBNR');
});

makeRows('sap_sap_ewm_ordim_c', 26, (c) => {
  const batch = fkRow('sap_sap_ewm_ordim_c', 'CHARG');
  const requested = int(5, 120);
  c.TANUM = seq('tanum', 'T', 6);
  c.LGNUM = 'FP01';
  c.PROCTY = pick(['PUTAWY', 'PICK', 'REPL']);
  c.MATNR = batch?.MATNR ?? '';
  c.CHARG = batch?.CHARG ?? '';
  c.VSOLA = String(requested);
  c.NISTA = String(chance(0.9) ? requested : requested - int(1, 3));
  c.VLTYP = 'BULK-01';
  c.NLTYP = pick(['PICK-01', 'PICK-02', 'STAGE']);
  c.CONFIRMED_AT = fmtDateTime(pastDate(15));
  c.CONFIRMED_BY = pick(WAREHOUSE_USERS);
  c.REFDOC = pick([...rowsOf('sap_sap_likp').map((r) => r.VBELN), ...rowsOf('sap_sap_ekko').map((r) => r.EBELN)]);
});

/* ============================================================
   Level 5 — QA, finance actuals/plan
   ============================================================ */
makeRows('sap_sap_qals', 20, (c) => {
  const matdoc = fkRow('sap_sap_qals', 'MBLNR');
  c.PRUEFLOS = seq('prueflos', '89', 6);
  c.MATNR = matdoc?.MATNR ?? '';
  c.CHARG = matdoc?.CHARG ?? '';
  c.WERKS = matdoc?.WERKS || pickRow('sap_sap_t001w')?.WERKS || ''; /* WERKS/LIFNR carry no lookup metadata here */
  c.LIFNR = pickRow('sap_sap_lfa1')?.LIFNR ?? '';
  c.MBLNR = matdoc?.MBLNR ?? '';
  c.LOSMENGE = String(int(5, 100));
  c.ENSTEHDAT = fmtDate(pastDate(18));
});

makeRows('sap_sap_qave', 22, (c) => {
  const qals = fkRow('sap_sap_qave', 'PRUEFLOS');
  const accepted = chance(0.85);
  c.PRUEFLOS = qals?.PRUEFLOS ?? '';
  c.VCODE = accepted ? 'A' : 'R';
  c.VAUSWAHLMG = accepted ? 'ACCEPTED' : pick(['REJECTED', 'REGRADE', 'PARTIAL']);
  c.VDATUM = fmtDate(pastDate(15));
  c.VNAME = pick(WAREHOUSE_USERS);
});

makeRows('sap_sap_acdoca', 28, (c) => {
  c.BELNR = seq('acdoca', '19', 8);
  c.DOCLN = itemNo('sap_sap_acdoca', c.BELNR, 6);
  c.RLDNR = '0L';
  c.RBUKRS = 'FP01';
  c.GJAHR = '2026';
  c.RACCT = fkValue('sap_sap_acdoca', 'RACCT');
  c.RCNTR = `CC${int(100, 140)}`;
  c.PRCTR = `PC${int(100, 120)}`;
  c.WERKS = fkValue('sap_sap_acdoca', 'WERKS');
  c.PS_POSID = chance(0.15) ? `CAPEX-2026-${int(100, 999)}` : '';
  c.BUDAT = fmtDate(pastDate(45));
  c.HSL = (int(-500000, 500000) / 100).toFixed(2);
});

makeRows('sap_sap_acdocp', 22, (c) => {
  c.PLAN_ID = seq('plan', 'PLN-', 4);
  c.CATEGORY = pick(['BUDGET', 'FORECAST']);
  c.RACCT = fkValue('sap_sap_acdocp', 'RACCT');
  c.PRCTR = `PC${int(100, 120)}`;
  c.WERKS = fkValue('sap_sap_acdocp', 'WERKS');
  c.FISCYEARPER = `2026${pad(int(1, 12))}`;
  c.HSL = (int(10000, 600000) / 100).toFixed(2);
});

/* ============================================================
   Write CSVs
   ============================================================ */
function csvCell(v) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function writeCsv(filePath, columns, rows) {
  const head = columns.map(csvCell).join(',');
  const body = rows.map((r) => columns.map((c) => csvCell(r[c])).join(','));
  writeFileSync(filePath, [head, ...body].join('\n') + '\n');
}

const SKIP_PARENTS = new Set(['crm_contacts', 'helpdesk_tickets']); // disk parents, not generated here
let tableCount = 0;
for (const [tableId, { schema, rows }] of Object.entries(tables)) {
  if (SKIP_PARENTS.has(tableId)) continue;
  const columns = schema.columns.map((col) => col.name);
  for (const row of rows) {
    for (const colName of columns) {
      if (row[colName] === undefined) throw new Error(`${tableId}: missing column ${colName}`);
    }
  }
  writeCsv(join(ROWS_DIR, `${tableId}.csv`), columns, rows);
  tableCount++;
}

/* Every FinePick table in the registry must have been generated. */
const missing = Object.keys(schemaById).filter((id) => !tables[id]);
if (missing.length) throw new Error(`No rows generated for: ${missing.join(', ')}`);

/* ── FK sanity checks (derived from source-tables.json lookups) ─ */
let chainCount = 0;
let orphanTotal = 0;
for (const [childId, cols] of Object.entries(LOOKUPS)) {
  for (const [childCol, lk] of Object.entries(cols)) {
    const parentVals = new Set(rowsOf(lk.table).map((r) => r[lk.column]));
    const orphans = rowsOf(childId).filter((r) => r[childCol] && !parentVals.has(r[childCol])).length;
    chainCount += 1;
    orphanTotal += orphans;
    if (orphans) console.warn(`  ⚠ ${childId}.${childCol} → ${lk.table}.${lk.column}: ${orphans} orphan(s)`);
  }
}

/* ============================================================
   FinePick ontology modules (fp_* nodes)

   The fp_* nodes in data/ontology-models.json are seeded from the
   conformed FinePick model; their base tables are the FinePick raw
   tables generated above, so the main generator skips them and this
   section writes data/rows/modules/<nodeId>.csv here. FK fields are
   wired to the parent module's PK space (raw value kept when it
   already exists in the parent pool, otherwise redrawn) so the
   ontology edge checks in verify-table-data.mjs stay orphan-free.
   ============================================================ */
const ontology = JSON.parse(readFileSync(join(ROOT, 'data/ontology-models.json'), 'utf8'));
const fpNodes = ontology.nodes.filter((n) => n.id.startsWith('fp_'));
const MODULES_DIR = join(ROWS_DIR, 'modules');
mkdirSync(MODULES_DIR, { recursive: true });

/** Read a full CSV the main generator wrote (all columns, as objects). */
function readDiskTable(tableId) {
  const p = join(ROWS_DIR, `${tableId}.csv`);
  if (!existsSync(p)) throw new Error(`${p} missing — run the main generator first (npm run generate:data)`);
  const [header, ...rows] = parseCsv(readFileSync(p, 'utf8'));
  return rows.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
}

const modules = {};
const moduleRows = (id) => modules[id]?.rows ?? [];
const moduleSet = (id, field) => new Set(moduleRows(id).map((r) => r[field]));
/** Keep a raw FK value when it exists in the parent module, else redraw. */
const wireFk = (value, parentId, pkField) => {
  const pool = moduleRows(parentId);
  if (!pool.length) return '';
  if (value && moduleSet(parentId, pkField).has(value)) return value;
  return pick(pool)[pkField];
};
/** Optional FK — keep a valid raw value, else blank (never redrawn). */
const keepFk = (value, parentId, pkField) =>
  value && moduleSet(parentId, pkField).has(value) ? value : '';

const FP_MODULE_BUILDERS = {
  fp_location() {
    const MARKETS = { TX: 'MKT-S', FL: 'MKT-S', GA: 'MKT-S', NC: 'MKT-S', TN: 'MKT-S',
                      AZ: 'MKT-W', CO: 'MKT-W', OR: 'MKT-W', WA: 'MKT-W', CA: 'MKT-W', NV: 'MKT-W' };
    return rowsOf('sap_sap_t001w').map((r, i) => ({
      store_id: r.WERKS, location_name: r.NAME1, location_type: r.VLFKZ,
      city: r.ORT01, country: r.LAND1,
      market_id: MARKETS[r.REGIO] ?? 'MKT-S',
      open_date: `${2009 + (i % 14)}-${pad(int(1, 12))}-${pad(int(1, 28))}`,
      selling_sq_ft: r.VLFKZ === 'STORE' ? String(int(18000, 56000)) : String(int(90000, 140000)),
      automation_level: r.VLFKZ === 'DC' ? pick(['Automated', 'Semi-automated']) : pick(['Manual', 'Manual', 'Semi-automated']),
    }));
  },
  fp_supplier() {
    return rowsOf('sap_sap_lfa1').map((r) => ({
      supplier_id: r.LIFNR, supplier_name: r.NAME1, country: r.LAND1, payment_terms: r.ZTERM,
      supplier_tier: pick(['Tier 1', 'Tier 2', 'Tier 3']), org_id: 'ORG1',
    }));
  },
  fp_item() {
    const names = new Map();
    for (const m of rowsOf('sap_sap_makt')) if (!names.has(m.MATNR)) names.set(m.MATNR, m.MAKTX);
    return rowsOf('sap_sap_mara').map((r) => ({
      item_id: r.MATNR, item_name: names.get(r.MATNR) ?? '', gtin: r.EAN11,
      uom: r.MEINS, shelf_life_days: r.MHDHB,
      category: r.MATKL, retail_price: (int(99, 2999) / 100).toFixed(2),
    }));
  },
  fp_customer() {
    return readDiskTable('crm_contacts').map((r) => ({
      customer_id: r.Id, full_name: r['Full Name'], email: r.Email,
      phone: r.Phone, signup_date: String(r['Created Time'] ?? '').split(' ')[0],
      home_location_id: pick(moduleRows('fp_location')).store_id,
    }));
  },
  fp_club_membership() {
    return rowsOf('crm_crm_club_memberships').map((r) => ({
      membership_id: r.id, customer_id: wireFk(r.Contact, 'fp_customer', 'customer_id'),
      membership_type: r.Membership_Type, start_date: r.Start_Date,
      expiry_date: r.Expiry_Date, status: r.Status, annual_fee: r.Fee,
    }));
  },
  fp_promotion() {
    return rowsOf('sf_sf_pos_promotion').map((r) => ({
      promo_id: r.PROMO_CODE, promo_name: r.PROMO_NAME, promo_type: r.PROMO_TYPE,
      discount_pct: r.DISCOUNT_PCT, start_date: r.START_DATE, end_date: r.END_DATE,
      supplier_id: wireFk(r.VENDOR_ID, 'fp_supplier', 'supplier_id'),
    }));
  },
  fp_purchase_order() {
    return rowsOf('sap_sap_ekko').map((r) => ({
      po_id: r.EBELN, supplier_id: wireFk(r.LIFNR, 'fp_supplier', 'supplier_id'),
      dest_location_id: wireFk(r.RESWK, 'fp_location', 'store_id'),
      order_date: r.BEDAT, order_type: r.BSART,
    }));
  },
  fp_purchase_order_line() {
    return rowsOf('sap_sap_ekpo').map((r) => ({
      po_line_id: `${r.EBELN}-${r.EBELP}`, po_id: wireFk(r.EBELN, 'fp_purchase_order', 'po_id'),
      item_id: wireFk(r.MATNR, 'fp_item', 'item_id'),
      ordered_qty: r.MENGE, unit_cost: r.NETPR, delivery_date: r.EKET_EINDT,
    }));
  },
  fp_lot() {
    return rowsOf('sap_sap_mch1').map((r) => ({
      lot_id: r.CHARG, item_id: wireFk(r.MATNR, 'fp_item', 'item_id'),
      supplier_id: wireFk(r.LIFNR, 'fp_supplier', 'supplier_id'),
      lot_number: r.LICHA, pack_date: r.HSDAT, expiry_date: r.VFDAT, country_of_origin: r.HERKL,
    }));
  },
  fp_inventory_daily() {
    return rowsOf('sap_sap_mchb').map((r, i) => ({
      snapshot_id: `SNP-${String(i + 1).padStart(5, '0')}`,
      location_id: wireFk(r.WERKS, 'fp_location', 'store_id'),
      item_id: wireFk(r.MATNR, 'fp_item', 'item_id'),
      lot_id: wireFk(r.CHARG, 'fp_lot', 'lot_id'),
      on_hand_qty: r.CLABS, reserved_qty: r.CINSM, on_order_qty: r.CSPEM,
    }));
  },
  fp_pos_transaction() {
    return rowsOf('sf_sf_pos_transaction_header').map((r) => ({
      transaction_id: r.TXN_ID, location_id: wireFk(r.STORE_CODE, 'fp_location', 'store_id'),
      transaction_ts: r.TXN_TS,
      customer_id: chance(0.7) ? pick(moduleRows('fp_customer')).customer_id : '',
      channel: r.CHANNEL, total_amount: r.TOTAL_AMT,
    }));
  },
  fp_pos_transaction_line() {
    return rowsOf('sf_sf_pos_transaction_line').map((r) => ({
      line_id: `${r.TXN_ID}-${r.LINE_NO}`,
      transaction_id: wireFk(r.TXN_ID, 'fp_pos_transaction', 'transaction_id'),
      item_id: wireFk(r.UPC, 'fp_item', 'item_id'),
      promo_id: keepFk(r.PROMO_CODE, 'fp_promotion', 'promo_id'),
      qty: r.QTY, unit_price: r.UNIT_PRICE, discount_amt: r.DISCOUNT_AMT, net_amount: r.EXT_AMT,
    }));
  },
  fp_campaign() {
    const channel = new Map();
    for (const e of rowsOf('hs_hs_marketing_emails')) {
      if (!channel.has(e.campaignId)) channel.set(e.campaignId, e.channel);
    }
    return rowsOf('hs_hs_campaigns').map((r) => ({
      campaign_id: r.campaignId, campaign_name: r.name,
      channel: channel.get(r.campaignId) ?? 'Email',
      promo_id: keepFk(r.promo_code, 'fp_promotion', 'promo_id'),
      start_date: r.startDate, end_date: r.endDate, budget: r.budget,
    }));
  },
  fp_online_order() {
    return rowsOf('az_az_oms_orders').map((r) => ({
      online_order_id: r.order_id,
      customer_id: pick(moduleRows('fp_customer')).customer_id,
      fulfill_location_id: wireFk(r.store_code, 'fp_location', 'store_id'),
      order_ts: r.order_ts, fulfillment_type: r.fulfillment_type,
      order_value: r.order_total, delivery_cost: r.delivery_fee, status: r.status,
    }));
  },
  fp_support_ticket() {
    const happiness = new Map(rowsOf('helpdesk_desk_customer_happiness').map((h) => [h.ticketId, h.rating]));
    return readDiskTable('helpdesk_tickets').map((r) => ({
      ticket_id: r.ID, subject: r.Subject,
      customer_id: pick(moduleRows('fp_customer')).customer_id,
      category: r.Category, priority: r.Priority, status: r.Status, channel: r.Channel,
      created_ts: r['Created Time'],
      happiness_rating: happiness.get(r.ID) ?? r['Happiness Rating'] ?? '',
      location_id: pick(moduleRows('fp_location')).store_id,
    }));
  },
  fp_organization() {
    const stores = moduleRows('fp_location').filter((r) => r.location_type === 'STORE');
    const revenue = moduleRows('fp_pos_transaction')
      .reduce((s, r) => s + Number(r.total_amount || 0), 0)
      + moduleRows('fp_online_order').reduce((s, r) => s + Number(r.order_value || 0), 0);
    return [{
      org_id: 'ORG1', org_name: 'FinePick Retail', legal_name: 'FinePick Retail Ltd',
      industry: 'Grocery retail', hq_city: 'Austin', hq_country: 'US',
      founded_year: '2009', employee_count: String(moduleRows('fp_associate').length || 1850),
      store_count: String(stores.length), website: 'finepick.com',
      fy_revenue: Math.round(revenue * 52).toFixed(0), fy_gross_margin_pct: '28.4',
    }];
  },
  fp_market() {
    return [
      { market_id: 'MKT-S', market_name: 'South', region_name: 'US South', regional_cfo: 'R. Alvarez', org_id: 'ORG1' },
      { market_id: 'MKT-W', market_name: 'West', region_name: 'US West', regional_cfo: 'D. Kim', org_id: 'ORG1' },
    ];
  },
  fp_gl_account() {
    return rowsOf('sap_sap_ska1').map((r) => ({
      gl_account_id: r.SAKNR, account_name: r.TXT50,
      statement: r.XBILK === 'true' ? 'Balance sheet' : 'P&L',
      pl_line: r.TXT50, is_four_wall: String(Number(r.SAKNR) >= 600000 && Number(r.SAKNR) < 700000),
    }));
  },
  fp_pl_line() {
    const out = [];
    const stores = moduleRows('fp_location');
    rowsOf('sap_sap_acdoca').forEach((r, i) => {
      out.push({
        pl_id: `PL-${r.BELNR}-${r.DOCLN}`,
        gl_account_id: wireFk(r.RACCT, 'fp_gl_account', 'gl_account_id'),
        location_id: wireFk(r.WERKS, 'fp_location', 'store_id'),
        fiscal_year: r.GJAHR, fiscal_period: `P${String((i % 12) + 1).padStart(2, '0')}`,
        cost_center: r.RCNTR, scenario: 'ACTUAL', amount: r.HSL,
      });
    });
    rowsOf('sap_sap_acdocp').forEach((r) => {
      out.push({
        pl_id: `PL-${r.PLAN_ID}`,
        gl_account_id: wireFk(r.RACCT, 'fp_gl_account', 'gl_account_id'),
        location_id: wireFk(r.WERKS, 'fp_location', 'store_id'),
        fiscal_year: String(r.FISCYEARPER).slice(0, 4), fiscal_period: `P${String(r.FISCYEARPER).slice(4)}`,
        cost_center: r.PRCTR, scenario: r.CATEGORY, amount: r.HSL,
      });
    });
    return out;
  },
  fp_associate() {
    const stores = moduleRows('fp_location');
    const roles = ['Store manager', 'Department lead', 'Cashier', 'Stocker', 'Receiver', 'Picker', 'Butcher', 'Baker'];
    return Array.from({ length: 22 }, (_, i) => ({
      associate_id: `A-${String(10001 + i)}`,
      location_id: pick(stores).store_id,
      job_role: pick(roles), work_area: pick(['Front end', 'Produce', 'Backroom', 'Ambient', 'Fresh']),
      hire_date: fmtDate(pastDate(2200, 60)), employment_status: pick(['Active', 'Active', 'Active', 'Leave']),
      org_id: 'ORG1',
    }));
  },
  fp_shift_labor() {
    const associates = moduleRows('fp_associate');
    return Array.from({ length: 28 }, (_, i) => {
      const a = pick(associates);
      const hours = int(4, 9);
      const ot = chance(0.2) ? int(1, 3) : 0;
      return {
        shift_id: `SH-${String(50001 + i)}`,
        associate_id: a.associate_id, location_id: a.location_id,
        work_date: fmtDate(pastDate(21)), work_area: a.work_area,
        hours_worked: String(hours), overtime_hours: String(ot),
        labor_cost: ((hours + ot * 1.5) * int(15, 32)).toFixed(2),
      };
    });
  },
  fp_return() {
    const lines = moduleRows('fp_pos_transaction_line');
    return Array.from({ length: 12 }, (_, i) => {
      const line = pick(lines);
      return {
        return_id: `RT-${String(70001 + i)}`,
        transaction_id: line.transaction_id,
        item_id: line.item_id,
        lot_id: keepFk(pick(moduleRows('fp_lot')).lot_id, 'fp_lot', 'lot_id'),
        return_ts: fmtDateTime(pastDate(14)),
        qty: String(int(1, 3)),
        refund_amount: (Number(line.unit_price || 1) * int(1, 3)).toFixed(2),
        reason: pick(['Spoiled', 'Wrong item', 'Damaged', 'Changed mind', 'Overcharged']),
      };
    });
  },
  fp_supplier_invoice_line() {
    const rbkp = new Map(rowsOf('sap_sap_rbkp').map((r) => [r.BELNR, r]));
    return rowsOf('sap_sap_rseg').map((r) => {
      const head = rbkp.get(r.BELNR);
      return {
        invoice_line_id: `${r.BELNR}-${r.BUZEI}`, invoice_number: r.BELNR,
        supplier_id: wireFk(head?.LIFNR, 'fp_supplier', 'supplier_id'),
        po_line_id: wireFk(r.EBELN && r.EBELP ? `${r.EBELN}-${r.EBELP}` : '', 'fp_purchase_order_line', 'po_line_id'),
        item_id: wireFk(r.MATNR, 'fp_item', 'item_id'),
        billed_qty: r.MENGE, billed_amount: r.WRBTR, invoice_date: head?.BLDAT ?? '',
      };
    });
  },
};

/* Parents before children so wireFk pools exist. */
const FP_MODULE_ORDER = [
  'fp_location', 'fp_supplier', 'fp_item', 'fp_customer',
  'fp_club_membership', 'fp_promotion', 'fp_purchase_order', 'fp_purchase_order_line',
  'fp_lot', 'fp_inventory_daily', 'fp_pos_transaction', 'fp_pos_transaction_line',
  'fp_campaign', 'fp_online_order', 'fp_support_ticket', 'fp_supplier_invoice_line',
  'fp_gl_account', 'fp_market', 'fp_associate', 'fp_shift_labor', 'fp_pl_line', 'fp_return',
  'fp_organization',
];
for (const id of FP_MODULE_ORDER) {
  modules[id] = { rows: FP_MODULE_BUILDERS[id]() };
}
for (const node of fpNodes) {
  const m = modules[node.id];
  if (!m) throw new Error(`No module builder for ${node.id}`);
  if (!m.rows.length) throw new Error(`${node.id}: no module rows generated`);
  writeCsv(join(MODULES_DIR, `${node.id}.csv`), node.schema.map((f) => f.name), m.rows);
}

console.log(`✔ ${tableCount} FinePick source tables → data/rows/`);
console.log(`✔ ${fpNodes.length} FinePick ontology modules → data/rows/modules/`);
console.log(`  FK check: ${orphanTotal} orphan(s) across ${chainCount} FinePick lookup chains (full audit: npm run verify:data)`);
