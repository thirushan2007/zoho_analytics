#!/usr/bin/env node
/* ============================================================
   import-finepick-ontology.mjs — Seed the FinePick ontology model

   Appends 16 conformed-model nodes (fp_*) + 23 edges + field
   mappings to data/ontology-models.json, alongside the existing
   19-node Customer 360 model. The model is curated down from the
   50 conformed FinePick tables in temp/finepick-extracted.json
   (dim_date / dim_market / dim_subcategory / dim_grade and the
   GAP tables are intentionally left out to keep the count low).

   Conventions mirror the existing model:
   - node.table / node.tables reference raw source tables from
     data/source-tables.json (the doubled FinePick ids, e.g.
     sap_sap_mara, sf_sf_pos_transaction_header).
   - fieldMappingOverrides map a node field → a raw column on the
     primary table (or on one of node.tables for stitched fields).
   - fieldMultiSource lists stitched columns on secondary tables.
   - Edges come from the conformed joins; join.fromField is a field
     on the parent (from) node, join.toField on the child (to) node.

   Idempotent: existing fp_* nodes/edges/mappings are replaced.

   Run: node ./temp/import-finepick-ontology.mjs
   ============================================================ */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MODELS_PATH = join(ROOT, 'data/ontology-models.json');
const SOURCE_PATH = join(ROOT, 'data/source-tables.json');

const ontology = JSON.parse(readFileSync(MODELS_PATH, 'utf8'));
const sourceTables = JSON.parse(readFileSync(SOURCE_PATH, 'utf8'));

const tableById = {};
for (const s of sourceTables.sources) {
  for (const t of s.tables) tableById[t.id] = t;
}
const hasColumn = (tableId, col) =>
  !!tableById[tableId]?.columns.some((c) => c.name === col);

/* ── Nodes ────────────────────────────────────────────────── */
/* schema field order = module CSV column order (the generator
   writes data/rows/modules/<id>.csv in this exact order). */
