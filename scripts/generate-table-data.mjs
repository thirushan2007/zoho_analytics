#!/usr/bin/env node
/* ============================================================
   generate-table-data.mjs — Mock row data for the table viewer

   Reads data/source-tables.json (raw tables) and
   data/ontology-models.json (modules + mapping config) and
   writes:
     data/rows/<tableId>.csv        — 20-30 rows per source
                                      table, FK-wired
     data/rows/modules/<nodeId>.csv — module rows derived via
                                      fieldMappingOverrides /
                                      fieldMultiSource, FKs
                                      resolved to module PKs

   Deterministic (seeded PRNG) — re-run any time:
     npm run generate:data
   ============================================================ */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const sourceTables = JSON.parse(readFileSync(join(ROOT, 'data/source-tables.json'), 'utf8'));
const ontology = JSON.parse(readFileSync(join(ROOT, 'data/ontology-models.json'), 'utf8'));

const ROWS_DIR = join(ROOT, 'data/rows');
const MODULES_DIR = join(ROWS_DIR, 'modules');
mkdirSync(MODULES_DIR, { recursive: true });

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
const rand = mulberry32(20261005);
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

/* ── Value pools ──────────────────────────────────────────── */
const FIRST_NAMES = ['James', 'Mary', 'Robert', 'Patricia', 'John', 'Jennifer', 'Michael', 'Linda', 'David', 'Elizabeth', 'William', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica', 'Thomas', 'Sarah', 'Charles', 'Karen', 'Christopher', 'Lisa', 'Daniel', 'Nancy', 'Matthew', 'Betty', 'Anthony', 'Margaret', 'Mark', 'Sandra', 'Donald', 'Ashley', 'Steven', 'Kimberly', 'Paul', 'Emily', 'Andrew', 'Michelle', 'Kevin', 'Donna', 'Priya', 'Rahul', 'Ananya', 'Vikram', 'Mei', 'Hiro', 'Fatima', 'Omar'];
const LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Nair', 'Sharma', 'Patel', 'Kumar', 'Chen', 'Wong', 'Tanaka', 'Hassan'];
const JOB_TITLES = ['CEO', 'VP Sales', 'Sales Director', 'Account Manager', 'Procurement Manager', 'IT Director', 'CTO', 'Operations Manager', 'Marketing Lead', 'CFO', 'Head of Support', 'Product Manager', 'Engineer', 'Analyst', 'Consultant'];
const STREETS = ['123 Main St', '456 Oak Ave', '789 Pine Rd', '22 Baker Street', '1600 Amphitheatre Pkwy', '350 Fifth Ave', '88 Market St', '42 Wallaby Way', '700 King St W', '15 MG Road', '9 Anna Salai', '200 Park Ave', '7 Sunset Blvd', '31 River Rd'];
const COMPANIES = [
  { name: 'Acme Corp', industry: 'Technology', country: 'USA', city: 'San Francisco', state: 'CA', domain: 'acme.com' },
  { name: 'Globex Inc', industry: 'Manufacturing', country: 'UK', city: 'London', state: '', domain: 'globex.co.uk' },
  { name: 'Initech LLC', industry: 'Finance', country: 'USA', city: 'New York', state: 'NY', domain: 'initech.com' },
  { name: 'Umbrella Co', industry: 'Healthcare', country: 'Germany', city: 'Berlin', state: '', domain: 'umbrella.de' },
  { name: 'Stark Industries', industry: 'Technology', country: 'USA', city: 'Malibu', state: 'CA', domain: 'stark.com' },
  { name: 'Wayne Enterprises', industry: 'Manufacturing', country: 'USA', city: 'Gotham', state: 'NJ', domain: 'wayne.com' },
  { name: 'Oscorp', industry: 'Biotech', country: 'USA', city: 'New York', state: 'NY', domain: 'oscorp.com' },
  { name: 'LexCorp', industry: 'Energy', country: 'USA', city: 'Metropolis', state: 'NY', domain: 'lexcorp.com' },
  { name: 'Hooli', industry: 'Technology', country: 'USA', city: 'Palo Alto', state: 'CA', domain: 'hooli.com' },
  { name: 'Pied Piper', industry: 'Technology', country: 'USA', city: 'Palo Alto', state: 'CA', domain: 'piedpiper.com' },
  { name: 'Vandelay Industries', industry: 'Manufacturing', country: 'USA', city: 'Chicago', state: 'IL', domain: 'vandelay.com' },
  { name: 'Dunder Mifflin', industry: 'Retail', country: 'USA', city: 'Scranton', state: 'PA', domain: 'dundermifflin.com' },
  { name: 'Bluth Company', industry: 'Real Estate', country: 'USA', city: 'Newport Beach', state: 'CA', domain: 'bluth.com' },
  { name: 'Cyberdyne Systems', industry: 'Technology', country: 'USA', city: 'Sunnyvale', state: 'CA', domain: 'cyberdyne.com' },
  { name: 'Tyrell Corp', industry: 'Biotech', country: 'USA', city: 'Los Angeles', state: 'CA', domain: 'tyrell.com' },
  { name: 'Weyland Corp', industry: 'Energy', country: 'UK', city: 'London', state: '', domain: 'weyland.co.uk' },
  { name: 'Aperture Labs', industry: 'Research', country: 'USA', city: 'Cleveland', state: 'OH', domain: 'aperture.com' },
  { name: 'Black Mesa', industry: 'Research', country: 'USA', city: 'Albuquerque', state: 'NM', domain: 'blackmesa.com' },
  { name: 'Nakatomi Trading', industry: 'Finance', country: 'Japan', city: 'Tokyo', state: '', domain: 'nakatomi.jp' },
  { name: 'Gringotts Bank', industry: 'Finance', country: 'UK', city: 'London', state: '', domain: 'gringotts.co.uk' },
  { name: 'Oceanic Airlines', industry: 'Logistics', country: 'Australia', city: 'Sydney', state: 'NSW', domain: 'oceanic.au' },
  { name: 'Soylent Corp', industry: 'Food', country: 'USA', city: 'New York', state: 'NY', domain: 'soylent.com' },
  { name: 'Massive Dynamic', industry: 'Technology', country: 'USA', city: 'New York', state: 'NY', domain: 'massivedynamic.com' },
  { name: 'Gekko & Co', industry: 'Finance', country: 'USA', city: 'New York', state: 'NY', domain: 'gekkoco.com' },
  { name: 'Prestige Worldwide', industry: 'Media', country: 'USA', city: 'Los Angeles', state: 'CA', domain: 'prestigeww.com' },
  { name: 'Sterling Cooper', industry: 'Media', country: 'USA', city: 'New York', state: 'NY', domain: 'sterlingcooper.com' },
  { name: "Paddy's Pub", industry: 'Hospitality', country: 'USA', city: 'Philadelphia', state: 'PA', domain: 'paddyspub.com' },
  { name: 'Los Pollos', industry: 'Food', country: 'USA', city: 'Albuquerque', state: 'NM', domain: 'lospollos.com' },
  { name: 'Madrigal Electromotive', industry: 'Logistics', country: 'Germany', city: 'Hanover', state: '', domain: 'madrigal.de' },
  { name: 'Gray Matter', industry: 'Technology', country: 'USA', city: 'Albuquerque', state: 'NM', domain: 'graymatter.com' },
  { name: 'Zylker Labs', industry: 'Technology', country: 'India', city: 'Chennai', state: 'TN', domain: 'zylkerlabs.in' },
  { name: 'Trident Software', industry: 'Technology', country: 'India', city: 'Bengaluru', state: 'KA', domain: 'trident.in' },
  { name: 'Falcon Logistics', industry: 'Logistics', country: 'USA', city: 'Memphis', state: 'TN', domain: 'falconlogistics.com' },
  { name: 'Blue Ocean Retail', industry: 'Retail', country: 'UK', city: 'Manchester', state: '', domain: 'blueocean.co.uk' },
  { name: 'Summit Healthcare', industry: 'Healthcare', country: 'USA', city: 'Boston', state: 'MA', domain: 'summithealth.com' },
  { name: 'Northwind Traders', industry: 'Retail', country: 'USA', city: 'Seattle', state: 'WA', domain: 'northwind.com' },
  { name: 'Contoso Ltd', industry: 'Technology', country: 'UK', city: 'London', state: '', domain: 'contoso.co.uk' },
  { name: 'Fabrikam Inc', industry: 'Manufacturing', country: 'Germany', city: 'Munich', state: '', domain: 'fabrikam.de' },
  { name: 'Adventure Works', industry: 'Retail', country: 'Australia', city: 'Melbourne', state: 'VIC', domain: 'adventureworks.au' },
  { name: 'Tailspin Toys', industry: 'Retail', country: 'USA', city: 'Denver', state: 'CO', domain: 'tailspintoys.com' },
];
const VENDOR_NAMES = ['Shui Tom', 'King Hardware', 'Norton Seals', 'ChemTech Labs', 'Pacific Freight', 'Alpine Supplies', 'Beacon Electric', 'Delta Parts', 'Echo Materials', 'Frontier Soft', 'Granite Works', 'Harbor Logistics', 'Ion Components', 'Jade Packaging', 'Kestrel Media'];
const GL_ACCOUNTS = ['Sales-Software', 'Rental-Income', 'Cost of Goods', 'Shipping Expense', 'Sales-Hardware', 'Sales-Services'];
const LEAD_SOURCES = ['Web', 'Referral', 'Event', 'Cold Call', 'Advertisement', 'Partner', 'Trade Show'];
const LEAD_STATUSES = ['New', 'Contacted', 'Qualified', 'Unqualified', 'Attempted to Contact'];
const RATINGS = ['Hot', 'Warm', 'Cold'];
const DEAL_STAGES = ['Qualification', 'Needs Analysis', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];
const CAMPAIGN_NAMES = ['Q3 Product Launch', 'Webinar Series', 'Trade Show Booth', 'Retargeting Ads', 'Customer Newsletter', 'Partner Summit', 'Holiday Promo', 'Referral Program', 'Content Syndication', 'LinkedIn Ads', 'User Conference', 'Email Nurture Track', 'Regional Roadshow', 'Beta Program Invite', 'Win-back Campaign'];
const CAMPAIGN_TYPES = ['Email', 'Webinar', 'Event', 'Paid Ads', 'Referral', 'Social'];
const PRODUCTS = [
  { name: 'Analytics Pro', code: 'ZA-PRO', category: 'Analytics', price: 995 },
  { name: 'CRM Plus', code: 'ZCRM-PLUS', category: 'CRM', price: 1200 },
  { name: 'Desk Enterprise', code: 'ZD-ENT', category: 'Support', price: 1500 },
  { name: 'Projects Team', code: 'ZP-TEAM', category: 'PM', price: 800 },
  { name: 'Books Standard', code: 'ZB-STD', category: 'Finance', price: 600 },
  { name: 'People HR', code: 'ZPEO-HR', category: 'HR', price: 500 },
  { name: 'Campaigns Email', code: 'ZC-EM', category: 'Marketing', price: 450 },
  { name: 'Sites Builder', code: 'ZS-BLD', category: 'Web', price: 300 },
  { name: 'Inventory Plus', code: 'ZI-INV', category: 'Logistics', price: 1100 },
  { name: 'Sign Digital', code: 'ZSG-DIG', category: 'Productivity', price: 350 },
  { name: 'Vault Security', code: 'ZV-SEC', category: 'Security', price: 750 },
  { name: 'Meeting Connect', code: 'ZM-CON', category: 'Collaboration', price: 250 },
  { name: 'Enterprise Support Plan', code: 'SUP-ENT', category: 'Support', price: 5000 },
  { name: 'Premium SLA', code: 'SLA-PRM', category: 'Support', price: 3200 },
  { name: 'Onboarding Package', code: 'ONB-PKG', category: 'Services', price: 2400 },
  { name: 'Data Migration Service', code: 'DMG-SVC', category: 'Services', price: 4800 },
  { name: 'Training Seat', code: 'TRN-SEAT', category: 'Services', price: 199 },
  { name: 'API Add-on', code: 'API-ADD', category: 'Developer', price: 149 },
  { name: 'Storage Pack 1TB', code: 'STO-1TB', category: 'Infrastructure', price: 99 },
  { name: 'Backup Service', code: 'BKP-SVC', category: 'Infrastructure', price: 129 },
];
const DEPARTMENTS = ['Technical Support', 'Billing', 'Escalations', 'Customer Success', 'Sales', 'Developers', 'Integrations', 'QA', 'Onboarding', 'Renewals', 'Security', 'Training'];
const TICKET_SUBJECTS = ['Login failure after SSO', 'Invoice mismatch', 'API rate limits', 'Data sync delay', 'Export fails for large CSV', 'Chart tooltip truncated', 'Slow dashboard load', 'Password reset loop', 'Webhook not firing', 'Mobile app crash', 'Email parsing issue', 'Permission error on shared view', 'Scheduled import failed', 'Custom domain SSL', 'Two-factor setup', 'Billing address update', 'Report timeout', 'User provisioning', 'Sandbox refresh', 'Feature request: bulk edit'];
const TASK_SUBJECTS = ['Follow up on proposal', 'Send contract', 'Quarterly review', 'Prepare demo environment', 'Update pricing sheet', 'Schedule onboarding call', 'Review renewal terms', 'Draft SOW', 'Collect requirements', 'Confirm meeting agenda', 'Send welcome kit', 'Verify billing details', 'Prepare QBR deck', 'Update CRM records', 'Chase pending signature', 'Arrange product training', 'Review usage report', 'Sync with support team', 'Prepare migration plan', 'Close out documentation'];
const MEETING_TITLES = ['Product demo', 'Discovery call', 'Quarterly business review', 'Product walkthrough', 'Contract negotiation', 'Kickoff meeting', 'Training session', 'Renewal discussion', 'Technical deep dive', 'Stakeholder sync', 'Roadmap review', 'Support handover', 'Executive briefing', 'Reporting workshop'];
const CALL_SUBJECTS = ['Intro call', 'Follow-up call', 'Support callback', 'Renewal check-in', 'Discovery call', 'Escalation call', 'Billing query', 'Implementation sync', 'Feedback call', 'Cold call', 'Partner alignment', 'Success review'];
const DEAL_SUFFIX = ['Expansion', 'Renewal', 'Platform Deal', 'Pilot', 'Upgrade', 'Rollout', 'New Business', 'Add-on Sale'];
const PROJECT_SUFFIX = ['Onboarding', 'Migration', 'Rollout', 'Training', 'Integration', 'Upgrade', 'Implementation', 'Pilot'];
const PM_TASK_NAMES = ['Configure SSO', 'Migrate legacy data', 'UAT sign-off', 'Train support team', 'Set up environments', 'Draft API mappings', 'Data validation', 'Performance testing', 'Security review', 'Cutover planning', 'Hypercare support', 'Document runbooks', 'Build custom reports', 'Integrate webhooks', 'User acceptance testing', 'Smoke testing', 'Backup verification', 'Access provisioning', 'Load testing', 'Final handover'];
const BUG_TITLES = ['Export fails for large CSV', 'Chart tooltip truncated', 'SSO loop on Safari', 'Slow dashboard load', 'Timezone offset wrong', 'Filter resets on refresh', 'Import mapping lost', 'Notification spam', 'API 500 on bulk update', 'Mobile layout broken', 'Print styles missing', 'Search indexing stale', 'Duplicate records on sync', 'Memory leak in editor', 'Audit log gaps', 'Cache invalidation delay'];
const SOLUTION_TITLES = ['Reset your SSO password', 'Invoice FAQ', 'API rate limit guide', 'Data sync checklist', 'Troubleshoot import failures', 'Configure custom domain', 'Manage user roles', 'Export your data', 'Set up webhooks', 'Mobile app guide', 'Two-factor authentication', 'Billing and plans', 'Keyboard shortcuts', 'Known issues'];
const MILESTONE_NAMES = ['Discovery Complete', 'UAT Start', 'Go-Live', 'Handover', 'Phase 1 Sign-off', 'Data Migration Done', 'Training Complete', 'Hypercare End'];
const NOTE_TITLES = ['Call summary', 'Follow-up required', 'Escalation noted', 'Customer feedback', 'Internal handoff', 'Pricing discussion', 'Next steps', 'Contract notes'];
const LOREM = ['Discussed renewal terms and expansion scope.', 'Customer asked for a detailed quote.', 'Shared the latest product roadmap.', 'Action items captured and owners assigned.', 'Waiting on legal review of the contract.', 'Walked through the integration checklist.', 'Confirmed go-live readiness criteria.', 'Reviewed open support tickets together.'];
const CRM_ROLES = ['Account Executive', 'Sales Manager', 'Sales Rep', 'Solutions Engineer', 'Customer Success Manager'];
const PM_ROLES = ['Project Manager', 'Developer', 'Consultant', 'QA Engineer', 'Designer'];
const TEAM_NAMES = ['Implementation', 'Customer Success', 'Integrations', 'Platform', 'Mobile', 'Data Services', 'Support Ops', 'Presales', 'QA Guild', 'DevOps', 'Training', 'Consulting'];
const PROJECT_GROUPS = ['Enterprise Rollouts', 'SMB Onboarding', 'Migrations', 'Internal Tools', 'Pilots', 'Strategic Accounts', 'Integrations', 'Upgrades', 'EMEA Delivery', 'APAC Delivery'];
const TAGS = ['priority', 'follow-up', 'enterprise', 'renewal', 'q4', ''];

/* ── People ───────────────────────────────────────────────── */
function makePerson() {
  return { first: pick(FIRST_NAMES), last: pick(LAST_NAMES) };
}
const personName = (p) => `${p.first} ${p.last}`;
const personEmail = (p, domain = 'zylker.com') =>
  `${p.first.toLowerCase()}.${p.last.toLowerCase().replace(/[^a-z]/g, '')}@${domain}`;
const phone = () => `+1 ${int(200, 989)} 555 ${String(int(0, 9999)).padStart(4, '0')}`;
const zip = () => String(int(10000, 99999));

/* ── Schema index + id sequences ──────────────────────────── */
const schemaById = {};
for (const source of sourceTables.sources) {
  for (const t of source.tables) schemaById[t.id] = { ...t, source: source.id, sourceLabel: source.fullLabel };
}

/* ── Lookup (FK) index — declared in source-tables.json ──────
   LOOKUPS[childTable][childColumn] = { table, column } is the
   single source of truth for source-level relationships; the
   factories below wire FK values through fkRow/fkValue instead
   of hardcoding parent table ids. */
const LOOKUPS = {};
for (const source of sourceTables.sources) {
  for (const t of source.tables) {
    for (const col of t.columns) {
      if (col.lookup) (LOOKUPS[t.id] ??= {})[col.name] = col.lookup;
    }
  }
}
const lookupOf = (childTable, childCol) => {
  const lk = LOOKUPS[childTable]?.[childCol];
  if (!lk) throw new Error(`No lookup defined in source-tables.json for ${childTable}."${childCol}"`);
  return lk;
};
const counters = { crm: 15000000, hd: 88000000, pm: 66000000, zuid: 77000000 };
const scopeOf = (tableId) => (tableId.startsWith('crm_') ? 'crm' : tableId.startsWith('helpdesk_') ? 'hd' : 'pm');
const nextId = (tableId) => String(++counters[scopeOf(tableId)]);
const nextZuid = () => String(++counters.zuid);
const seq = (prefix, start = 1) => { let n = start - 1; return () => `${prefix}${String(++n).padStart(5, '0')}`; };

/* ── Generic column filler (long tail of audit/address/etc.) ─ */
const BOOL_WEIGHTS = {
  'Email Opt Out': 0.1, 'Is Converted': 0.3, 'Product Active': 0.85, IsEnabled: 0.9,
  Locked: 0.05, Taxable: 0.8, 'All day': 0.2, 'Scheduled in CRM': 0.5,
  'Send Notification Email': 0.4, 'Is Escalated': 0.2, 'Is First Call Resolution': 0.35,
  'Is Timer': 0.25, 'Is Archived': 0.1, 'Is Completed': 0.4, 'Is Closed': 0.45,
  IsConfirmed: 0.85, Confirm: 0.85, 'Is Private': 0.2, 'Is Associated From Task': 0.8,
  Active: 0.85,
};
const CURRENCY_RANGES = {
  'Annual Revenue': [50000, 9000000], Amount: [5000, 250000], 'Sub Total': [1000, 200000],
  'Grand Total': [1000, 220000], 'Unit Price': [49, 5000], 'Budgeted Cost': [2000, 80000],
  'Actual Cost': [2000, 90000], 'Expected Revenue': [5000, 500000], Discount: [0, 5000],
  Tax: [0, 3000], Adjustment: [0, 500], 'Excise Duty': [0, 2000], 'Sales Commission': [100, 5000],
  'Rate Per Hour': [40, 180], 'Cost Per Hour': [40, 180], 'Cost per hour': [40, 180],
  'Agent Cost Per Hour': [30, 120], 'Total Cost': [50, 2000], 'Additional Cost': [0, 200],
  Budget: [5000, 300000], 'Project Budget': [10000, 400000], 'Budget Amount': [10000, 400000],
  'Revenue Budget': [10000, 400000], 'Fixed Cost': [5000, 150000], 'Invoice Amount': [1000, 100000],
  'Total Revenue To Get': [1000, 100000],
};
const NUMBER_RANGES = {
  'No. of Employees': [10, 5000], Employees: [10, 5000], 'Probability (%)': [10, 90],
  'Numbers sent': [100, 5000], 'SIC Code': [1000, 9999], 'Lead Conversion Time': [1, 90],
  'Sales Cycle Duration': [5, 120], 'Overall Sales Duration': [5, 150],
  'Call Duration (in seconds)': [60, 3600], 'Commission Rate': [1, 15], 'Qty Ordered': [1, 100],
  'Quantity in Stock': [0, 500], 'Reorder Level': [5, 50], 'Quantity in Demand': [1, 100],
  'Number of Comments': [0, 12], 'Number of Threads': [1, 8], 'Like Count': [0, 60],
  'Unlike Count': [0, 8], 'Attachment Count': [0, 4], 'Suggested Count': [0, 20],
  'Number of Responses': [0, 10], 'Number of Outgoing': [0, 6], 'Number of Reassign': [0, 3],
  'Number of Reopen': [0, 2], 'Ticket Touches': [1, 12], 'Survey Rating': [1, 5],
  'Happiness Rating': [1, 5], 'Completion Percentage': [0, 100], 'Escalation Level': [1, 3],
  'Seconds Spent': [900, 14400], 'Work Hours Planned': [1, 8], Duration: [1, 20],
  'Budget Hours': [40, 400], Threshold: [50, 95], 'Budget Threshold': [50, 95],
  'Ticket Age in Days': [0, 60], 'Resolution Time in Business Hours': [1, 72],
  'First Response Time in Business Hours': [1, 24], 'Total Response Time in Business Hours': [1, 96],
  'Assign Time (hrs)': [1, 48], 'Requester Wait Time (hrs)': [1, 48], 'First Reply Time (hrs)': [1, 24],
  'Resolution time': [1, 168], 'Absolute Resolution Time': [1, 168],
};

function generic(tableId, col, c) {
  const n = col.name;
  const t = col.type;
  const names = c._names || [];
  const p = c._person;
  const co = c._company;

  /* people */
  if (n === 'First Name') return p?.first ?? pick(FIRST_NAMES);
  if (n === 'Middle Name') return '';
  if (n === 'Last Name') return p?.last ?? pick(LAST_NAMES);
  if (n === 'Full Name' || n === 'Name') return p ? personName(p) : pick(names);
  if (n === 'Salutation') return pick(['Mr.', 'Ms.', 'Mrs.', 'Dr.']);
  if (n === 'Title') return pick(JOB_TITLES);
  if (n === 'Alias') return p?.first ?? '';
  if (n === 'Department' && tableId === 'crm_contacts') return pick(['Sales', 'Marketing', 'Engineering', 'Finance', 'Operations']);
  if (/Owner Name$|^Created By$|^Modified By$|^Added By$|^Updated By$|^Associated By$|^Approved By$|^Topic Owner$|^Handler$|^Team Lead$/.test(n)) return pick(names);
  if (/ Owner$/.test(n)) return pick(names);

  /* address / geo */
  if (/Street$|^Address$|^Second Address$|Check-In Address/.test(n)) return pick(STREETS);
  if (/City$|Check-In City/.test(n)) return co?.city ?? pick(COMPANIES).city;
  if (/State$|Check-In State/.test(n)) return co?.state ?? '';
  if (/Country$|Check-In Country/.test(n)) return co?.country ?? pick(COMPANIES).country;
  if (/Zip|^Billing Code$|^Shipping Code$/.test(n)) return zip();
  if (n === 'Check-In Sub-Locality' || n === 'Check-In By') return '';
  if (n === 'Latitude') return (rand() * 140 - 70).toFixed(6);
  if (n === 'Longitude') return (rand() * 360 - 180).toFixed(6);

  /* contact channels */
  if (/Email$|^To Address$|Team Email Alias/.test(n)) return (p ? personEmail(p, co?.domain) : `info@${co?.domain ?? 'zylker.com'}`);
  if (/Phone$|^Fax$|^Mobile$|Dialled Number|^Caller ID$/.test(n)) return (chance(0.85) ? phone() : '');
  if (/^Website$|Web Address/.test(n)) return `https://www.${co?.domain ?? pick(COMPANIES).domain}`;
  if (n === 'Twitter' || n === 'Facebook' || n === 'Skype ID') return chance(0.2) ? `@${(p?.first ?? 'user').toLowerCase()}` : '';
  if (n === 'Domain') return co?.domain ?? '';

  /* dates / datetimes by name */
  if (n === 'Date of Birth') return fmtDate(pastDate(20000, 8000));
  if (/^Due Date$|^DueDate$/.test(n)) return fmtDate(chance(0.5) ? futureDate(45) : pastDate(30));
  if (n === 'Closing Date') return fmtDate(chance(0.6) ? futureDate(90) : pastDate(90));
  if (/^Start Date$|Sales Start Date|Support Start Date/.test(n)) return fmtDate(pastDate(240, 20));
  if (/^End Date$|Sales End Date|Support End Date/.test(n)) return fmtDate(futureDate(300, 30));
  if (n === 'Valid Until') return fmtDate(futureDate(60));
  if (n === 'Invoice Date' || n === 'PO Date') return fmtDate(pastDate(60));
  if (n === 'Completed Date') return chance(0.6) ? fmtDate(pastDate(60)) : '';
  if (n === 'Date') return fmtDate(pastDate(45));
  if (n === 'Day') return pick(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
  if (/Created Time$|Created Date$|Added Time$|Associated Time$|Executed Time$/.test(n)) return fmtDateTime(pastDate(300, 10));
  if (/Modified Time$|Last Modified|Last Updated Time$/.test(n)) return fmtDateTime(pastDate(120));
  if (/Last Activity Time$|Last Accessed Time$/.test(n)) return fmtDateTime(pastDate(30));
  if (/Call Start Time$|^From$/.test(n)) return fmtDateTime(pastDate(40));
  if (/^To$|^End Time$|^Start Time$/.test(n)) return fmtDateTime(pastDate(40));
  if (/Closed Time$|Completed On$|Survey Time$|Status updated time$|Ticket Closed Time$|Customer Response Time$|Agent Responded Time$|First assigned time$|Assigned time$/.test(n)) return chance(0.7) ? fmtDateTime(pastDate(60)) : '';
  if (/Unsubscribed Time$|Change Log Time$|Last Enriched Time$|Converted Date Time$|Request reopen time$|Last UpVoted Time$|Last DownVoted Time$|Check-In Time$/.test(n)) return chance(0.15) ? fmtDateTime(pastDate(90)) : '';

  /* currency / number by name */
  if (t === 'Currency') {
    const [lo, hi] = CURRENCY_RANGES[n] || [100, 50000];
    return String(int(lo, hi));
  }
  if (t === 'Number') {
    if (n === 'Hours') return (int(1, 16) / 2).toFixed(1);
    const [lo, hi] = NUMBER_RANGES[n] || [1, 100];
    return String(int(lo, hi));
  }
  if (t === 'Boolean') return String(chance(BOOL_WEIGHTS[n] ?? 0.5));

  /* text enums / misc */
  if (n === 'Tag' || n === 'Tags' || n === 'Tags and custom fields') return pick(TAGS);
  if (/^Description$|Terms and Conditions|^Answer$|^Resolution$|Note Content|Check-In Comment|^Notes$/.test(n)) return chance(0.7) ? pick(LOREM) : '';
  if (n === 'Note Title') return pick(NOTE_TITLES);
  if (n === 'Rating') return pick(RATINGS);
  if (n === 'Industry') return co?.industry ?? pick(COMPANIES).industry;
  if (n === 'Lead Source') return pick(LEAD_SOURCES);
  if (n === 'GL Account') return pick(GL_ACCOUNTS);
  if (n === 'Carrier') return pick(['FedEx', 'UPS', 'DHL', 'BlueDart']);
  if (n === 'Location' || n === 'Meeting Venue') return pick(['Conference Room A', 'Zoom', 'Client Site', 'Google Meet']);
  if (n === 'Provider') return pick(['Zoom', 'Google Meet', 'Teams']);
  if (n === 'Checked In Status') return chance(0.3) ? 'Checked In' : '';
  if (n === 'Participants Reminder' || n === 'Call Agenda' || n === 'Voice Recording' || n === 'Reminder') return '';
  if (n === 'Call Duration') return `${int(1, 45)}m ${int(0, 59)}s`;
  if (n === 'Outgoing Call Status') return pick(['Completed', 'No Answer', 'Busy']);
  if (n === 'Account Type') return pick(['Customer', 'Partner', 'Reseller', 'Vendor']);
  if (n === 'Ownership') return pick(['Private', 'Public']);
  if (n === 'Account Number') return `ACC-${int(10000, 99999)}`;
  if (n === 'Account Site') return pick(['HQ', 'East', 'West', '']);
  if (n === 'Ticker Symbol') return chance(0.2) ? pick(['ACME', 'GLBX', 'INTC']) : '';
  if (n === 'Reason For Loss') return chance(0.2) ? pick(['Price', 'Competitor', 'Timing', 'No Budget']) : '';
  if (n === 'Enrich Status') return chance(0.3) ? 'Enriched' : '';
  if (n === 'Unsubscribed Mode') return '';
  if (n === 'Pending') return '';
  if (n === 'Customer No.') return `CN-${int(1000, 9999)}`;
  if (n === 'Tracking Number') return `TRK${int(100000000, 999999999)}`;
  if (n === 'Requisition Number') return `REQ-${int(1000, 9999)}`;
  if (n === 'Purchase Order') return `PO-${int(10000, 99999)}`;
  if (n === 'Pricing Model') return pick(['Flat', 'Volume', 'Tiered']);
  if (n === 'Case Origin') return pick(['Email', 'Phone', 'Web']);
  if (n === 'Language') return 'en_US';
  if (n === 'Country Locale') return 'United States';
  if (n === 'Time Zone') return pick(['America/Los_Angeles', 'America/New_York', 'Europe/London', 'Asia/Kolkata']);
  if (n === 'Profile' || n === 'Profile Name') return pick(['Standard', 'Administrator']);
  if (n === 'Time Format') return '12h';
  if (n === 'Date Format') return 'MM/dd/yyyy';
  if (n === 'Grouping') return ',';
  if (n === 'Decimal') return '.';
  if (n === 'Sort order preference') return 'A-Z';
  if (n === 'Name format') return 'First Last';
  if (n === 'status reason') return '';
  if (n === 'Source') return 'Admin';
  if (n === 'Role Name') return c.Role ?? pick(CRM_ROLES);
  if (n === 'Zuid') return nextZuid();
  if (n === 'Article Permission') return pick(['All', 'Agents']);
  if (n === 'Charge Type') return pick(['Billable', 'Non Billable']);
  if (n === 'Flag') return pick(['Internal', 'External']);
  if (n === 'Billing Method') return pick(['Fixed Cost', 'Time and Material']);
  if (n === 'Currency') return 'USD';
  if (n === 'Layout ID') return String(int(100, 999));
  if (n === 'Duration Unit') return 'hrs';
  if (n === 'New Status') return '';
  if (n === 'Dependency Status') return 'None';
  if (n === 'Billing Type') return pick(['Billable', 'Non Billable']);
  if (n === 'Classification') return pick(['Functional', 'UI', 'Performance', 'Security']);
  if (n === 'Reproducible') return pick(['Always', 'Sometimes', 'Rarely']);
  if (n === 'Module') return pick(['Reports', 'Dashboards', 'Import', 'API', 'Mobile', 'Security']);
  if (n === 'Shift(Ticket Creation)') return pick(['Day', 'Night']);
  if (n === 'Status Group') return pick(['Open', 'Closed']);
  if (/Age Tier$/.test(n)) return pick(['0-24 hrs', '1-3 days', '3-7 days', '>7 days']);
  if (n === 'Ticket handling Mode') return pick(['Manual', 'Auto']);
  if (n === 'Assignee stations' || n === 'Classifications' || n === 'Sub Category') return '';
  if (n === 'Category') return pick(['Authentication', 'Billing', 'Developers', 'Integrations', 'Performance', 'How-to']);
  if (n === 'Parent Topic') return '';
  if (n === 'Usage Unit') return pick(['Each', 'License', 'Seat']);
  if (n === 'Manufacturer') return pick(['Zoho', 'Zylker', 'Acme Mfg']);
  if (n === 'Repeat') return chance(0.15) ? pick(['Daily', 'Weekly', 'Monthly']) : '';
  if (n === 'Team') return pick(TEAM_NAMES);
  if (n === 'Associated Teams') return chance(0.4) ? pick(TEAM_NAMES) : '';
  if (n === 'Group Name') return pick(PROJECT_GROUPS);
  if (n === 'Baseline Name') return `Baseline v${int(1, 3)}`;
  if (n === 'Bug Prefix') return 'BUG';
  if (n === 'Task Prefix') return 'TSK';
  if (n === 'Tag Colour') return pick(['#4a90d9', '#50b86c', '#e2a03f', '#d96450', '#9b6dd6']);
  if (n === 'Zpeople Employee ID') return `EMP-${int(1000, 9999)}`;
  if (n === 'Tasklist Name') return pick(['Development', 'Testing', 'Deployment', 'Discovery', 'Documentation']);
  if (n === 'Parent Task Name') return '';
  if (n === 'Owner Map') return '';
  if (n === 'Key') return `KEY-${int(100, 999)}`;
  if (/ID$|Id$/.test(n)) return ''; /* unhandled foreign/secondary id */
  return '';
}

/* ── Table store + builder ────────────────────────────────── */
const tables = {};
const rowsOf = (id) => tables[id]?.rows ?? [];
const pickRow = (id) => pick(rowsOf(id));

/** Pick a parent row per the source-tables.json lookup definition. */
const fkRow = (childTable, childCol) => pickRow(lookupOf(childTable, childCol).table);
/** Pick just the parent join value per the lookup definition. */
const fkValue = (childTable, childCol) => {
  const lk = lookupOf(childTable, childCol);
  return pickRow(lk.table)?.[lk.column] ?? '';
};

function makeRows(tableId, count, pk, fill = () => {}) {
  const schema = schemaById[tableId];
  if (!schema) throw new Error(`Unknown table ${tableId}`);
  const out = [];
  for (let i = 0; i < count; i++) {
    const carrier = { _i: i };
    if (pk) carrier[pk] = nextId(tableId);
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
   CRM
   ============================================================ */
const crmPeople = Array.from({ length: 15 }, makePerson);
const crmNames = crmPeople.map(personName);

makeRows('crm_users', 15, 'Id', (c, i) => {
  const p = crmPeople[i];
  c._person = p; c._names = crmNames;
  c.Role = pick(CRM_ROLES);
  c.Status = pick(['Active', 'Active', 'Active', 'Inactive']);
  c.Email = personEmail(p);
});

makeRows('crm_vendors', 15, 'Id', (c, i) => {
  c._names = crmNames;
  c['Vendor Name'] = VENDOR_NAMES[i];
  c['GL Account'] = GL_ACCOUNTS[i % GL_ACCOUNTS.length];
  c.Category = pick(['Hardware', 'Software', 'Services', 'Logistics']);
  c.Email = `sales@${VENDOR_NAMES[i].toLowerCase().replace(/[^a-z]/g, '')}.com`;
  c.Website = `https://www.${VENDOR_NAMES[i].toLowerCase().replace(/[^a-z]/g, '')}.com`;
});

makeRows('crm_campaigns', 15, 'Id', (c, i) => {
  c._names = crmNames;
  c['Campaign Name'] = CAMPAIGN_NAMES[i];
  c.Type = CAMPAIGN_TYPES[i % CAMPAIGN_TYPES.length];
  c.Status = pick(['Active', 'Completed', 'Planned']);
  c['Parent Campaign'] = i > 2 && chance(0.2) ? CAMPAIGN_NAMES[int(0, i - 1)] : '';
});

const accountCompanies = [...COMPANIES].sort(() => rand() - 0.5).slice(0, 25);
makeRows('crm_accounts', 25, 'Id', (c, i) => {
  const co = accountCompanies[i];
  c._company = co; c._names = crmNames;
  c['Account Name'] = co.name;
  c['Account Owner'] = pick(crmNames);
  c['Account Owner Name'] = c['Account Owner'];
  c['Parent Account'] = i > 4 && chance(0.15) ? accountCompanies[int(0, i - 1)].name : '';
});

makeRows('crm_contacts', 25, 'Id', (c) => {
  const p = makePerson();
  const account = fkRow('crm_contacts', 'Account Name');
  const co = accountCompanies.find((x) => x.name === account['Account Name']);
  c._person = p; c._company = co; c._names = crmNames;
  c['Account Name'] = account['Account Name'];
  c['Contact Owner'] = pick(crmNames);
  c['Contact Owner Name'] = c['Contact Owner'];
  c['Vendor Name'] = chance(0.2) ? fkValue('crm_contacts', 'Vendor Name') : '';
  c['Reporting To'] = '';
});

makeRows('crm_products', 20, 'Id', (c, i) => {
  const prod = PRODUCTS[i];
  c._names = crmNames;
  c['Product Name'] = prod.name;
  c['Product Code'] = prod.code;
  c['Product Category'] = prod.category;
  c['Unit Price'] = String(prod.price);
  c['Vendor Name'] = fkValue('crm_products', 'Vendor Name');
  c['Product Owner'] = pick(crmNames);
  c['Product Owner Name'] = c['Product Owner'];
});

makeRows('crm_price_books', 12, 'Id', (c, i) => {
  c._names = crmNames;
  c['Price Book Name'] = `${pick(['Standard', 'Enterprise', 'Partner', 'Regional', 'Promo'])} Price Book ${2024 + (i % 3)}`;
  c['Price Book Owner'] = pick(crmNames);
  c['Price Book Owner Name'] = c['Price Book Owner'];
});

makeRows('crm_deals', 25, 'Id', (c) => {
  const account = fkRow('crm_deals', 'Account Name');
  const contactLk = lookupOf('crm_deals', 'Contact Name');
  const contacts = rowsOf(contactLk.table).filter((x) => x['Account Name'] === account['Account Name']);
  const contact = contacts.length ? pick(contacts) : pickRow(contactLk.table);
  c._names = crmNames;
  c['Account Name'] = account['Account Name'];
  c['Contact Name'] = contact[contactLk.column];
  c['Deal Name'] = `${account['Account Name']} ${pick(DEAL_SUFFIX)}`;
  c.Stage = pick(DEAL_STAGES);
  c.Type = pick(['New Business', 'Existing Business']);
  c['Campaign Source'] = chance(0.6) ? fkValue('crm_deals', 'Campaign Source') : '';
  c['Deal Owner'] = pick(crmNames);
  c['Deal Owner Name'] = c['Deal Owner'];
  c['Next Step'] = pick(['Send proposal', 'Schedule demo', 'Legal review', 'Follow up', '']);
  c['Lead Source'] = pick(LEAD_SOURCES);
  c['Converted from Lead'] = String(chance(0.3));
});

makeRows('crm_leads', 25, 'Id', (c) => {
  const p = makePerson();
  const co = pick(COMPANIES);
  c._person = p; c._company = co; c._names = crmNames;
  c.Company = co.name;
  c['Lead Status'] = pick(LEAD_STATUSES);
  c['Lead Owner'] = pick(crmNames);
  c['Lead Owner Name'] = c['Lead Owner'];
  const converted = chance(0.3);
  c['Is Converted'] = String(converted);
  if (converted) {
    const account = fkRow('crm_leads', 'Converted Account');
    const dealLk = lookupOf('crm_leads', 'Converted Deal');
    const deals = rowsOf(dealLk.table).filter((d) => d['Account Name'] === account['Account Name']);
    c['Converted Account'] = account['Account Name'];
    c['Converted Date Time'] = fmtDateTime(pastDate(120));
    c['Converted Deal'] = deals.length ? pick(deals)[dealLk.column] : '';
    c['Converted Contact'] = '';
  } else {
    c['Converted Account'] = ''; c['Converted Contact'] = ''; c['Converted Deal'] = '';
    c['Converted Date Time'] = '';
  }
});

makeRows('crm_quotes', 25, 'Id', (() => { const s = seq('QT-'); return (c) => {
  const deal = fkRow('crm_quotes', 'Deal Name');
  c._names = crmNames;
  c['Quote Number'] = s();
  c['Deal Name'] = deal['Deal Name'];
  c['Account Name'] = deal['Account Name'];
  c['Contact Name'] = deal['Contact Name'];
  c.Subject = `${deal['Deal Name']} Quote`;
  c['Quote Stage'] = pick(['Draft', 'Sent', 'Negotiated', 'Accepted', 'Rejected']);
  c['Quote Owner'] = pick(crmNames);
  c['Quote Owner Name'] = c['Quote Owner'];
}; })());

makeRows('crm_sales_orders', 22, 'Id', (() => { const s = seq('SO-'); return (c) => {
  const quote = fkRow('crm_sales_orders', 'Quote Name');
  c._names = crmNames;
  c['SO Number'] = s();
  c['Quote Name'] = quote[lookupOf('crm_sales_orders', 'Quote Name').column];
  c['Deal Name'] = quote['Deal Name'];
  c['Account Name'] = quote['Account Name'];
  c['Contact Name'] = quote['Contact Name'];
  c.Subject = `Order for ${quote['Account Name']}`;
  c.Status = pick(['Created', 'Approved', 'Delivered', 'Cancelled']);
  c['Sales Order Owner'] = pick(crmNames);
  c['Sales Order Owner Name'] = c['Sales Order Owner'];
}; })());

makeRows('crm_invoices', 25, 'Id', (() => { const s = seq('INV-0'); return (c) => {
  const so = fkRow('crm_invoices', 'Sales Order');
  c._names = crmNames;
  c['Invoice Number'] = s();
  c['Sales Order'] = so[lookupOf('crm_invoices', 'Sales Order').column];
  c['Deal Name'] = so['Deal Name'];
  c['Account Name'] = so['Account Name'];
  c['Contact Name'] = so['Contact Name'];
  c.Subject = `Invoice for ${so['Account Name']}`;
  c.Status = pick(['Paid', 'Sent', 'Overdue', 'Draft']);
  c['Invoice Owner'] = pick(crmNames);
  c['Invoice Owner Name'] = c['Invoice Owner'];
}; })());

makeRows('crm_tasks', 25, 'Id', (c) => {
  const contact = fkRow('crm_tasks', 'Contact Name');
  c._names = crmNames;
  c.Subject = pick(TASK_SUBJECTS);
  c['Contact Name'] = contact[lookupOf('crm_tasks', 'Contact Name').column];
  c['Related To'] = chance(0.7) ? pickRow('crm_deals')['Deal Name'] : contact['Account Name'];
  c.Status = pick(['Not Started', 'In Progress', 'Completed', 'Deferred']);
  c.Priority = pick(['High', 'Medium', 'Low']);
  c['Task Owner'] = pick(crmNames);
  c['Task Owner Name'] = c['Task Owner'];
  c.SEMODULE = 'Tasks';
});

makeRows('crm_meetings', 22, 'Id', (c) => {
  const contact = fkRow('crm_meetings', 'Contact Name');
  c._names = crmNames;
  c.Title = pick(MEETING_TITLES);
  c['Contact Name'] = contact[lookupOf('crm_meetings', 'Contact Name').column];
  c['Related To'] = chance(0.7) ? pickRow('crm_deals')['Deal Name'] : contact['Account Name'];
  c.Host = pick(crmNames);
  c['Host Name'] = c.Host;
  c.SEMODULE = 'Meetings';
});

makeRows('crm_calls', 25, 'Id', (c) => {
  const contact = fkRow('crm_calls', 'Contact Name');
  c._names = crmNames;
  c.Subject = pick(CALL_SUBJECTS);
  c['Contact Name'] = contact[lookupOf('crm_calls', 'Contact Name').column];
  c['Related To'] = chance(0.7) ? pickRow('crm_deals')['Deal Name'] : contact['Account Name'];
  c['Call Owner'] = pick(crmNames);
  c['Call Owner Name'] = c['Call Owner'];
  c['Call Type'] = pick(['Inbound', 'Outbound']);
  c['Call Purpose'] = pick(['Prospecting', 'Support', 'Renewal', 'Follow-up']);
  c['Call Result'] = pick(['Interested', 'Not Interested', 'Callback Requested', 'No Answer']);
  c['Call Status'] = pick(['Completed', 'Scheduled']);
  c.SEMODULE = 'Calls';
});

makeRows('crm_cases', 20, 'Id', (() => { const s = seq('CASE-'); return (c) => {
  const account = fkRow('crm_cases', 'Account Name');
  const dealLk = lookupOf('crm_cases', 'Deal Name');
  const deals = rowsOf(dealLk.table).filter((d) => d['Account Name'] === account['Account Name']);
  c._names = crmNames;
  c['Case Number'] = s();
  c['Account Name'] = account['Account Name'];
  c['Deal Name'] = deals.length && chance(0.6) ? pick(deals)[dealLk.column] : '';
  c['Product Name'] = fkValue('crm_cases', 'Product Name');
  c['Related To'] = account['Account Name'];
  c.Status = pick(['New', 'In Progress', 'Escalated', 'Closed']);
  c.Type = pick(['Question', 'Problem', 'Feature Request']);
  c['Case Owner'] = pick(crmNames);
  c['Case Owner Name'] = c['Case Owner'];
}; })());

makeRows('crm_purchase_orders', 20, 'Id', (() => { const s = seq('PO-'); return (c) => {
  c._names = crmNames;
  c['PO Number'] = s();
  c.Subject = `Purchase - ${pick(PRODUCTS).name}`;
  c['Vendor Name'] = fkValue('crm_purchase_orders', 'Vendor Name');
  c['Contact Name'] = fkValue('crm_purchase_orders', 'Contact Name');
  c.Status = pick(['Created', 'Approved', 'Received', 'Cancelled']);
  c['Purchase Order Owner'] = pick(crmNames);
  c['Purchase Order Owner Name'] = c['Purchase Order Owner'];
}; })());

/* Notes — Parent Id wires each note to its parent module row.
   The parent table/column come from the lookup declared in
   source-tables.json (every *_notes table has a Parent Id lookup). */
const NOTES = Object.fromEntries(
  Object.keys(LOOKUPS)
    .filter((id) => id.endsWith('_notes'))
    .map((id) => [id, lookupOf(id, 'Parent Id')]),
);
for (const [notesId, lk] of Object.entries(NOTES)) {
  makeRows(notesId, 20, 'Id', (c) => {
    c._names = crmNames;
    c['Parent Id'] = pickRow(lk.table)[lk.column];
    c['Note Owner'] = pick(crmNames);
    c['Note Owner Name'] = c['Note Owner'];
  });
}

/* ============================================================
   Helpdesk (Zoho Desk)
   ============================================================ */
const agentPeople = Array.from({ length: 12 }, makePerson);
const agentNames = agentPeople.map(personName);

makeRows('helpdesk_departments', 12, 'ID', (c, i) => {
  c._names = agentNames;
  c['Department Name'] = DEPARTMENTS[i];
  c.IsEnabled = String(i < 10);
});

makeRows('helpdesk_agents', 12, 'ID', (c, i) => {
  const p = agentPeople[i];
  c._person = p; c._names = agentNames;
  c.Name = personName(p);
  c.Email = personEmail(p);
  c.Status = pick(['Active', 'Active', 'Active', 'Inactive']);
});

makeRows('helpdesk_agent_department_relation', 18, null, (c) => {
  c.Department = fkValue('helpdesk_agent_department_relation', 'Department');
  c.Agent = fkValue('helpdesk_agent_department_relation', 'Agent');
});

makeRows('helpdesk_accounts', 22, 'ID', (c, i) => {
  c._names = agentNames;
  if (i < 13) {
    /* stitched with CRM — same company, CRM ID link */
    const account = fkRow('helpdesk_accounts', 'CRM ID');
    const co = accountCompanies.find((x) => x.name === account['Account Name']);
    c._company = co;
    c['Account Name'] = account['Account Name'];
    c['CRM ID'] = account[lookupOf('helpdesk_accounts', 'CRM ID').column];
  } else {
    const co = pick(COMPANIES);
    c._company = co;
    c['Account Name'] = co.name;
    c['CRM ID'] = '';
  }
  c['Account Owner'] = pick(agentNames);
});

makeRows('helpdesk_contacts', 25, 'ID', (c) => {
  const p = makePerson();
  const account = fkRow('helpdesk_contacts', 'Account ID');
  c._person = p; c._names = agentNames;
  c._company = COMPANIES.find((x) => x.name === account['Account Name']);
  c['Account ID'] = account[lookupOf('helpdesk_contacts', 'Account ID').column];
  c['CRM ID'] = chance(0.5) ? fkValue('helpdesk_contacts', 'CRM ID') : '';
});

makeRows('helpdesk_products', 15, 'ID', (c, i) => {
  c._names = agentNames;
  const prod = i < 8 ? PRODUCTS[i] : pick(PRODUCTS); /* overlap → stitch by code */
  c['Product Name'] = prod.name;
  c['Product Code'] = prod.code;
  c['Product Category'] = prod.category;
  c['Unit Price'] = String(prod.price);
  c['Department Id'] = fkValue('helpdesk_products', 'Department Id');
  c['Product Owner Id'] = fkValue('helpdesk_products', 'Product Owner Id');
});

makeRows('helpdesk_categories', 12, 'ID', (c) => {
  c._names = agentNames;
  c.Category = pick(['Authentication', 'Billing', 'Developers', 'Integrations', 'Performance', 'How-to']);
  c['Topic Owner'] = pick(agentNames);
});

makeRows('helpdesk_tickets', 28, 'ID', (c) => {
  const contact = fkRow('helpdesk_tickets', 'Contact Id');
  c._names = agentNames;
  c['Contact Id'] = contact[lookupOf('helpdesk_tickets', 'Contact Id').column];
  c.Email = contact.Email;
  c.Phone = contact.Phone;
  c['Department Id'] = fkValue('helpdesk_tickets', 'Department Id');
  c['Product Id'] = chance(0.7) ? fkValue('helpdesk_tickets', 'Product Id') : '';
  c['Ticket Owner Id'] = fkValue('helpdesk_tickets', 'Ticket Owner Id');
  c.Subject = pick(TICKET_SUBJECTS);
  c.Status = pick(['Open', 'In Progress', 'Resolved', 'Closed']);
  c.Priority = pick(['Low', 'Medium', 'High', 'Urgent']);
  c.Channel = pick(['Email', 'Phone', 'Web', 'Chat', 'Twitter']);
  c['Request Id'] = '';
  c['To Address'] = 'support@zylker.com';
});

makeRows('helpdesk_surveys', 22, 'ID', (c) => {
  const ticket = fkRow('helpdesk_surveys', 'Ticket Id');
  const contactLk = lookupOf('helpdesk_surveys', 'Contact Id');
  const contact = rowsOf(contactLk.table).find((x) => x[contactLk.column] === ticket['Contact Id']);
  c['Ticket Id'] = ticket.ID;
  c['Contact Id'] = ticket['Contact Id'];
  c['Agent Id'] = ticket['Ticket Owner Id'];
  c['Department Id'] = ticket['Department Id'];
  c['Account Id'] = contact?.['Account ID'] ?? '';
  c['Survey Rating'] = String(int(1, 5));
  c['Survey Time'] = fmtDateTime(pastDate(45));
});

makeRows('helpdesk_solutions', 20, 'ID', (c, i) => {
  c._names = agentNames;
  c['Solution Title'] = SOLUTION_TITLES[i % SOLUTION_TITLES.length];
  c['Department Id'] = fkValue('helpdesk_solutions', 'Department Id');
  c['Solution Owner Id'] = fkValue('helpdesk_solutions', 'Solution Owner Id');
  c['Article Status'] = pick(['Published', 'Published', 'Draft']);
});

makeRows('helpdesk_tasks', 20, 'ID', (c) => {
  c._names = agentNames;
  c.Subject = pick(TASK_SUBJECTS);
  c['Request Id'] = chance(0.7) ? fkValue('helpdesk_tasks', 'Request Id') : '';
  c['Department Id'] = fkValue('helpdesk_tasks', 'Department Id');
  c['Task Owner Id'] = fkValue('helpdesk_tasks', 'Task Owner Id');
  c.Status = pick(['Open', 'In Progress', 'Completed']);
  c.Priority = pick(['High', 'Medium', 'Low']);
});

makeRows('helpdesk_time_entry', 25, 'ID', (c) => {
  const seconds = int(900, 14400);
  const rate = int(30, 120);
  c['Agent Id'] = fkValue('helpdesk_time_entry', 'Agent Id');
  c['Request Id'] = fkValue('helpdesk_time_entry', 'Request Id');
  c['Seconds Spent'] = String(seconds);
  c['Agent Cost Per Hour'] = String(rate);
  c['Total Cost'] = String(Math.round((seconds / 3600) * rate));
  c['Additional Cost'] = '0';
});

/* ============================================================
   Project Management (Zoho Projects)
   ============================================================ */
const pmPeople = Array.from({ length: 15 }, makePerson);
const pmNames = pmPeople.map(personName);

makeRows('pm_users', 15, 'ZUID', (c, i) => {
  const p = pmPeople[i];
  c._person = p; c._names = pmNames;
  c['User Name'] = personName(p);
  c['User Email'] = personEmail(p);
  c.Role = pick(PM_ROLES);
  c.Status = pick(['Active', 'Active', 'Active', 'Inactive']);
});

makeRows('pm_project_groups', 10, 'Group ID', (c, i) => {
  c['Group Name'] = PROJECT_GROUPS[i];
});

makeRows('pm_client_company', 20, 'Client ID', (c, i) => {
  if (i < 12) {
    /* stitched with CRM accounts by name */
    const account = pickRow('crm_accounts');
    const co = accountCompanies.find((x) => x.name === account['Account Name']);
    c._company = co;
    c['Client Name'] = account['Account Name'];
  } else {
    const co = pick(COMPANIES);
    c._company = co;
    c['Client Name'] = co.name;
  }
});

makeRows('pm_projects', 20, 'Project ID', (() => { const s = seq('PRJ-', 101); return (c) => {
  const client = fkRow('pm_projects', 'Primary Client ID');
  c._names = pmNames;
  c['Project Name'] = `${client['Client Name']} ${pick(PROJECT_SUFFIX)}`;
  c['Primary Client ID'] = client[lookupOf('pm_projects', 'Primary Client ID').column];
  c['Group ID'] = fkValue('pm_projects', 'Group ID');
  c.Status = pick(['Active', 'Active', 'On Hold', 'Completed']);
  c.Key = s();
  c['Created By'] = pick(pmNames);
  c['Modified By'] = c['Created By'];
}; })());

makeRows('pm_client_projects', 20, null, (c) => {
  const project = fkRow('pm_client_projects', 'Project ID');
  c['Project ID'] = project[lookupOf('pm_client_projects', 'Project ID').column];
  c['Client ID'] = chance(0.8) ? project['Primary Client ID'] : fkValue('pm_client_projects', 'Client ID');
});

makeRows('pm_milestones', 25, 'Milestone ID', (c, i) => {
  const project = fkRow('pm_milestones', 'Project ID');
  c._names = pmNames;
  c['Project ID'] = project[lookupOf('pm_milestones', 'Project ID').column];
  c['Milestone Name'] = MILESTONE_NAMES[i % MILESTONE_NAMES.length];
  c.Status = pick(['Open', 'Completed', 'At Risk']);
  c['Owner ID'] = fkValue('pm_milestones', 'Owner ID');
});

makeRows('pm_project_users', 25, null, (c) => {
  const user = fkRow('pm_project_users', 'User ID');
  c['Project ID'] = fkValue('pm_project_users', 'Project ID');
  c['User ID'] = user[lookupOf('pm_project_users', 'User ID').column];
  c['User Email'] = user['User Email'];
  c.Role = user.Role;
  c.Status = 'Active';
});

makeRows('pm_tasks', 28, 'Task ID', (() => { const s = seq('TSK-', 5501); return (c) => {
  const project = fkRow('pm_tasks', 'Project ID');
  const msLk = lookupOf('pm_tasks', 'Milestone ID');
  const milestones = rowsOf(msLk.table).filter((m) => m['Project ID'] === project['Project ID']);
  c._names = pmNames;
  c['Project ID'] = project[lookupOf('pm_tasks', 'Project ID').column];
  c['Milestone ID'] = milestones.length && chance(0.7) ? pick(milestones)[msLk.column] : '';
  c['Task Name'] = pick(PM_TASK_NAMES);
  c.Status = pick(['Open', 'In Progress', 'Completed']);
  c.Priority = pick(['High', 'Medium', 'Low']);
  c['Owner IDs'] = fkValue('pm_tasks', 'Owner IDs');
  c['Created By ID'] = fkValue('pm_tasks', 'Created By ID');
  c['Tasklist ID'] = nextId('pm_tasks');
  c.Key = s();
  c['Parent Task ID'] = ''; c['Root Task ID'] = '';
}; })());

makeRows('pm_bugs', 22, 'Bug ID', (() => { const s = seq('ZB-', 201); return (c) => {
  const project = fkRow('pm_bugs', 'Project ID');
  const msLk = lookupOf('pm_bugs', 'Milestone ID');
  const milestones = rowsOf(msLk.table).filter((m) => m['Project ID'] === project['Project ID']);
  c._names = pmNames;
  c['Project ID'] = project[lookupOf('pm_bugs', 'Project ID').column];
  c['Milestone ID'] = milestones.length && chance(0.6) ? pick(milestones)[msLk.column] : '';
  c['Affected Milestone ID'] = c['Milestone ID'];
  c['Assignee ID'] = fkValue('pm_bugs', 'Assignee ID');
  c['Reporter ID'] = fkValue('pm_bugs', 'Reporter ID');
  c['Bug Title'] = pick(BUG_TITLES);
  c.Severity = pick(['Critical', 'Major', 'Minor', 'Blocker']);
  c.Status = pick(['Open', 'In Progress', 'Resolved', 'Closed']);
  c['Bug Key'] = s();
  c['Classification ID'] = String(int(1, 4));
  c['Severity ID'] = String(int(1, 4));
  c['Status ID'] = String(int(1, 4));
  c['Reproducible ID'] = String(int(1, 3));
  c['Module ID'] = String(int(1, 6));
}; })());

makeRows('pm_timesheets', 28, 'Log ID', (c) => {
  const task = fkRow('pm_timesheets', 'Task ID');
  c._names = pmNames;
  c['Task ID'] = task[lookupOf('pm_timesheets', 'Task ID').column];
  c['Project ID'] = task['Project ID'];
  c['User ID'] = fkValue('pm_timesheets', 'User ID');
  c.Title = pick(PM_TASK_NAMES);
  c.Status = pick(['Billable', 'Non Billable']);
  c.Type = pick(['General', 'Bug']);
  c['Bug ID'] = chance(0.2) ? fkValue('pm_timesheets', 'Bug ID') : '';
  c['Approval Status'] = pick(['Approved', 'Submitted', 'Rejected']);
  c['Approved By User ID'] = fkValue('pm_timesheets', 'Approved By User ID');
  c['Approved By'] = pick(pmNames);
  c['Invoice Line Item ID'] = '';
  c['Invoice ID'] = '';
});

makeRows('pm_invoices', 15, 'Entity ID', (() => { const s = seq('PM-INV-', 301); return (c) => {
  c['Milestone ID'] = fkValue('pm_invoices', 'Milestone ID');
  c['Invoice ID'] = s();
  c['Line Item ID'] = nextId('pm_invoices');
}; })());

makeRows('pm_baseline', 10, 'Baseline ID', (c) => {
  c._names = pmNames;
  c['Project ID'] = fkValue('pm_baseline', 'Project ID');
  c['Created By'] = pick(pmNames);
});

makeRows('pm_tasks_on_baseline', 15, null, (c) => {
  c['Task ID'] = fkValue('pm_tasks_on_baseline', 'Task ID');
  c['Baseline ID'] = fkValue('pm_tasks_on_baseline', 'Baseline ID');
});

makeRows('pm_milestone_on_baseline', 12, null, (c) => {
  c['Milestone ID'] = fkValue('pm_milestone_on_baseline', 'Milestone ID');
  c['Baseline ID'] = fkValue('pm_milestone_on_baseline', 'Baseline ID');
});

makeRows('pm_tasks_bug_mapping', 15, 'ID', (c) => {
  c._names = pmNames;
  c['Task ID'] = fkValue('pm_tasks_bug_mapping', 'Task ID');
  c['Bug ID'] = fkValue('pm_tasks_bug_mapping', 'Bug ID');
  c['Associated By'] = pick(pmNames);
});

makeRows('pm_task_work_hours_planned', 25, null, (c) => {
  c['Task ID'] = fkValue('pm_task_work_hours_planned', 'Task ID');
  c['Owner ID'] = fkValue('pm_task_work_hours_planned', 'Owner ID');
});

makeRows('pm_tags', 12, 'Tag ID', (c) => {
  c._names = pmNames;
  c['Tag Name'] = pick(['release-blocker', 'customer-escalation', 'tech-debt', 'quick-win', 'regression', 'security']);
  c['Created By'] = pick(pmNames);
  c['Updated By'] = c['Created By'];
});

makeRows('pm_teams', 12, null, (c, i) => {
  c._names = pmNames;
  c['Team Name'] = TEAM_NAMES[i];
  c['Team Lead'] = pick(pmNames);
  c['Team Users'] = [pick(pmNames), pick(pmNames)].join(', ');
  c['Associated Project'] = fkValue('pm_teams', 'Associated Project');
  c['Created By'] = pick(pmNames);
  c['Updated By'] = c['Created By'];
});

/* ============================================================
   Ontology modules — derived via the mapping config
   ============================================================ */
const nodeById = Object.fromEntries(ontology.nodes.map((n) => [n.id, n]));
const modules = {};

/* Stitched-row aliases: when a SPECIAL builder merges a source row
   into an existing module row (e.g. a helpdesk contact linked to a
   CRM contact), the source id leaves the module's PK space while
   other modules still reference it. ALIASES[targetModule] maps the
   skipped source id → the stitched module PK so resolveFk can
   rewrite those references. Populated by the SPECIAL builders. */
const ALIASES = { customer: new Map(), contact: new Map(), product: new Map() };

/** Mapped source column for a node field on a given table
    (multi-source entry → primary-table override → same-name → first). */
function mappedColumn(node, fieldName, tableId) {
  const ms = ontology.fieldMultiSource[node.id]?.[fieldName];
  if (ms) {
    const hit = ms.find((m) => m.table === tableId);
    if (hit) return hit.column;
  }
  const ov = ontology.fieldMappingOverrides[node.id]?.[fieldName];
  if (ov && tableId === node.table) return ov;
  const t = tables[tableId];
  if (t?.schema.columns.some((col) => col.name === fieldName)) return fieldName;
  return t?.schema.columns[0]?.name;
}

/** Find the ontology edge that owns this FK field. */
function fkEdge(node, fieldName) {
  return ontology.edges.find((e) =>
    (e.to === node.id && e.join.toField === fieldName && e.from !== node.id) ||
    (e.from === node.id && e.join.fromField === fieldName && e.to !== node.id));
}

/** Resolve a raw lookup value (id or display name) to the target
    module's PK value — direct PK match first, then name match. */
function resolveFk(node, fieldName, value) {
  if (value === '' || value == null) return '';
  const edge = fkEdge(node, fieldName);
  if (!edge) return value;
  const targetId = edge.to === node.id ? edge.from : edge.to;
  const pkField = edge.to === node.id ? edge.join.fromField : edge.join.toField;
  const target = buildModule(targetId);
  let hit = target.rows.find((r) => r[pkField] === value);
  if (hit) return hit[pkField];
  const alias = ALIASES[targetId]?.get(value);
  if (alias) return alias;
  const targetNode = nodeById[targetId];
  const nameField = targetNode.schema.find((f) => !f.key && /name/i.test(f.name))?.name
    || targetNode.schema.find((f) => !f.key && f.type === 'Text')?.name;
  hit = target.rows.find((r) => r[nameField] === value);
  return hit ? hit[pkField] : value;
}

/** Generic single-table module: map each primary-table row.
    FK-marked fields — and any field an ontology edge joins on
    (e.g. deal.owner → member) — resolve to the target module PK. */
function mapRow(node, tableId, src) {
  const row = {};
  for (const field of node.schema) {
    const col = mappedColumn(node, field.name, tableId);
    let val = src[col] ?? '';
    if (field.key !== 'PK' && (field.key === 'FK' || fkEdge(node, field.name))) {
      val = resolveFk(node, field.name, val);
    }
    row[field.name] = val;

  }
  return row;
}


/* Stitched / union modules (hand-built) */
const SPECIAL = {
  customer() {
    const rows = [];
    const byName = new Map();
    for (const a of rowsOf('crm_accounts')) {
      const row = {
        customer_id: a.Id, customer_name: a['Account Name'], industry: a.Industry,
        country: a['Billing Country'], website: a.Website, annual_revenue: a['Annual Revenue'],
      };
      rows.push(row); byName.set(row.customer_name, row);
    }
    for (const h of rowsOf('helpdesk_accounts')) {
      if (h['CRM ID'] && rows.some((r) => r.customer_id === h['CRM ID'])) {
        ALIASES.customer.set(h.ID, h['CRM ID']);
        continue;
      }
      if (byName.has(h['Account Name'])) {
        ALIASES.customer.set(h.ID, byName.get(h['Account Name']).customer_id);
        continue;
      }
      const row = {
        customer_id: h.ID, customer_name: h['Account Name'], industry: '',
        country: h.Country, website: h.Website, annual_revenue: '',
      };
      rows.push(row); byName.set(row.customer_name, row);
    }
    for (const c of rowsOf('pm_client_company')) {
      if (byName.has(c['Client Name'])) {
        ALIASES.customer.set(c['Client ID'], byName.get(c['Client Name']).customer_id);
        continue;
      }
      rows.push({
        customer_id: c['Client ID'], customer_name: c['Client Name'], industry: '',
        country: c.Country, website: c['Web Address'], annual_revenue: '',
      });
    }
    return rows;
  },

  contact() {
    const customer = buildModule('customer');
    const rows = [];
    const byCrmId = new Set();
    for (const ct of rowsOf('crm_contacts')) {
      const cust = customer.rows.find((r) => r.customer_name === ct['Account Name']);
      rows.push({
        contact_id: ct.Id, full_name: ct['Full Name'], email: ct.Email,
        phone: ct.Phone, customer_id: cust?.customer_id ?? '',
      });
      byCrmId.add(ct.Id);
    }
    for (const h of rowsOf('helpdesk_contacts')) {
      if (h['CRM ID'] && byCrmId.has(h['CRM ID'])) {
        ALIASES.contact.set(h.ID, h['CRM ID']);
        continue;
      }
      const custId = ALIASES.customer.get(h['Account ID']) ?? h['Account ID'];
      const cust = customer.rows.find((r) => r.customer_id === custId);
      rows.push({
        contact_id: h.ID, full_name: h['Full Name'], email: h.Email,
        phone: h.Phone, customer_id: cust?.customer_id ?? '',
      });
    }
    return rows;
  },

  member() {
    const rows = [];
    for (const u of rowsOf('crm_users')) {
      rows.push({ member_id: u.Id, member_name: u['Full Name'], email: u.Email, role: u.Role, status: u.Status });
    }
    for (const a of rowsOf('helpdesk_agents')) {
      rows.push({ member_id: a.ID, member_name: a.Name, email: a.Email, role: 'Support Agent', status: a.Status });
    }
    for (const u of rowsOf('pm_users')) {
      rows.push({ member_id: u.ZUID, member_name: u['User Name'], email: u['User Email'], role: u.Role, status: u.Status });
    }
    return rows;
  },

  product() {
    const rows = [];
    const byCode = new Map(); /* Product Code → product_id */
    for (const p of rowsOf('crm_products')) {
      rows.push({
        product_id: p.Id, product_name: p['Product Name'], product_code: p['Product Code'],
        category: p['Product Category'], unit_price: p['Unit Price'], active: p['Product Active'],
      });
      byCode.set(p['Product Code'], p.Id);
    }
    for (const p of rowsOf('helpdesk_products')) {
      if (byCode.has(p['Product Code'])) {
        ALIASES.product.set(p.ID, byCode.get(p['Product Code']));
        continue;
      }
      rows.push({
        product_id: p.ID, product_name: p['Product Name'], product_code: p['Product Code'],
        category: p['Product Category'], unit_price: p['Unit Price'], active: 'true',
      });
      byCode.set(p['Product Code'], p.ID);
    }
    return rows;
  },

  invoice() {
    const node = nodeById.invoice;
    const rows = rowsOf('crm_invoices').map((r) => mapRow(node, 'crm_invoices', r));
    for (const p of rowsOf('pm_invoices')) {
      rows.push({
        invoice_id: p['Invoice ID'], invoice_number: p['Invoice ID'], status: 'Sent',
        invoice_date: '', due_date: '', grand_total: p['Invoice Amount'],
        deal_id: '', customer_id: '',
      });
    }
    return rows;
  },

  timesheet() {
    const node = nodeById.timesheet;
    const rows = rowsOf('pm_timesheets').map((r) => mapRow(node, 'pm_timesheets', r));
    for (const h of rowsOf('helpdesk_time_entry')) {
      rows.push({
        timesheet_id: h.ID, date: (h['Executed Time'] || '').split(' ')[0],
        hours: (Number(h['Seconds Spent']) / 3600).toFixed(1), status: 'Approved',
        task_id: '', member_id: h['Agent Id'], cost: h['Total Cost'],
      });
    }
    return rows;
  },

  activity() {
    const node = nodeById.activity;
    const rows = [];
    for (const t of rowsOf('crm_tasks')) {
      rows.push({
        activity_id: t.Id, subject: t.Subject, activity_type: 'Task', due_date: t['Due Date'],
        status: t.Status,
        contact_id: resolveFk(node, 'contact_id', t['Contact Name']),
        owner: resolveFk(node, 'owner', t['Task Owner']),
      });
    }
    for (const m of rowsOf('crm_meetings')) {
      rows.push({
        activity_id: m.Id, subject: m.Title, activity_type: 'Meeting',
        due_date: (m.From || '').split(' ')[0], status: '',
        contact_id: resolveFk(node, 'contact_id', m['Contact Name']),
        owner: resolveFk(node, 'owner', m.Host),
      });
    }
    for (const cl of rowsOf('crm_calls')) {
      rows.push({
        activity_id: cl.Id, subject: cl.Subject, activity_type: 'Call',
        due_date: (cl['Call Start Time'] || '').split(' ')[0], status: cl['Call Status'],
        contact_id: resolveFk(node, 'contact_id', cl['Contact Name']),
        owner: resolveFk(node, 'owner', cl['Call Owner']),
      });
    }
    return rows;
  },
};

function buildModule(nodeId) {
  if (modules[nodeId]) return modules[nodeId];
  const node = nodeById[nodeId];
  if (!node) throw new Error(`Unknown node ${nodeId}`);
  const rows = SPECIAL[nodeId]
    ? SPECIAL[nodeId]()
    : rowsOf(node.table).map((r) => mapRow(node, node.table, r));
  modules[nodeId] = { node, rows };
  return modules[nodeId];
}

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

let tableCount = 0;
for (const [tableId, { schema, rows }] of Object.entries(tables)) {
  const columns = schema.columns.map((c) => c.name);
  for (const row of rows) {
    for (const c of columns) {
      if (row[c] === undefined) throw new Error(`${tableId}: missing column ${c}`);
    }
  }
  writeCsv(join(ROWS_DIR, `${tableId}.csv`), columns, rows);
  tableCount++;
}

let moduleCount = 0;
for (const node of ontology.nodes) {
  /* fp_* (FinePick) nodes build from FinePick raw tables, which this
     script doesn't generate — generate-finepick-data.mjs writes their
     module CSVs right after this script runs. (fp_customer /
     fp_support_ticket sit on crm_contacts / helpdesk_tickets, so the
     explicit prefix skip — not the missing-table check — excludes
     them here.) */
  if (node.id.startsWith('fp_') || (!SPECIAL[node.id] && !tables[node.table])) continue;
  const { rows } = buildModule(node.id);
  writeCsv(join(MODULES_DIR, `${node.id}.csv`), node.schema.map((f) => f.name), rows);
  moduleCount++;
}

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

console.log(`✔ ${tableCount} source tables → data/rows/`);
console.log(`✔ ${moduleCount} ontology modules → data/rows/modules/`);
console.log(`  FK check: ${orphanTotal} orphan(s) across ${chainCount} source lookup chains (full audit: npm run verify:data)`);