const NODES = [
  {
    id: 'fp_location', label: 'Location', source: 'sapmm',
    x: 380, y: 540, r: 56,
    table: 'sap_sap_t001w',
    entityType: 'Profile',
    records: '20',
    description: 'FinePick stores and distribution centres — the SAP plant master (T001W), hub of the retail supply chain.',
    schema: [
      { name: 'location_id', type: 'Text', key: 'PK' },
      { name: 'location_name', type: 'Text' },
      { name: 'location_type', type: 'Text' },
      { name: 'city', type: 'Text' },
      { name: 'country', type: 'Text' },
    ],
    preview: [
      ['DC01', 'FinePick DC Dallas', 'DC', 'Dallas', 'US'],
      ['ST01', 'FinePick Austin', 'STORE', 'Austin', 'US'],
      ['ST04', 'FinePick Miami', 'STORE', 'Miami', 'US'],
      ['ST14', 'FinePick Seattle', 'STORE', 'Seattle', 'US'],
    ],
    overrides: { location_id: 'WERKS', location_name: 'NAME1', location_type: 'VLFKZ', city: 'ORT01', country: 'LAND1' },
  },
  {
    id: 'fp_item', label: 'Item', source: 'sapmm',
    x: 600, y: 300, r: 56,
    table: 'sap_sap_mara',
    tables: ['sap_sap_mara', 'sap_sap_makt'],
    entityType: 'Profile',
    records: '20',
    description: 'Grocery and produce articles from the SAP material master (MARA) with English descriptions stitched from MAKT.',
    schema: [
      { name: 'item_id', type: 'Text', key: 'PK' },
      { name: 'item_name', type: 'Text' },
      { name: 'gtin', type: 'Text' },
      { name: 'uom', type: 'Text' },
      { name: 'shelf_life_days', type: 'Number' },
    ],
    preview: [
      ['100123', 'Organic Bananas 1kg', '0400011200011', 'KG', '5'],
      ['100124', 'Hass Avocado 4ct', '0400011200028', 'EA', '7'],
      ['100135', 'Whole Milk 1gal', '0400011203104', 'EA', '10'],
      ['100141', 'Sourdough Loaf', '0400011204415', 'EA', '3'],
    ],
    overrides: { item_id: 'MATNR', item_name: 'MAKTX', gtin: 'EAN11', uom: 'MEINS', shelf_life_days: 'MHDHB' },
    multiSource: {
      item_name: [{ table: 'sap_sap_makt', column: 'MAKTX' }],
    },
  },
  {
    id: 'fp_supplier', label: 'Supplier', source: 'sapmm',
    x: 120, y: 180, r: 50,
    table: 'sap_sap_lfa1',
    entityType: 'Profile',
    records: '15',
    description: 'Produce and grocery vendors from the SAP vendor master (LFA1).',
    schema: [
      { name: 'supplier_id', type: 'Text', key: 'PK' },
      { name: 'supplier_name', type: 'Text' },
      { name: 'country', type: 'Text' },
      { name: 'payment_terms', type: 'Text' },
    ],
    preview: [
      ['500100', 'FreshFarms Co', 'US', 'NT30'],
      ['500101', 'Valley Produce Group', 'US', 'NT30'],
      ['500102', 'SunOrchard Citrus', 'US', 'NT45'],
      ['500103', 'Pacific Dairy Farms', 'US', 'NT15'],
    ],
    overrides: { supplier_id: 'LIFNR', supplier_name: 'NAME1', country: 'LAND1', payment_terms: 'ZTERM' },
  },
  {
    id: 'fp_customer', label: 'Customer', source: 'crm',
    x: 1130, y: 700, r: 58,
    table: 'crm_contacts',
    entityType: 'Profile',
    records: '4,812',
    description: 'FinePick shoppers and loyalty members, sourced from Zoho CRM contacts — hub of the demand side of the model.',
    schema: [
      { name: 'customer_id', type: 'Text', key: 'PK' },
      { name: 'full_name', type: 'Text' },
      { name: 'email', type: 'Text' },
      { name: 'phone', type: 'Text' },
      { name: 'signup_date', type: 'Date' },
    ],
    preview: [
      ['CONT-501', 'Sarah Chen', 'sarah.chen@mail.com', '+1 415 555 0132', '2025-11-03'],
      ['CONT-502', 'Mark Doyle', 'mark.d@mail.com', '+1 206 555 0118', '2025-12-19'],
      ['CONT-503', 'Priya Nair', 'priya.n@mail.com', '+1 512 555 0177', '2026-02-08'],
      ['CONT-504', 'Tom Alvarez', 't.alvarez@mail.com', '+1 305 555 0141', '2026-04-27'],
    ],
    overrides: { customer_id: 'Id', full_name: 'Full Name', email: 'Email', phone: 'Phone', signup_date: 'Created Time' },
  },
  {
    id: 'fp_club_membership', label: 'Club Membership', source: 'crm',
    x: 1360, y: 800, r: 46,
    table: 'crm_crm_club_memberships',
    entityType: 'Engagement',
    records: '1,936',
    description: 'Paid FinePick Club memberships held by customers, tracked in CRM.',
    schema: [
      { name: 'membership_id', type: 'Text', key: 'PK' },
      { name: 'customer_id', type: 'Text', key: 'FK' },
      { name: 'membership_type', type: 'Text' },
      { name: 'start_date', type: 'Date' },
      { name: 'expiry_date', type: 'Date' },
      { name: 'status', type: 'Text' },
      { name: 'annual_fee', type: 'Currency' },
    ],
    preview: [
      ['MEM-0001', 'CONT-501', 'Premium', '2025-01-15', '2026-01-15', 'Active', '99'],
      ['MEM-0002', 'CONT-502', 'Standard', '2025-06-01', '2026-06-01', 'Active', '49'],
      ['MEM-0003', 'CONT-503', 'Premium', '2024-11-20', '2025-11-20', 'Expired', '99'],
      ['MEM-0004', 'CONT-504', 'Standard', '2026-03-10', '2027-03-10', 'Active', '49'],
    ],
    overrides: { membership_id: 'id', customer_id: 'Contact', membership_type: 'Membership_Type', start_date: 'Start_Date', expiry_date: 'Expiry_Date', status: 'Status', annual_fee: 'Fee' },
  },
  {
    id: 'fp_pos_transaction', label: 'POS Transaction', source: 'sf',
    x: 640, y: 560, r: 52,
    table: 'sf_sf_pos_transaction_header',
    entityType: 'Engagement',
    records: '38,400',
    description: 'Store checkouts from the Snowflake POS feed — one header per basket, linked to store and loyalty customer.',
    schema: [
      { name: 'transaction_id', type: 'Text', key: 'PK' },
      { name: 'location_id', type: 'Text', key: 'FK' },
      { name: 'transaction_ts', type: 'DateTime' },
      { name: 'customer_id', type: 'Text', key: 'FK' },
      { name: 'channel', type: 'Text' },
      { name: 'total_amount', type: 'Currency' },
    ],
    preview: [
      ['TXN-00001', 'ST04', '2026-09-28 17:42:11', 'CONT-501', 'STORE', '86.40'],
      ['TXN-00002', 'ST01', '2026-09-28 18:03:55', '', 'STORE', '24.10'],
      ['TXN-00003', 'ST14', '2026-09-29 09:15:40', 'CONT-503', 'STORE', '142.75'],
      ['TXN-00004', 'ST04', '2026-09-29 10:27:02', 'CONT-502', 'STORE', '58.20'],
    ],
    overrides: { transaction_id: 'TXN_ID', location_id: 'STORE_CODE', transaction_ts: 'TXN_TS', customer_id: 'LOYALTY_ID', channel: 'CHANNEL', total_amount: 'TOTAL_AMT' },
  },
  {
    id: 'fp_pos_transaction_line', label: 'POS Transaction Line', source: 'sf',
    x: 900, y: 540, r: 50,
    table: 'sf_sf_pos_transaction_line',
    entityType: 'Engagement',
    records: '96,420',
    description: 'Individual basket lines from the Snowflake POS feed, with item, promotion, quantities, and net amounts.',
    schema: [
      { name: 'line_id', type: 'Text', key: 'PK' },
      { name: 'transaction_id', type: 'Text', key: 'FK' },
      { name: 'item_id', type: 'Text', key: 'FK' },
      { name: 'promo_id', type: 'Text', key: 'FK' },
      { name: 'qty', type: 'Number' },
      { name: 'unit_price', type: 'Currency' },
      { name: 'discount_amt', type: 'Currency' },
      { name: 'net_amount', type: 'Currency' },
    ],
    preview: [
      ['TXN-00001-001', 'TXN-00001', '100123', 'PROMO10', '2', '3.99', '0.80', '7.18'],
      ['TXN-00001-002', 'TXN-00001', '100135', '', '1', '5.49', '0.00', '5.49'],
      ['TXN-00002-001', 'TXN-00002', '100141', '', '3', '4.25', '0.00', '12.75'],
      ['TXN-00003-001', 'TXN-00003', '100124', 'PROMO10', '4', '6.99', '4.20', '23.76'],
    ],
    overrides: { line_id: 'LINE_NO', transaction_id: 'TXN_ID', item_id: 'UPC', promo_id: 'PROMO_CODE', qty: 'QTY', unit_price: 'UNIT_PRICE', discount_amt: 'DISCOUNT_AMT', net_amount: 'EXT_AMT' },
  },
  {
    id: 'fp_promotion', label: 'Promotion', source: 'sf',
    x: 1120, y: 320, r: 48,
    table: 'sf_sf_pos_promotion',
    entityType: 'Engagement',
    records: '8',
    description: 'Price promotions and vendor-funded offers synced from the POS promotion feed.',
    schema: [
      { name: 'promo_id', type: 'Text', key: 'PK' },
      { name: 'promo_name', type: 'Text' },
      { name: 'promo_type', type: 'Text' },
      { name: 'discount_pct', type: 'Number' },
      { name: 'start_date', type: 'Date' },
      { name: 'end_date', type: 'Date' },
      { name: 'supplier_id', type: 'Text', key: 'FK' },
    ],
    preview: [
      ['PROMO10', 'Citrus Fest', 'Vendor', '15', '2026-09-01', '2026-09-30', '500102'],
      ['PROMO20', 'Dairy Week', 'Vendor', '10', '2026-09-07', '2026-09-13', '500103'],
      ['PROMO30', 'Back to School', 'Retail', '5', '2026-08-15', '2026-09-15', '500100'],
      ['PROMO40', 'Organic Harvest', 'Vendor', '20', '2026-10-01', '2026-10-31', '500101'],
    ],
    overrides: { promo_id: 'PROMO_CODE', promo_name: 'PROMO_NAME', promo_type: 'PROMO_TYPE', discount_pct: 'DISCOUNT_PCT', start_date: 'START_DATE', end_date: 'END_DATE', supplier_id: 'VENDOR_ID' },
  },
  {
    id: 'fp_campaign', label: 'Campaign', source: 'hs',
    x: 1330, y: 190, r: 46,
    table: 'hs_hs_campaigns',
    tables: ['hs_hs_campaigns', 'hs_hs_marketing_emails'],
    entityType: 'Engagement',
    records: '8',
    description: 'HubSpot marketing campaigns that promote offers, with the channel stitched from marketing emails.',
    schema: [
      { name: 'campaign_id', type: 'Text', key: 'PK' },
      { name: 'campaign_name', type: 'Text' },
      { name: 'channel', type: 'Text' },
      { name: 'promo_id', type: 'Text', key: 'FK' },
      { name: 'start_date', type: 'Date' },
      { name: 'end_date', type: 'Date' },
      { name: 'budget', type: 'Currency' },
    ],
    preview: [
      ['CAMP-HS-01', 'Fall Fresh Picks', 'Email', 'PROMO10', '2026-09-05', '2026-10-05', '12000'],
      ['CAMP-HS-02', 'Dairy Week Blast', 'Email', 'PROMO20', '2026-09-06', '2026-09-13', '6500'],
      ['CAMP-HS-03', 'Club Member Perks', 'Social', '', '2026-09-01', '2026-12-31', '20000'],
      ['CAMP-HS-04', 'Organic Harvest Launch', 'Email', 'PROMO40', '2026-10-01', '2026-10-31', '9800'],
    ],
    overrides: { campaign_id: 'campaignId', campaign_name: 'name', channel: 'channel', promo_id: 'promo_code', start_date: 'startDate', end_date: 'endDate', budget: 'budget' },
    multiSource: {
      channel: [{ table: 'hs_hs_marketing_emails', column: 'channel' }],
    },
  },
  {
    id: 'fp_online_order', label: 'Online Order', source: 'az',
    x: 900, y: 810, r: 50,
    table: 'az_az_oms_orders',
    tables: ['az_az_oms_orders', 'az_az_oms_fulfillment_events'],
    entityType: 'Engagement',
    records: '12,640',
    description: 'App and web orders from the Azure OMS, fulfilled from a store for pickup or delivery.',
    schema: [
      { name: 'online_order_id', type: 'Text', key: 'PK' },
      { name: 'customer_id', type: 'Text', key: 'FK' },
      { name: 'fulfill_location_id', type: 'Text', key: 'FK' },
      { name: 'order_ts', type: 'DateTime' },
      { name: 'fulfillment_type', type: 'Text' },
      { name: 'order_value', type: 'Currency' },
      { name: 'delivery_cost', type: 'Currency' },
      { name: 'status', type: 'Text' },
    ],
    preview: [
      ['OO-70001', 'CONT-502', 'ST01', '2026-10-01 09:12:00', 'Pickup', '112.30', '0.00', 'Delivered'],
      ['OO-70002', 'CONT-501', 'ST04', '2026-10-01 11:40:00', 'Delivery', '64.90', '4.99', 'Delivered'],
      ['OO-70003', 'CONT-504', 'ST14', '2026-10-02 08:05:00', 'Pickup', '38.25', '0.00', 'Ready'],
      ['OO-70004', 'CONT-503', 'ST01', '2026-10-02 12:55:00', 'Delivery', '150.00', '4.99', 'Placed'],
    ],
    overrides: { online_order_id: 'order_id', customer_id: 'app_user_id', fulfill_location_id: 'store_code', order_ts: 'order_ts', fulfillment_type: 'fulfillment_type', order_value: 'order_total', delivery_cost: 'delivery_fee', status: 'status' },
  },
  {
    id: 'fp_support_ticket', label: 'Support Ticket', source: 'helpdesk',
    x: 620, y: 800, r: 50,
    table: 'helpdesk_tickets',
    tables: ['helpdesk_tickets', 'helpdesk_desk_customer_happiness'],
    entityType: 'Engagement',
    records: '3,205',
    description: 'Customer complaints and quality issues from Zoho Desk, enriched with CSAT happiness ratings.',
    schema: [
      { name: 'ticket_id', type: 'Text', key: 'PK' },
      { name: 'subject', type: 'Text' },
      { name: 'customer_id', type: 'Text', key: 'FK' },
      { name: 'category', type: 'Text' },
      { name: 'priority', type: 'Text' },
      { name: 'status', type: 'Text' },
      { name: 'channel', type: 'Text' },
      { name: 'created_ts', type: 'DateTime' },
      { name: 'happiness_rating', type: 'Number' },
    ],
    preview: [
      ['TCK-9001', 'Spoiled milk in delivery', 'CONT-503', 'Quality', 'High', 'Resolved', 'App', '2026-09-12 08:31:00', '4'],
      ['TCK-9002', 'Missing club discount', 'CONT-501', 'Pricing', 'Medium', 'Closed', 'Email', '2026-09-15 14:02:00', '5'],
      ['TCK-9003', 'Wrong item substituted', 'CONT-502', 'Order', 'High', 'Open', 'App', '2026-10-01 19:44:00', ''],
      ['TCK-9004', 'Store restroom cleanliness', 'CONT-504', 'Store', 'Low', 'Open', 'Phone', '2026-10-03 10:20:00', ''],
    ],
    overrides: { ticket_id: 'ID', subject: 'Subject', customer_id: 'Contact Id', category: 'Category', priority: 'Priority', status: 'Status', channel: 'Channel', created_ts: 'Created Time', happiness_rating: 'Happiness Rating' },
    multiSource: {
      happiness_rating: [
        { table: 'helpdesk_tickets', column: 'Happiness Rating' },
        { table: 'helpdesk_desk_customer_happiness', column: 'rating' },
      ],
    },
  },
  {
    id: 'fp_purchase_order', label: 'Purchase Order', source: 'sapmm',
    x: 350, y: 110, r: 52,
    table: 'sap_sap_ekko',
    entityType: 'Engagement',
    records: '640',
    description: 'Replenishment purchase orders raised in SAP MM against suppliers, destined for a DC or store.',
    schema: [
      { name: 'po_id', type: 'Text', key: 'PK' },
      { name: 'supplier_id', type: 'Text', key: 'FK' },
      { name: 'dest_location_id', type: 'Text', key: 'FK' },
      { name: 'order_date', type: 'Date' },
      { name: 'order_type', type: 'Text' },
    ],
    preview: [
      ['4500000101', '500100', 'DC01', '2026-09-20', 'NB'],
      ['4500000102', '500102', 'DC02', '2026-09-21', 'NB'],
      ['4500000103', '500103', 'DC01', '2026-09-24', 'UB'],
      ['4500000104', '500101', 'DC02', '2026-09-28', 'NB'],
    ],
    overrides: { po_id: 'EBELN', supplier_id: 'LIFNR', dest_location_id: 'RESWK', order_date: 'BEDAT', order_type: 'BSART' },
  },
  {
    id: 'fp_purchase_order_line', label: 'PO Line', source: 'sapmm',
    x: 590, y: 80, r: 48,
    table: 'sap_sap_ekpo',
    entityType: 'Engagement',
    records: '2,418',
    description: 'Items, quantities, and negotiated costs on each purchase order (EKPO).',
    schema: [
      { name: 'po_line_id', type: 'Text', key: 'PK' },
      { name: 'po_id', type: 'Text', key: 'FK' },
      { name: 'item_id', type: 'Text', key: 'FK' },
      { name: 'ordered_qty', type: 'Number' },
      { name: 'unit_cost', type: 'Currency' },
      { name: 'delivery_date', type: 'Date' },
    ],
    preview: [
      ['4500000101-00010', '4500000101', '100123', '120', '2.10', '2026-09-27'],
      ['4500000101-00020', '4500000101', '100124', '80', '4.60', '2026-09-27'],
      ['4500000102-00010', '4500000102', '100135', '200', '3.15', '2026-09-29'],
      ['4500000103-00010', '4500000103', '100141', '150', '1.85', '2026-10-01'],
    ],
    overrides: { po_line_id: 'EBELP', po_id: 'EBELN', item_id: 'MATNR', ordered_qty: 'MENGE', unit_cost: 'NETPR', delivery_date: 'EKET_EINDT' },
  },
  {
    id: 'fp_lot', label: 'Lot', source: 'sapmm',
    x: 350, y: 300, r: 48,
    table: 'sap_sap_mch1',
    entityType: 'Profile',
    records: '1,140',
    description: 'Batch / lot traceability for fresh items (MCH1) — supplier lot, pack date, and expiry.',
    schema: [
      { name: 'lot_id', type: 'Text', key: 'PK' },
      { name: 'item_id', type: 'Text', key: 'FK' },
      { name: 'supplier_id', type: 'Text', key: 'FK' },
      { name: 'lot_number', type: 'Text' },
      { name: 'pack_date', type: 'Date' },
      { name: 'expiry_date', type: 'Date' },
      { name: 'country_of_origin', type: 'Text' },
    ],
    preview: [
      ['LOT-0001', '100123', '500100', 'FF-0922-A', '2026-09-22', '2026-10-02', 'MX'],
      ['LOT-0002', '100124', '500101', 'VP-0923-C', '2026-09-23', '2026-10-05', 'US'],
      ['LOT-0003', '100135', '500103', 'PD-0924-1', '2026-09-24', '2026-10-10', 'US'],
      ['LOT-0004', '100123', '500100', 'FF-0926-B', '2026-09-26', '2026-10-06', 'EC'],
    ],
    overrides: { lot_id: 'CHARG', item_id: 'MATNR', supplier_id: 'LIFNR', lot_number: 'LICHA', pack_date: 'HSDAT', expiry_date: 'VFDAT', country_of_origin: 'HERKL' },
  },
  {
    id: 'fp_inventory_daily', label: 'Inventory Snapshot', source: 'sapmm',
    x: 120, y: 420, r: 48,
    table: 'sap_sap_mchb',
    entityType: 'Engagement',
    records: '18,200',
    description: 'Daily batch-level stock per location (MCHB) — on-hand, reserved, and on-order quantities.',
    schema: [
      { name: 'snapshot_id', type: 'Text', key: 'PK' },
      { name: 'location_id', type: 'Text', key: 'FK' },
      { name: 'item_id', type: 'Text', key: 'FK' },
      { name: 'lot_id', type: 'Text', key: 'FK' },
      { name: 'on_hand_qty', type: 'Number' },
      { name: 'reserved_qty', type: 'Number' },
      { name: 'on_order_qty', type: 'Number' },
    ],
    preview: [
      ['SNP-00001', 'ST01', '100123', 'LOT-0001', '84', '6', '120'],
      ['SNP-00002', 'ST01', '100135', 'LOT-0003', '42', '3', '0'],
      ['SNP-00003', 'DC01', '100124', 'LOT-0002', '960', '120', '400'],
      ['SNP-00004', 'ST04', '100141', 'LOT-0004', '28', '2', '60'],
    ],
    /* snapshot_id is a derived grain key (location × item × lot × day) —
       no single source column; left to the default mapping fallback. */
    overrides: { location_id: 'WERKS', item_id: 'MATNR', lot_id: 'CHARG', on_hand_qty: 'CLABS', reserved_qty: 'CINSM', on_order_qty: 'CSPEM' },
  },
  {
    id: 'fp_supplier_invoice_line', label: 'Supplier Invoice Line', source: 'sapfi',
    x: 850, y: 80, r: 48,
    table: 'sap_sap_rseg',
    tables: ['sap_sap_rseg', 'sap_sap_rbkp'],
    entityType: 'Engagement',
    records: '2,204',
    description: 'Supplier invoice lines (RSEG) with header data stitched from RBKP — matched back to PO lines for three-way match.',
    schema: [
      { name: 'invoice_line_id', type: 'Text', key: 'PK' },
      { name: 'invoice_number', type: 'Text' },
      { name: 'supplier_id', type: 'Text', key: 'FK' },
      { name: 'po_line_id', type: 'Text', key: 'FK' },
      { name: 'item_id', type: 'Text', key: 'FK' },
      { name: 'billed_qty', type: 'Number' },
      { name: 'billed_amount', type: 'Currency' },
      { name: 'invoice_date', type: 'Date' },
    ],
    preview: [
      ['5100000101-00001', '5100000101', '500100', '4500000101-00010', '100123', '120', '252.00', '2026-09-29'],
      ['5100000101-00002', '5100000101', '500100', '4500000101-00020', '100124', '80', '368.00', '2026-09-29'],
      ['5100000102-00001', '5100000102', '500102', '4500000102-00010', '100135', '200', '630.00', '2026-10-01'],
      ['5100000103-00001', '5100000103', '500103', '4500000103-00010', '100141', '150', '277.50', '2026-10-03'],
    ],
    overrides: { invoice_line_id: 'BUZEI', invoice_number: 'BELNR', supplier_id: 'LIFNR', po_line_id: 'EBELP', item_id: 'MATNR', billed_qty: 'MENGE', billed_amount: 'WRBTR', invoice_date: 'BLDAT' },
    multiSource: {
      supplier_id: [{ table: 'sap_sap_rbkp', column: 'LIFNR' }],
      invoice_date: [{ table: 'sap_sap_rbkp', column: 'BLDAT' }],
    },
  },
];

/* ── Edges (curated from the conformed joins) ─────────────── */
const EDGES = [
  { from: 'fp_supplier', to: 'fp_purchase_order', predicate: 'hasPurchaseOrder', cardinality: '1:N', join: { fromField: 'supplier_id', toField: 'supplier_id' } },
  { from: 'fp_location', to: 'fp_purchase_order', predicate: 'receivesPurchaseOrder', cardinality: '1:N', join: { fromField: 'location_id', toField: 'dest_location_id' } },
  { from: 'fp_purchase_order', to: 'fp_purchase_order_line', predicate: 'hasLine', cardinality: '1:N', join: { fromField: 'po_id', toField: 'po_id' } },
  { from: 'fp_item', to: 'fp_purchase_order_line', predicate: 'orderedAs', cardinality: '1:N', join: { fromField: 'item_id', toField: 'item_id' } },
  { from: 'fp_item', to: 'fp_lot', predicate: 'trackedAsLot', cardinality: '1:N', join: { fromField: 'item_id', toField: 'item_id' } },
  { from: 'fp_supplier', to: 'fp_lot', predicate: 'suppliesLot', cardinality: '1:N', join: { fromField: 'supplier_id', toField: 'supplier_id' } },
  { from: 'fp_location', to: 'fp_inventory_daily', predicate: 'holdsInventory', cardinality: '1:N', join: { fromField: 'location_id', toField: 'location_id' } },
  { from: 'fp_item', to: 'fp_inventory_daily', predicate: 'stockedAs', cardinality: '1:N', join: { fromField: 'item_id', toField: 'item_id' } },
  { from: 'fp_lot', to: 'fp_inventory_daily', predicate: 'countedIn', cardinality: '1:N', join: { fromField: 'lot_id', toField: 'lot_id' } },
  { from: 'fp_customer', to: 'fp_club_membership', predicate: 'hasMembership', cardinality: '1:N', join: { fromField: 'customer_id', toField: 'customer_id' } },
  { from: 'fp_location', to: 'fp_pos_transaction', predicate: 'ringsUp', cardinality: '1:N', join: { fromField: 'location_id', toField: 'location_id' } },
  { from: 'fp_customer', to: 'fp_pos_transaction', predicate: 'makesPurchase', cardinality: '1:N', join: { fromField: 'customer_id', toField: 'customer_id' } },
  { from: 'fp_pos_transaction', to: 'fp_pos_transaction_line', predicate: 'hasLine', cardinality: '1:N', join: { fromField: 'transaction_id', toField: 'transaction_id' } },
  { from: 'fp_item', to: 'fp_pos_transaction_line', predicate: 'soldAs', cardinality: '1:N', join: { fromField: 'item_id', toField: 'item_id' } },
  { from: 'fp_promotion', to: 'fp_pos_transaction_line', predicate: 'appliedTo', cardinality: '1:N', join: { fromField: 'promo_id', toField: 'promo_id' } },
  { from: 'fp_supplier', to: 'fp_promotion', predicate: 'funds', cardinality: '1:N', join: { fromField: 'supplier_id', toField: 'supplier_id' } },
  { from: 'fp_promotion', to: 'fp_campaign', predicate: 'promotedBy', cardinality: '1:N', join: { fromField: 'promo_id', toField: 'promo_id' } },
  { from: 'fp_customer', to: 'fp_support_ticket', predicate: 'raisesTicket', cardinality: '1:N', join: { fromField: 'customer_id', toField: 'customer_id' } },
  { from: 'fp_customer', to: 'fp_online_order', predicate: 'placesOrder', cardinality: '1:N', join: { fromField: 'customer_id', toField: 'customer_id' } },
  { from: 'fp_location', to: 'fp_online_order', predicate: 'fulfills', cardinality: '1:N', join: { fromField: 'location_id', toField: 'fulfill_location_id' } },
  { from: 'fp_supplier', to: 'fp_supplier_invoice_line', predicate: 'billsVia', cardinality: '1:N', join: { fromField: 'supplier_id', toField: 'supplier_id' } },
  { from: 'fp_purchase_order_line', to: 'fp_supplier_invoice_line', predicate: 'invoicedAs', cardinality: '1:N', join: { fromField: 'po_line_id', toField: 'po_line_id' } },
  { from: 'fp_item', to: 'fp_supplier_invoice_line', predicate: 'billedAs', cardinality: '1:N', join: { fromField: 'item_id', toField: 'item_id' } },
];

/* ── Assertions ───────────────────────────────────────────── */
const fail = (msg) => { console.error(`✗ ${msg}`); process.exit(1); };

const ids = new Set(NODES.map((n) => n.id));
if (ids.size !== NODES.length) fail('duplicate node ids');
for (const n of NODES) {
  if (!n.id.startsWith('fp_')) fail(`${n.id}: fp nodes must use the fp_ prefix`);
  if (!tableById[n.table]) fail(`${n.id}: unknown primary table ${n.table}`);
  for (const t of n.tables ?? []) {
    if (!tableById[t]) fail(`${n.id}: unknown stitched table ${t}`);
  }
  const tables = n.tables ?? [n.table];
  for (const [field, col] of Object.entries(n.overrides ?? {})) {
    if (!n.schema.some((f) => f.name === field)) fail(`${n.id}: override for unknown field ${field}`);
    if (!tables.some((t) => hasColumn(t, col))) fail(`${n.id}: override column ${col} not on ${tables.join('/')}`);
  }
  for (const [field, list] of Object.entries(n.multiSource ?? {})) {
    if (!n.schema.some((f) => f.name === field)) fail(`${n.id}: multiSource for unknown field ${field}`);
    for (const m of list) {
      if (!hasColumn(m.table, m.column)) fail(`${n.id}: multiSource ${m.table}.${m.column} missing`);
    }
  }
  const pks = n.schema.filter((f) => f.key === 'PK');
  if (pks.length !== 1) fail(`${n.id}: expected exactly one PK field`);
}
for (const e of EDGES) {
  const from = NODES.find((n) => n.id === e.from);
  const to = NODES.find((n) => n.id === e.to);
  if (!from || !to) fail(`edge ${e.from}→${e.to}: unknown endpoint`);
  if (!from.schema.some((f) => f.name === e.join.fromField)) fail(`edge ${e.from}→${e.to}: ${e.join.fromField} not on ${e.from}`);
  if (!to.schema.some((f) => f.name === e.join.toField)) fail(`edge ${e.from}→${e.to}: ${e.join.toField} not on ${e.to}`);
}
/* Every FK field must be joined by exactly one edge. */
for (const n of NODES) {
  for (const f of n.schema.filter((f) => f.key === 'FK')) {
    const hits = EDGES.filter((e) => e.to === n.id && e.join.toField === f.name);
    if (hits.length !== 1) fail(`${n.id}.${f.name}: expected 1 joining edge, found ${hits.length}`);
  }
}

/* ── Merge (idempotent) ───────────────────────────────────── */
const strip = (obj) => Object.fromEntries(Object.entries(obj).filter(([k]) => !k.startsWith('fp_')));
ontology.nodes = ontology.nodes.filter((n) => !n.id.startsWith('fp_'));
ontology.edges = ontology.edges.filter((e) => !e.from.startsWith('fp_') && !e.to.startsWith('fp_'));
ontology.fieldMappingOverrides = strip(ontology.fieldMappingOverrides ?? {});
ontology.fieldMultiSource = strip(ontology.fieldMultiSource ?? {});

for (const n of NODES) {
  const { overrides, multiSource, ...node } = n;
  ontology.nodes.push(node);
  if (overrides) ontology.fieldMappingOverrides[n.id] = overrides;
  if (multiSource) ontology.fieldMultiSource[n.id] = multiSource;
}
ontology.edges.push(...EDGES);

writeFileSync(MODELS_PATH, JSON.stringify(ontology, null, 2) + '\n');
console.log(`✔ ${NODES.length} FinePick nodes + ${EDGES.length} edges → data/ontology-models.json (total ${ontology.nodes.length} nodes, ${ontology.edges.length} edges)`);
