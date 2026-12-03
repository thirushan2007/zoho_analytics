/* ============================================================
   org-settings.js — Organization Settings (ZA design-system)
   ============================================================ */

import { icon } from '../js/icons.js';
import { button } from '../js/components/button.js';
import {
  table,
  tableTh,
  tableCellText,
  tableCellControl,
  TABLE_HELP_ICON,
} from '../js/components/table.js';
import { note } from '../js/components/note.js';
import { sidePane, initSidePane } from '../js/components/side-pane.js';
import { tabs, initTabs } from '../js/components/tabs.js';
import { searchField, selectField, textField, CHEVRON } from '../js/components/input.js';
import { checkbox } from '../js/components/checkbox.js';
import { radio } from '../js/components/radio.js';
import { toggle } from '../js/components/toggle.js';
import { link } from '../js/components/link.js';
import { createDropdownMenu } from '../js/components/popup-menu.js';
import { createDialog } from '../js/components/dialog.js';
import { createAlertDialog } from '../js/components/alert.js';
import { rightPane, createRightPane, setRightPaneOpen } from '../js/components/right-pane.js';
import { bindFocusTrap, focusFirst, restoreFocus } from '../js/components/a11y.js';
import { showNotification } from '../js/components/notification.js';
import { status } from '../js/components/status.js';
import { widget } from '../js/components/widget.js';
import { tokenField, initTokenField } from '../js/components/token-field.js';
import {
  contactsListMarkup,
  initContactsList,
  DEFAULT_CONTACTS,
} from '../js/pages/explorer/contacts-list.js';

const PICK_USERS_SECTIONS = [
  { id: 'zoho', label: 'Zoho Contacts', open: true, showRefresh: true },
  { id: 'google', label: 'Google Contacts', open: false },
  { id: 'o365', label: 'Office 365 Contacts', open: false },
];

const PICK_USERS_CONTACTS = {
  zoho: [
    ...DEFAULT_CONTACTS.zoho,
    ...DEFAULT_CONTACTS.shared.map((c, i) => ({
      ...c,
      id: `pick-zoho-${i + 1}`,
    })),
  ],
  google: DEFAULT_CONTACTS.google.slice(0, 0),
  o365: DEFAULT_CONTACTS.o365.slice(0, 0),
};

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const ROLE_META = {
  'Account Admin': { icon: 'ZR-adminUser', mod: 'account-admin' },
  'Organization Admin': { icon: 'ZR-orgUser', mod: 'org-admin' },
  User: { icon: 'ZR-user', mod: 'user' },
};

const CHANGE_ROLE_OPTIONS = [
  'Organization Admin',
  'Workspace Admin',
  'Viewer',
  'User',
  'Custom Role',
];

const ADD_USER_ROLES = [
  'User',
  'Viewer',
  'Workspace Admin',
  'Organization Admin',
];

const ORG = {
  username: 'verginjerome.j',
  displayName: 'Jerome',
  email: 'verginjerome.j@zohocorp.com',
  phone: '9952924282',
  avatar: 'images/za-ds/profile-avatar.png',
  country: 'India',
  timezone: '( GMT +05:30 ) India Standard Time (Asia/Kolkata)',
  language: 'English',
};

const PLAN = {
  name: 'Enterprise Plan',
  addOns: '-',
  createdOn: '16 Sep 2025',
  usage: [
    ['1', 'Users', '50', '14', '36', '-'],
    ['2', 'Viewers', '0', '0', '0', '-'],
    ['3', 'Workspaces', 'Unlimited', '4', 'Unlimited', '-'],
    ['4', 'Active rows', '50000000', '107941', '49892059', '-'],
    ['5', 'DataPrep Rows Processed', '10000000( per month ) *', '0', '10000000', '-'],
    ['6', 'Query Tables', '500', '1', '499', '-'],
    ['7', 'Archived Rows', '5000000', '0', '5000000', '-'],
    ['8', 'Scheduled Imports', 'Unlimited', '1', 'Unlimited', '-'],
    ['9', 'Scheduled Emails', '100', '2', '98', '-'],
    ['10', 'API Units', '100000( per day ) *', '0.0', '100000.0', '-'],
    ['11', 'Scheduled Alerts', '100', '5', '95', '-'],
    ['12', 'Scheduled Snapshots', 'Unlimited', '0', 'Unlimited', '-'],
    ['13', 'Scheduled Archives', '75', '0', '75', '-'],
    ['14', 'Orgs Allowed in Finance Multiorg Import', '100', '0', '100', '-'],
    ['15', 'Private Links', '100', '0', '100', '-'],
    ['16', 'Code Studio', '0', '0', '0', 'Free Credits : 500'],
    ['17', 'AutoML', '0', '0', '0', 'Free Credits : 468'],
    ['18', 'Actions by Zoho Flow', '1000', '0', '1000', '-'],
  ],
  features: [
    'Rebranding',
    'Multiple Workspace Admins',
    'Backup and Restore',
  ],
};

const USERS = [
  { name: 'Vergin Jerome Joseph', email: 'verginjerome.j@zohocorp.com', role: 'Account Admin', status: 'Active', accountAdmin: true },
  { name: 'Jude Martin A', email: 'judemartin@zohocorp.com', role: 'Organization Admin', status: 'Active' },
  { name: 'Agals', email: 'agalya.b@zohocorp.com', role: 'User', status: 'Active' },
  { name: 'Angeline Rose T A', email: 'angelinerose.t@zohocorp.com', role: 'User', status: 'Active' },
  { name: 'Bala', email: 'balamurugan.sm@zohocorp.com', role: 'User', status: 'Active' },
  { name: 'Daniel Joseph', email: 'daniel.joseph@zohocorp.com', role: 'User', status: 'Active' },
  { name: 'Dinesh P', email: 'dinesh.pm@zohocorp.com', role: 'User', status: 'Active' },
  { name: 'Jeffson Anand', email: 'jeffson.anand@zohocorp.com', role: 'User', status: 'Active' },
  { name: 'John Mj', email: 'john.mj@zohocorp.com', role: 'User', status: 'Active' },
  { name: 'Keerthana Sekar', email: 'keerthanasekar.s@zohocorp.com', role: 'User', status: 'Active' },
];

const USERS_TOTAL = 13;

const ACCESS_OPTIONS = [
  { id: 'dashboards', label: 'All Dashboards' },
  { id: 'reports', label: 'All Reports And Dashboards' },
  { id: 'data', label: 'All Data, Reports And Dashboards' },
];

const CREATE_PERMS = [
  { id: 'createDashboards', label: 'Create Dashboards' },
  { id: 'createReports', label: 'Create Reports' },
  { id: 'createTable', label: 'Create Table / Import Data' },
  { id: 'createQueryTable', label: 'Create Query Table' },
  { id: 'createFolder', label: 'Create Folder' },
  { id: 'createFormula', label: 'Formula Column / Aggregate Formula / Bucket Column' },
];

const DATA_PERMS = [
  { id: 'addRow', label: 'Add Row' },
  { id: 'deleteRow', label: 'Delete Row' },
  { id: 'modifyRow', label: 'Modify Row' },
  { id: 'deleteAll', label: 'Delete All Records' },
  { id: 'importAppend', label: 'Import (Append)' },
  { id: 'importAddUpdate', label: 'Import (Add or Update)' },
  { id: 'importDeleteAdd', label: 'Import (Delete All and Add)' },
  { id: 'importDeleteUpdateAdd', label: 'Import (Delete Update and Add)' },
  { id: 'dataArchives', label: 'Data Archives' },
];

const DESIGN_PERMS = [
  { id: 'designModify', label: 'Design / Modify Views' },
];

/** @type {Array<{id:string,name:string,accessType:string,permissions:Record<string,boolean>}>} */
let ROLES = [
  {
    id: 'role-testing',
    name: 'testing',
    accessType: 'dashboards',
    permissions: { read: true, insight: true },
  },
];

function rolePermissionsSummary(role) {
  const access = ACCESS_OPTIONS.find((o) => o.id === role.accessType)?.label;
  const parts = [];
  if (access) parts.push(access);
  if (role.permissions?.read !== false) parts.push('Read Access');
  if (role.permissions?.insight) parts.push('Zia Insights');
  CREATE_PERMS.forEach((p) => {
    if (role.permissions?.[p.id]) parts.push(p.label);
  });
  DATA_PERMS.forEach((p) => {
    if (role.permissions?.[p.id]) parts.push(p.label);
  });
  DESIGN_PERMS.forEach((p) => {
    if (role.permissions?.[p.id]) parts.push(p.label);
  });
  return parts.join(', ') || '—';
}

const NAV_SECTIONS = [
  {
    id: 'general',
    label: 'General',
    expanded: true,
    items: [
      { id: 'org-details', label: 'Organization Details', selected: true },
      { id: 'plan', label: 'Plan Details' },
      { id: 'users', label: 'Manage Users' },
      { id: 'roles', label: 'Manage Roles' },
    ],
  },
  {
    id: 'controls',
    label: 'Controls / Configurations',
    expanded: false,
    items: [
      { id: 'logo-rebrand', label: 'Logo Rebrand' },
      { id: 'feature-controls', label: 'Feature Controls' },
      { id: 'security-controls', label: 'Security Controls' },
      { id: 'genai', label: 'GenAI Configuration' },
      { id: 'notifications', label: 'Notifications' },
      { id: 'email-delivery', label: 'Email Delivery' },
      { id: 'portal', label: 'Portal' },
      { id: 'third-party-apps', label: 'Manage Third Party Apps' },
    ],
  },
  {
    id: 'data-admin',
    label: 'Data Administration',
    expanded: false,
    items: [
      { id: 'audit-logs', label: 'Audit Logs' },
      { id: 'databridge', label: 'Databridge' },
      { id: 'backup-restore', label: 'Backup and Restore' },
      { id: 'migration', label: 'Migration' },
      { id: 'linked-workspaces', label: 'Linked Workspaces' },
      { id: 'deployment', label: 'Deployment Management' },
      { id: 'system-tags', label: 'System Tags' },
    ],
  },
  { id: 'directory', label: 'Zoho Directory', expanded: false, items: [] },
  { id: 'extensions', label: 'Custom Extensions', expanded: false, items: [] },
];

const SECTION_TITLES = {
  'org-details': 'Organization Details',
  plan: 'Plan Details',
  users: 'Manage Users',
  roles: 'Manage Roles',
  'logo-rebrand': 'Logo Rebrand',
  'feature-controls': 'Feature Controls',
  'security-controls': 'Security Controls',
  genai: 'GenAI Configuration',
  notifications: 'Notifications',
  'email-delivery': 'Email Settings',
  portal: 'Portal',
  'third-party-apps': 'Manage Third Party Apps',
  'audit-logs': 'Audit Logs',
  databridge: 'Databridge',
  'backup-restore': 'Backup and Restore',
  migration: 'Migration',
  'linked-workspaces': 'Linked Workspaces',
  deployment: 'Deployment Management',
  'system-tags': 'System Tags',
  directory: 'Zoho Directory',
  extensions: 'Custom Extensions',
};

const REAL_PANELS = new Set([
  'org-details',
  'plan',
  'users',
  'roles',
  'logo-rebrand',
  'feature-controls',
  'security-controls',
  'genai',
  'notifications',
  'email-delivery',
  'portal',
  'third-party-apps',
  'audit-logs',
]);

const NOTIF_ROW_THRESHOLDS = ['75 %', '80 %', '85 %', '90 %', '95 %'];

/* Shared LLM options for Agent / AI Capability parent rows (PM GenAI prototype). */
const GENAI_LLM_OPTIONS = [
  'Claude (Anthropic)',
  'GPT-4o (OpenAI)',
  'Zoho LLM',
  'Gemini (Google)',
];

/*
 * Agents & Capabilities — parent groups reuse LIVE accordion/skill-row language.
 * Child labels/descriptions taken from PM prototype only.
 */
const GENAI_AGENT_GROUPS = [
  {
    id: 'data-agent',
    title: 'Data Agent',
    open: true,
    checked: false,
    llm: 'Claude (Anthropic)',
    skills: [
      {
        id: 'descriptive-analysis',
        label: 'Descriptive Analysis',
        desc: 'Surface key trends, patterns, and outliers from your data. Generate natural language summaries and actionable insights.',
        checked: false,
      },
      {
        id: 'diagnostic-analysis',
        label: 'Diagnostic Analysis',
        desc: 'Diagnose performance issues and anomalies in your data. Identify root causes and contributing factors.',
        checked: false,
      },
    ],
  },
  {
    id: 'modeling-agent',
    title: 'Modeling Agent',
    open: false,
    checked: false,
    llm: 'Claude (Anthropic)',
    skills: [
      {
        id: 'formula-agent',
        label: 'Formula Agent',
        desc: 'Build and troubleshoot formulas using plain language. Get intelligent suggestions for calculations, aggregations, and expressions.',
        checked: false,
      },
      {
        id: 'sql-agent',
        label: 'SQL Agent',
        desc: 'Generate, optimize, and explain SQL queries. Understand your schema and write efficient data retrieval logic.',
        checked: false,
      },
    ],
  },
  {
    id: 'viz-agent',
    title: 'Viz Agent',
    open: false,
    checked: false,
    llm: 'Claude (Anthropic)',
    skills: [
      {
        id: 'dashboard-agent',
        label: 'Dashboard Agent',
        desc: 'Build, design, and manage dashboards through natural language. Create layouts, add widgets, and customize visual elements without manual configuration.',
        checked: false,
      },
      {
        id: 'slideshow-agent',
        label: 'Slideshow Agent',
        desc: 'Create and manage presentation slideshows from your data. Generate slides, structure narratives, and deliver data stories ready for sharing.',
        checked: false,
      },
    ],
  },
  {
    id: 'data-prep-agent',
    title: 'Data Prep Agent',
    open: false,
    checked: false,
    llm: 'Claude (Anthropic)',
    skills: [
      {
        id: 'pipeline-creation-agent',
        label: 'Pipeline Creation Agent',
        desc: 'Build and manage data pipelines with automated scheduling. Configure source connectors and workflow orchestration.',
        checked: false,
      },
      {
        id: 'data-preparation-agent',
        label: 'Data Preparation Agent',
        desc: 'Clean, transform, and prepare raw data for analysis. Handle type conversions, deduplication, and normalization.',
        checked: false,
      },
    ],
  },
  {
    id: 'coding-agent',
    title: 'Coding Agent',
    open: false,
    checked: false,
    llm: 'Claude (Anthropic)',
    skills: [
      {
        id: 'code-suggestion-agent',
        label: 'Code Suggestion Agent',
        desc: 'Get intelligent code suggestions, completions, and snippet generation tailored to your analytics workflows.',
        checked: false,
      },
      {
        id: 'code-review-agent',
        label: 'Code Review Agent',
        desc: 'Automated code review with bug detection and security analysis. Identify potential issues before deployment.',
        checked: false,
      },
      {
        id: 'debug-assistant-agent',
        label: 'Debug Assistant Agent',
        desc: 'Debug errors and analyze stack traces. Get step-by-step guidance to resolve issues in your code.',
        checked: false,
      },
    ],
  },
];

const GENAI_CAPABILITY_GROUPS = [
  {
    id: 'zia-insights',
    title: 'Zia Insights',
    open: false,
    checked: false,
    llm: 'Zoho LLM',
    skills: [
      {
        id: 'zia-descriptive',
        label: 'Descriptive',
        desc: 'Surface key trends, patterns, and outliers. Generate natural language summaries for your dashboards.',
        checked: false,
      },
      {
        id: 'zia-diagnostic',
        label: 'Diagnostic',
        desc: 'Diagnose anomalies and identify root causes behind metric changes.',
        checked: false,
      },
      {
        id: 'zia-recommendation',
        label: 'Recommendation',
        desc: 'Suggest next-best actions and insights based on usage and data patterns.',
        checked: false,
      },
    ],
  },
];

/* AI Capabilities — checkbox + shared LLM on the right (no accordion children). */
const GENAI_CAPABILITY_CHECKS = [
  { id: 'deep-research', label: 'Deep Research', checked: false, llm: 'Claude (Anthropic)' },
  { id: 'auto-analysis', label: 'Auto Analysis', checked: false, llm: 'Zoho LLM' },
  { id: 'custom-agent', label: 'Custom Agent', checked: false, llm: 'Claude (Anthropic)' },
];

/*
 * v4 — PM flat content (each agent separate) + v3 chrome (parent check, expand → desc + tags).
 * No nested child checkboxes.
 */
const GENAI_V4_AGENTS = [
  {
    id: 'data-analysis-agent',
    title: 'Data Analysis Agent',
    open: true,
    checked: false,
    llm: 'Claude (Anthropic)',
    desc: 'Surface key trends, patterns, and outliers from your data. Diagnose performance issues, identify root causes, and generate actionable insights.',
    tags: ['Descriptive Analysis', 'Diagnostic'],
    skills: [],
  },
  {
    id: 'sql-agent',
    title: 'SQL Agent',
    open: false,
    checked: false,
    llm: 'Claude (Anthropic)',
    desc: 'Generate, optimize, and explain SQL queries. Understand your schema and write efficient data retrieval logic.',
    tags: ['Suggestion', 'Explanation', 'Optimization'],
    skills: [],
  },
  {
    id: 'formula-agent',
    title: 'Formula Agent',
    open: false,
    checked: false,
    llm: 'Claude (Anthropic)',
    desc: 'Build and troubleshoot formulas using plain language. Get intelligent suggestions for calculations, aggregations, and expressions.',
    tags: ['Suggestion'],
    skills: [],
  },
  {
    id: 'coding-agent',
    title: 'Coding Agent',
    open: false,
    checked: false,
    llm: 'Claude (Anthropic)',
    desc: 'Get intelligent code suggestions, completions, and review tailored to your analytics workflows.',
    tags: ['Suggestion', 'Explanation', 'Optimization'],
    skills: [],
  },
  {
    id: 'slideshow-agent',
    title: 'Slideshow Agent',
    open: false,
    checked: false,
    llm: 'Claude (Anthropic)',
    desc: 'Create and manage presentation slideshows from your data. Generate slides, structure narratives, and deliver data stories ready for sharing.',
    tags: ['Slideshow Creation', 'Editing'],
    skills: [],
  },
  {
    id: 'viz-agent',
    title: 'Viz Agent',
    open: false,
    checked: false,
    llm: 'Claude (Anthropic)',
    desc: 'Build, design, and manage dashboards and reports through natural language. Create layouts, add widgets, and customize visual elements.',
    tags: ['Widget Creation', 'Dashboard Creation', 'Report Creation'],
    skills: [],
  },
  {
    id: 'data-prep-agent',
    title: 'Data Prep Agent',
    open: false,
    checked: false,
    llm: 'Claude (Anthropic)',
    desc: 'Clean, transform, and prepare raw data for analysis. Build and manage data pipelines with automated scheduling.',
    tags: ['Data Preparation', 'Pipeline Creation'],
    skills: [],
  },
];

const GENAI_V4_CAPABILITY_GROUPS = [
  {
    id: 'zia-insights',
    title: 'Zia Insights',
    open: false,
    checked: false,
    llm: 'Zoho LLM',
    skills: [],
    details: [
      {
        label: 'Descriptive',
        desc: 'Surface key trends, patterns, and outliers. Generate natural language summaries for your dashboards.',
        tags: ['Trend Analysis', 'Summary Generation'],
      },
      {
        label: 'Diagnostic',
        desc: 'Diagnose anomalies and identify root causes behind metric changes.',
        tags: ['Root Cause', 'Anomaly Detection'],
      },
      {
        label: 'Recommendation',
        desc: 'Suggest next-best actions and insights based on usage and data patterns.',
        tags: ['Action Suggestions', 'Pattern Insights'],
      },
    ],
  },
];

const GENAI_V4_CAPABILITY_CHECKS = [
  { id: 'deep-research', label: 'Deep Research', checked: false, llm: 'Claude (Anthropic)' },
  { id: 'auto-analysis', label: 'Auto Analysis', checked: false, llm: 'Zoho LLM' },
  { id: 'custom-agent', label: 'Custom Agent', checked: false, llm: 'Claude (Anthropic)' },
];

function genaiActiveAgentGroups() {
  return genaiIsFlatPmVariant() ? GENAI_V4_AGENTS : GENAI_AGENT_GROUPS;
}

function genaiActiveCapabilityGroups() {
  return genaiIsFlatPmVariant() ? GENAI_V4_CAPABILITY_GROUPS : GENAI_CAPABILITY_GROUPS;
}

function genaiActiveCapabilityChecks() {
  return genaiIsFlatPmVariant() ? GENAI_V4_CAPABILITY_CHECKS : GENAI_CAPABILITY_CHECKS;
}

/** Flat list of all accordion groups (Agents + expandable AI Capabilities). */
function genaiAllCapabilityGroups() {
  return [...genaiActiveAgentGroups(), ...genaiActiveCapabilityGroups()];
}

/** Accordion group or checkbox-only capability that owns an LLM select. */
function genaiLlmOwnerById(id) {
  return genaiAllCapabilityGroups().find((g) => g.id === id)
    || genaiActiveCapabilityChecks().find((c) => c.id === id);
}

/** `#/org-settings/gen-ai` (+ /v2–v7) — GenAI deep link; legacy `/org-settings/vN` still detected. */
const OS_PANEL_SESSION_KEY = 'za-os-panel';
const OS_GENAI_VARIANT_KEY = 'za-os-genai-variant';

function isOrgSettingsGenAiHash() {
  return /#\/org-settings\/gen-ai(?:\/v[2-7])?(?:\?|$)/.test(location.hash);
}

function genaiVariant() {
  const h = location.hash;
  if (/#\/org-settings\/(?:gen-ai\/)?v7\b/.test(h)) return 'v7';
  if (/#\/org-settings\/(?:gen-ai\/)?v6\b/.test(h)) return 'v6';
  if (/#\/org-settings\/(?:gen-ai\/)?v5\b/.test(h)) return 'v5';
  if (/#\/org-settings\/(?:gen-ai\/)?v4\b/.test(h)) return 'v4';
  if (/#\/org-settings\/(?:gen-ai\/)?v3\b/.test(h)) return 'v3';
  if (/#\/org-settings\/(?:gen-ai\/)?v2\b/.test(h)) return 'v2';
  return 'v1';
}

/** v4 layout (flat agents + tags); v5–v7 are duplicates for further iteration. */
function genaiIsFlatPmVariant() {
  const v = genaiVariant();
  return v === 'v4' || v === 'v5' || v === 'v6' || v === 'v7';
}

function orgSettingsGenAiPath(variant) {
  const v = variant || sessionStorage.getItem(OS_GENAI_VARIANT_KEY) || genaiVariant();
  return v === 'v1' ? '/org-settings/gen-ai' : `/org-settings/gen-ai/${v}`;
}

function genaiHasParentCheck() {
  const v = genaiVariant();
  return v === 'v2' || v === 'v3' || v === 'v4' || v === 'v5' || v === 'v6' || v === 'v7';
}

function syncSideNavSelection(root, panelId) {
  const pane = root.querySelector('.za-side-pane');
  if (!pane) return;
  pane.querySelectorAll('.za-side-pane__item.is-selected').forEach((el) => {
    el.classList.remove('is-selected');
    el.setAttribute('aria-current', 'false');
  });
  const item = pane.querySelector(`[data-side-pane-item="${CSS.escape(panelId)}"]`);
  if (!item) return;
  item.classList.add('is-selected');
  item.setAttribute('aria-current', 'page');
  const section = item.closest('.za-side-pane__section');
  if (section?.classList.contains('is-collapsed')) {
    section.classList.remove('is-collapsed');
    section.classList.add('is-expanded');
    section.querySelector('[data-side-pane-toggle]')?.setAttribute('aria-expanded', 'true');
    const itemsEl = section.querySelector('.za-side-pane__items');
    if (itemsEl) itemsEl.hidden = false;
  }
}

const GENAI_VENDORS = [
  {
    id: 'openai',
    name: 'OpenAI',
    llm: 'GPT-4o (OpenAI)',
    tokens: '575.8K',
    creditsUsed: '7.0K',
    mode: 'BYOK',
    status: 'Enabled',
    action: 'Edit Configuration',
    initials: 'OA',
    /* Live: #logo-ChatGPT */
    logoIcon: 'logo-ChatGPT',
  },
  {
    id: 'zoho',
    name: 'Zoho LLM',
    llm: 'Zoho LLM',
    tokens: '87.1K',
    creditsUsed: '5.0K',
    mode: 'ZKS',
    status: 'Enabled',
    action: 'Edit Configuration',
    initials: 'ZL',
    /* Live: #ZR-zia */
    logoIcon: 'ZR-zia',
  },
  {
    id: 'anthropic',
    name: 'Anthropic',
    llm: 'Claude (Anthropic)',
    tokens: '106.2K',
    creditsUsed: '420',
    mode: 'ZKS',
    status: 'Enabled',
    action: 'Edit Configuration',
    initials: 'AN',
    logo: 'images/org-settings/vendor-anthropic.svg',
  },
  {
    id: 'google',
    name: 'Google',
    llm: 'Gemini (Google)',
    tokens: '6.1K',
    creditsUsed: '80',
    mode: 'ZKS',
    status: 'Enabled',
    action: 'Edit Configuration',
    initials: 'GO',
    logoIcon: 'logo-google',
  },
];

const GENAI_VENDOR_META = {
  openai: {
    desc: 'Connects with OpenAI to power GenAI skills that require your organization credentials.',
  },
  zoho: {
    desc: 'Connects with Zoho LLM to enable accurate, context-driven suggestions and insights',
  },
  anthropic: {
    desc: 'Connects with Anthropic Claude to power GenAI skills across agents and capabilities.',
  },
  google: {
    desc: 'Connects with Google Gemini to power GenAI skills across agents and capabilities.',
  },
};

/* Usage tab — ZKS consumed first; Zoho LLM Bonus only after ZKS is empty */
const GENAI_USAGE = {
  zks: {
    title: 'ZKS Credits',
    subtitle: 'External LLMs + Zoho LLM',
    remaining: 1500,
    total: 3000,
    used: 1500,
    cycle: 'Sep 1 - Sep 30, 2026',
    reset: 'Resets in 14 days',
  },
  bonus: {
    title: 'Zoho LLM Bonus',
    subtitle: 'Zoho LLM fallback · Free',
    remaining: 0,
    total: 30,
    used: 30,
    footnote:
      'Once your ZKS credits are exhausted, Zoho LLM can continue using these 30 bonus credits. External LLMs cannot use bonus credits.',
  },
  vendors: [
    { name: 'Zoho LLM', credits: 210, pct: 14 },
    { name: 'OpenAI', credits: 780, pct: 52 },
    { name: 'Anthropic', credits: 420, pct: 28 },
    { name: 'Google', credits: 80, pct: 5 },
  ],
  agents: [
    { name: 'Data Analysis Agent', sessions: 24, credits: '620', lastActive: '2 hrs ago' },
    { name: 'Viz Agent', sessions: 18, credits: '420', lastActive: '1 day ago' },
    { name: 'Coding Agent', sessions: 12, credits: '240', lastActive: '3 days ago' },
    { name: 'SQL Agent', sessions: 8, credits: '—', lastActive: '5 hrs ago' },
  ],
  note:
    'You receive 3,000 ZKS credits per month, usable by all AI vendors (External LLMs + Zoho LLM). Once ZKS credits are exhausted, Zoho LLM can fall back to 30 bonus credits (External LLMs cannot). Need more? Buy add-on credits anytime.',
};

/** Parse display counts like 575.8K / 1,280 / — → number */
function genaiParseCount(value) {
  if (value == null || value === '—' || value === '-') return 0;
  const s = String(value).replace(/,/g, '').trim();
  const m = s.match(/^([\d.]+)\s*([KMB])?$/i);
  if (!m) return Number(s) || 0;
  const n = parseFloat(m[1]);
  const u = (m[2] || '').toUpperCase();
  if (u === 'K') return Math.round(n * 1e3);
  if (u === 'M') return Math.round(n * 1e6);
  if (u === 'B') return Math.round(n * 1e9);
  return Math.round(n);
}

function genaiFormatCount(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return String(n);
}

/** Dashboard model from Auth vendors + Usage tab data (video: Token Consumption Dashboard). */
function genaiLogsDashboardModel() {
  const vendors = GENAI_VENDORS.map((v) => ({
    name: v.name,
    tokens: genaiParseCount(v.tokens),
  }));
  const totalTokens = vendors.reduce((sum, v) => sum + v.tokens, 0);
  const topVendor = vendors.slice().sort((a, b) => b.tokens - a.tokens)[0];

  const agents = GENAI_USAGE.agents.map((a) => ({
    name: a.name,
    sessions: a.sessions,
    credits: genaiParseCount(a.credits),
  }));
  const topFeature = agents.slice().sort((a, b) => b.credits - a.credits || b.sessions - a.sessions)[0];
  const totalSessions = agents.reduce((sum, a) => sum + a.sessions, 0);

  const usageVendors = GENAI_USAGE.vendors.map((v) => ({
    name: v.name,
    credits: v.credits,
    pct: v.pct,
  }));

  const months = ['Mar 2026', 'Apr 2026', 'May 2026', 'Jun 2026', 'Jul 2026', 'Aug 2026'];
  const trendSeries = agents.slice(0, 3).map((a, idx) => {
    const base = Math.max(2, a.sessions);
    return {
      name: a.name,
      points: months.map((_, i) => Math.max(1, Math.round(base * (0.45 + ((i + idx) % 4) * 0.2)))),
    };
  });

  const workspaces = [
    { name: 'Zoho SalesIQ Advanced Analytics', activity: totalSessions, tokens: Math.round(totalTokens * 0.42) },
    { name: 'Zoho Finance Plus', activity: Math.round(totalSessions * 0.7), tokens: Math.round(totalTokens * 0.28) },
    { name: 'CRM Sample Workspace', activity: Math.round(totalSessions * 0.45), tokens: Math.round(totalTokens * 0.18) },
    { name: 'Marketing Insights', activity: Math.round(totalSessions * 0.3), tokens: Math.round(totalTokens * 0.08) },
    { name: 'Ops Dashboard', activity: Math.round(totalSessions * 0.2), tokens: Math.round(totalTokens * 0.04) },
  ];

  const users = [
    { name: 'Vergin Jerome', activity: Math.round(totalSessions * 0.4), tokens: Math.round(totalTokens * 0.48) },
    { name: 'Jude Martin', activity: Math.round(totalSessions * 0.25), tokens: Math.round(totalTokens * 0.22) },
    { name: 'Agals', activity: Math.round(totalSessions * 0.18), tokens: Math.round(totalTokens * 0.15) },
    { name: 'Angeline Rose', activity: Math.round(totalSessions * 0.1), tokens: Math.round(totalTokens * 0.09) },
    { name: 'Bala', activity: Math.round(totalSessions * 0.07), tokens: Math.round(totalTokens * 0.06) },
  ];

  const ipDist = [
    { name: '103.109.xx.xx', pct: 38 },
    { name: '49.207.xx.xx', pct: 27 },
    { name: '122.165.xx.xx', pct: 19 },
    { name: 'Other', pct: 16 },
  ];

  return {
    tokenConsumption: totalTokens,
    usersCount: users.length,
    mostUsedFeature: topFeature?.name || '—',
    mostUsedVendor: topVendor?.name || '—',
    mostUsedWorkspace: workspaces[0].name,
    months,
    trendSeries,
    workspaces,
    users,
    featureDist: agents.map((a) => ({
      name: a.name,
      pct: totalSessions ? Math.round((a.sessions / totalSessions) * 100) : 0,
    })),
    vendorDist: usageVendors,
    ipDist,
    vendorOptions: vendors.map((v) => v.name),
  };
}

function genaiLogsBarChartSvg(rows, { valueKey = 'activity', valueKey2 = 'tokens', maxH = 120 } = {}) {
  const max = Math.max(1, ...rows.flatMap((r) => [r[valueKey] || 0, r[valueKey2] || 0]));
  const barW = 14;
  const groupW = 48;
  const width = Math.max(280, rows.length * groupW + 40);
  const height = maxH + 28;
  const bars = rows.map((r, i) => {
    const x = 24 + i * groupW;
    const h1 = Math.round(((r[valueKey] || 0) / max) * maxH);
    const h2 = Math.round(((r[valueKey2] || 0) / max) * maxH);
    return `
      <g transform="translate(${x},0)">
        <rect class="os-genai-logs-dash__bar os-genai-logs-dash__bar--a" x="0" y="${maxH - h1}" width="${barW}" height="${h1}" rx="2" />
        <rect class="os-genai-logs-dash__bar os-genai-logs-dash__bar--b" x="${barW + 4}" y="${maxH - h2}" width="${barW}" height="${h2}" rx="2" />
        <text class="os-genai-logs-dash__tick" x="${barW}" y="${maxH + 14}" text-anchor="middle">${esc(String(r.name).slice(0, 10))}</text>
      </g>`;
  }).join('');
  return `<svg class="os-genai-logs-dash__svg" viewBox="0 0 ${width} ${height}" role="img" aria-hidden="true">${bars}</svg>`;
}

function genaiLogsTrendSvg(model) {
  const w = 640;
  const h = 160;
  const pad = 24;
  const months = model.months;
  const series = model.trendSeries;
  const maxY = Math.max(1, ...series.flatMap((s) => s.points));
  const xAt = (i) => pad + (i * (w - pad * 2)) / Math.max(1, months.length - 1);
  const yAt = (v) => h - pad - ((v / maxY) * (h - pad * 2));
  const colors = [
    'var(--za-widget-orange-stroke)',
    'var(--za-widget-cornflower-stroke)',
    'var(--za-widget-teal-stroke)',
  ];
  const paths = series.map((s, si) => {
    const d = s.points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i)} ${yAt(p)}`).join(' ');
    const dots = s.points.map((p, i) =>
      `<circle cx="${xAt(i)}" cy="${yAt(p)}" r="3" fill="${colors[si % colors.length]}" />`).join('');
    return `<path d="${d}" fill="none" stroke="${colors[si % colors.length]}" stroke-width="2" />${dots}`;
  }).join('');
  const xLabels = months.map((m, i) =>
    `<text class="os-genai-logs-dash__tick" x="${xAt(i)}" y="${h - 6}" text-anchor="middle">${esc(m)}</text>`).join('');
  return `<svg class="os-genai-logs-dash__svg os-genai-logs-dash__svg--trend" viewBox="0 0 ${w} ${h}" role="img" aria-label="Feature usage trend">${paths}${xLabels}</svg>`;
}

function genaiLogsDistRows(items) {
  return items.map((item) => `
    <div class="os-genai-logs-dash__dist-row">
      <span class="os-genai-logs-dash__dist-name">${esc(item.name)}</span>
      <span class="os-genai-logs-dash__dist-val">${item.pct != null ? `${item.pct}%` : esc(String(item.credits ?? item.tokens ?? ''))}</span>
    </div>`).join('');
}

function genaiLogsDashboardHtml(model = genaiLogsDashboardModel()) {
  const vendorOpts = ['- Select -', ...model.vendorOptions].map((label, i) =>
    `<option value="${i === 0 ? '' : esc(label)}"${i === 0 ? ' selected' : ''}>${esc(label)}</option>`).join('');
  const kpis = [
    { label: 'Token Consumption', value: String(model.tokenConsumption) },
    { label: 'Users Count', value: String(model.usersCount) },
    { label: 'Most Used Feature By Token Consumption', value: model.mostUsedFeature },
    { label: 'Most Used AI Vendor By Token Consumption', value: model.mostUsedVendor },
    { label: 'Most Used Workspace By Token Consumption', value: model.mostUsedWorkspace },
  ];
  return `
    <div class="os-genai-logs-dash">
      <div class="os-genai-logs-dash__top">
        <div class="os-genai-logs-dash__brand">
          <span class="os-genai-logs-dash__brand-mark" aria-hidden="true">${icon('ZA-filter', { size: 18 })}</span>
          <div class="os-genai-logs-dash__brand-copy">
            <h3 class="os-genai-logs-dash__title">GenAI API Usage Dashboard</h3>
            <span class="os-genai-logs-dash__subtitle">Zoho Insights</span>
          </div>
        </div>
        <button type="button" class="za-btn za-btn--secondary os-genai-logs-dash__insights" data-os-genai-logs-insights>
          Insights
        </button>
      </div>

      <div class="os-genai-logs-dash__filters" role="group" aria-label="Dashboard filters">
        <label class="os-genai-logs-dash__filter">
          <span class="os-genai-logs-dash__filter-label">Period</span>
          <select class="os-genai-logs-dash__select" data-os-genai-logs-period aria-label="Period">
            <option selected>Last 30 Days</option>
            <option>Last 7 Days</option>
            <option>Last 90 Days</option>
          </select>
        </label>
        <label class="os-genai-logs-dash__filter">
          <span class="os-genai-logs-dash__filter-label">Performed By</span>
          <select class="os-genai-logs-dash__select" aria-label="Performed By">
            <option selected value="">- Select -</option>
            <option>Vergin Jerome</option>
            <option>Jude Martin</option>
          </select>
        </label>
        <label class="os-genai-logs-dash__filter">
          <span class="os-genai-logs-dash__filter-label">Workspace Name</span>
          <select class="os-genai-logs-dash__select" aria-label="Workspace Name">
            <option selected value="">- Select -</option>
            <option>Zoho SalesIQ Advanced Analytics</option>
            <option>Zoho Finance Plus</option>
          </select>
        </label>
        <label class="os-genai-logs-dash__filter">
          <span class="os-genai-logs-dash__filter-label">AI Vendor</span>
          <select class="os-genai-logs-dash__select" data-os-genai-logs-vendor aria-label="AI Vendor">
            ${vendorOpts}
          </select>
        </label>
        <button type="button" class="za-btn za-btn--secondary os-genai-logs-dash__reset" data-os-genai-logs-reset>
          Reset
        </button>
      </div>

      <div class="os-genai-logs-dash__kpis">
        ${kpis.map((k) => `
          <article class="os-genai-logs-dash__kpi">
            <p class="os-genai-logs-dash__kpi-value">${esc(k.value)}</p>
            <p class="os-genai-logs-dash__kpi-label">${esc(k.label)}</p>
          </article>`).join('')}
      </div>

      <section class="os-genai-logs-dash__panel os-genai-logs-dash__panel--trend" aria-labelledby="os-genai-logs-trend-title">
        <h4 class="os-genai-logs-dash__panel-title" id="os-genai-logs-trend-title">Feature Usage Trend</h4>
        ${genaiLogsTrendSvg(model)}
        <ul class="os-genai-logs-dash__legend">
          ${model.trendSeries.map((s, i) => `
            <li class="os-genai-logs-dash__legend-item os-genai-logs-dash__legend-item--${i}">
              ${esc(s.name)}
            </li>`).join('')}
        </ul>
      </section>

      <div class="os-genai-logs-dash__grid">
        <section class="os-genai-logs-dash__panel" aria-labelledby="os-genai-logs-ws-title">
          <h4 class="os-genai-logs-dash__panel-title" id="os-genai-logs-ws-title">Top 5 Workspaces By Activity Performed</h4>
          ${genaiLogsBarChartSvg(model.workspaces)}
        </section>
        <section class="os-genai-logs-dash__panel" aria-labelledby="os-genai-logs-users-title">
          <h4 class="os-genai-logs-dash__panel-title" id="os-genai-logs-users-title">Top 5 Users By Activity Performed &amp; Token Consumption</h4>
          ${genaiLogsBarChartSvg(model.users)}
        </section>
        <section class="os-genai-logs-dash__panel" aria-labelledby="os-genai-logs-feat-title">
          <h4 class="os-genai-logs-dash__panel-title" id="os-genai-logs-feat-title">Activities Distribution by Feature</h4>
          <div class="os-genai-logs-dash__dist">${genaiLogsDistRows(model.featureDist)}</div>
        </section>
        <section class="os-genai-logs-dash__panel" aria-labelledby="os-genai-logs-ip-title">
          <h4 class="os-genai-logs-dash__panel-title" id="os-genai-logs-ip-title">Activities Distribution by IP Address</h4>
          <div class="os-genai-logs-dash__dist">${genaiLogsDistRows(model.ipDist)}</div>
        </section>
      </div>

      <p class="os-genai-logs-dash__powered">Powered by Zoho Analytics</p>
    </div>`;
}

function createGenaiLogsDashboard() {
  document.querySelectorAll('.za-right-pane-backdrop:has(.os-genai-logs-pane)').forEach((el) => {
    el.remove();
  });

  const paneApi = createRightPane({
    title: 'Token Consumption Dashboard',
    showDescription: false,
    size: 'l',
    actions: [],
    cls: 'os-genai-logs-pane',
    body: genaiLogsDashboardHtml(),
  });

  const header = paneApi.paneEl?.querySelector('.za-right-pane__header');
  const closeBtn = header?.querySelector('.za-right-pane__close');
  if (header && closeBtn && !header.querySelector('[data-os-genai-logs-newtab]')) {
    const openTab = document.createElement('button');
    openTab.type = 'button';
    openTab.className = 'os-genai-logs-pane__newtab';
    openTab.setAttribute('aria-label', 'Open in new tab');
    openTab.setAttribute('data-os-genai-logs-newtab', '');
    openTab.innerHTML = icon('ZR-openNewTab', { size: 16 });
    header.insertBefore(openTab, closeBtn);
    openTab.addEventListener('click', () => {
      showNotification({
        variant: 'default',
        text: 'Open in new tab is not available in this prototype.',
        duration: 2500,
      });
    });
  }

  const bindDashActions = () => {
    paneApi.paneEl?.querySelector('[data-os-genai-logs-insights]')?.addEventListener('click', () => {
      showNotification({
        variant: 'default',
        text: 'Zia Insights is not available in this prototype.',
        duration: 2500,
      });
    });
    paneApi.paneEl?.querySelector('[data-os-genai-logs-reset]')?.addEventListener('click', () => {
      paneApi.paneEl?.querySelectorAll('.os-genai-logs-dash__select').forEach((sel) => {
        sel.selectedIndex = 0;
      });
      showNotification({
        variant: 'default',
        text: 'Filters reset.',
        duration: 2000,
      });
    });
  };

  bindDashActions();

  return {
    open: () => {
      const body = paneApi.paneEl?.querySelector('.za-right-pane__body');
      if (body) body.innerHTML = genaiLogsDashboardHtml();
      bindDashActions();
      paneApi.open();
    },
    close: () => paneApi.close(),
  };
}

/** Zoho inbuilt LLM needs no org auth banner; other vendors do until Enabled. */
function genaiNeedsExternalAuth() {
  return GENAI_VENDORS.some((v) => v.id !== 'zoho' && v.status !== 'Enabled');
}

const SC_ACCESS_COLS = [
  'Share Views',
  'Private Links',
  'Public Views',
  'Export Views',
  'Email Views',
];

const SC_ACCESS_WORKSPACES = [
  { name: 'Workspace - 2', perms: [true, true, true, true, true] },
  { name: 'Shopify Advanced Analytics', perms: [true, true, true, true, true] },
  { name: 'Super Store Sales', perms: [true, true, true, true, true] },
  { name: 'Workspace - 1', perms: [true, true, true, true, true] },
];

const SC_IP_WORKSPACES = [
  { name: 'Workspace - 2', applyAccount: 'Yes', ipRange: 'Not Configured', status: 'Enabled' },
  { name: 'Shopify Advanced Analytics', applyAccount: 'Yes', ipRange: 'Not Configured', status: 'Enabled' },
  { name: 'Super Store Sales', applyAccount: 'Yes', ipRange: 'Not Configured', status: 'Enabled' },
  { name: 'Workspace - 1', applyAccount: 'Yes', ipRange: 'Not Configured', status: 'Enabled' },
];

const DEFAULT_LOGO_URL = 'https://analytics.zoho.in';
const POWERED_BY_OPTIONS = [
  { id: 'none', label: 'None' },
  { id: 'zoho', label: 'Display Zoho Analytics Logo' },
  { id: 'custom', label: 'Display Your Own Logo' },
];

const LOGO_PROMO_CARDS = [
  {
    title: 'White-Label Portal',
    image: 'images/org-settings/promo-white-label.svg',
    desc: 'Deliver analytics on your own domain with fully branded UI customization.',
    bullets: [
      'Serve your analytics portal from your custom domain',
      'Tailor colors, fonts, and logos to match your brand',
      'Perfect for client-facing analytics experiences',
    ],
  },
  {
    title: 'Embedded Analytics',
    image: 'images/org-settings/promo-embedded.svg',
    desc: 'Bring powerful analytics into your app effortlessly, fully unbranded and deeply integrated.',
    bullets: [
      'Embed dashboards and reports via API, iframe, or SDK',
      'Support for SSO and fine-grained access permissions',
      'Fully responsive design tailored to your application',
    ],
  },
];

function editBtn(label) {
  return `
    <button type="button" class="za-btn za-btn--secondary os-edit-btn" aria-label="${label}">
      ${icon('ZA-edit', { size: 14 })}
    </button>`;
}

function sideNavHtml() {
  return sidePane({
    title: 'Organization Settings',
    showHeading: true,
    showSearch: true,
    searchPlaceholder: 'Search',
    searchId: 'os-side-pane-search',
    layout: 'tree',
    cls: 'za-side-pane--fill os-side-pane',
    sections: NAV_SECTIONS,
  });
}

function orgDetailsHtml() {
  const localeRows = [
    ['Country', ORG.country],
    ['Timezone', ORG.timezone],
    ['Language', ORG.language],
  ];

  return `
    <div class="os-details" data-os-panel="org-details">
      <div class="os-profile">
        <img class="os-profile__avatar" src="${ORG.avatar}" alt="" width="100" height="100" />
        <div class="os-profile__body">
          <div class="os-profile__name-row">
            <span class="os-profile__username">${ORG.username}</span>
            ${editBtn('Edit organization name')}
          </div>
          <p class="os-profile__display">${ORG.displayName}</p>
          <div class="os-profile__line">
            <span class="os-profile__ico" aria-hidden="true">${icon('ZR-mail', { size: 16 })}</span>
            <span class="os-profile__value">${ORG.email}</span>
            <button type="button" class="za-link">(Change Ownership)</button>
          </div>
          <div class="os-profile__line">
            <span class="os-profile__ico" aria-hidden="true">${icon('ZR-phone', { size: 16 })}</span>
            <span class="os-profile__value">${ORG.phone}</span>
          </div>
        </div>
      </div>

      <section class="os-locale" aria-labelledby="os-locale-title">
        <div class="os-locale__head">
          <h2 class="os-locale__title" id="os-locale-title">Locale Information</h2>
          ${editBtn('Edit locale information')}
        </div>
        ${table({
          cls: 'os-locale__table',
          html: `
            <div class="za-table__head">
              <div class="za-table__row" role="row">
                ${tableTh('Field', { help: false, className: 'os-locale__col--field' })}
                ${tableTh('Value', { help: false, className: 'os-locale__col--value' })}
              </div>
            </div>
            <div class="za-table__body">
              ${localeRows.map(([label, value]) => `
                <div class="za-table__row" role="row">
                  ${tableCellText({ title: label, className: 'os-locale__col--field' })}
                  ${tableCellText({ title: value, className: 'os-locale__col--value' })}
                </div>`).join('')}
            </div>`,
        })}
      </section>
    </div>`;
}

function managePlanBtn(cls = '') {
  return button({
    primary: true,
    label: 'Manage Your Plan',
    cls: cls ? `os-plan__manage ${cls}` : 'os-plan__manage',
    ariaLabel: 'Manage Your Plan',
  });
}

function planUsageTableHtml() {
  const headers = ['S.No', 'Particulars', 'Your Quota', 'Used', 'Remaining', 'Remarks'];
  const colClass = [
    'os-plan__col--sno',
    'os-plan__col--particular',
    'os-plan__col--quota',
    'os-plan__col--used',
    'os-plan__col--remaining',
    'os-plan__col--remarks',
  ];

  const head = `
    <div class="za-table__head">
      <div class="za-table__row" role="row">
        ${headers.map((label, i) => tableTh(label, {
          help: false,
          className: colClass[i],
        })).join('')}
      </div>
    </div>`;

  const rows = PLAN.usage.map((cells) => `
    <div class="za-table__row" role="row">
      ${cells.map((value, i) => tableCellText({
        title: value,
        className: colClass[i],
      })).join('')}
    </div>`).join('');

  return table({
    cls: 'os-plan__table',
    html: `${head}<div class="za-table__body">${rows}</div>`,
  });
}

function planDetailsHtml() {
  const features = PLAN.features.map((label) => `
    <span class="os-plan__feature">
      ${label} :
      <button type="button" class="za-link">Available in Plan</button>
    </span>`).join('');

  return `
    <div class="os-plan" data-os-panel="plan" hidden>
      <div class="os-plan__current">
        <h2 class="os-plan__section-title">Your Current Plan Details:</h2>
        ${managePlanBtn()}
      </div>

      <div class="os-plan__info" aria-label="Current plan summary">
        <p class="os-plan__info-line">
          Your Current Plan :
          <button type="button" class="za-link os-plan__plan-name">${PLAN.name}</button>
          &nbsp;( <button type="button" class="za-link">Details</button> )
        </p>
        <p class="os-plan__info-line">
          Add-Ons purchased:
          <span class="os-plan__value">${PLAN.addOns}</span>
        </p>
        <p class="os-plan__info-line">
          Account Created on:
          <span class="os-plan__value">${PLAN.createdOn}</span>
        </p>
      </div>

      <section class="os-plan__usage" aria-labelledby="os-plan-usage-title">
        <h2 class="os-plan__section-title" id="os-plan-usage-title">Your Plan Limit and Usage :</h2>
        <div class="os-plan__table-wrap">
          ${planUsageTableHtml()}
        </div>
        ${note({
          heading: false,
          icon: false,
          text: '* Day based on GMT',
          cls: 'os-plan__note',
        })}
      </section>

      <section class="os-plan__advanced" aria-labelledby="os-plan-adv-title">
        <h2 class="os-plan__section-title" id="os-plan-adv-title">Advanced Features:</h2>
        <div class="os-plan__features">
          ${features}
        </div>
        ${managePlanBtn('os-plan__manage--footer')}
      </section>
    </div>`;
}

function roleCellHtml(user) {
  const meta = ROLE_META[user.role] || ROLE_META.User;
  const changeRole = user.accountAdmin
    ? ''
    : link({ label: '(Change role)', cls: 'os-users__change-role os-users__row-action' });
  return tableCellControl(`
    <div class="os-users__role-block">
      <span class="os-users__role os-users__role--${meta.mod}">
        ${icon(meta.icon, { size: 18, cls: 'os-users__role-icon' })}
        <span class="os-users__role-label">${esc(user.role)}</span>
      </span>
      ${changeRole}
    </div>`, { className: 'os-users__col--role' });
}

function changeRoleDialogBody(role = 'Organization Admin') {
  return `
    <div class="os-users-role-dialog">
      <div class="os-users-role-dialog__field">
        <label class="za-input-label" for="os-change-role-select">Role:</label>
        ${selectField({
          id: 'os-change-role-select',
          name: 'role',
          label: 'Role',
          value: role,
          cls: 'os-users-role-dialog__select',
        })}
      </div>
      ${checkbox({
        label: 'Notify users through email',
        checked: true,
        cls: 'os-users-role-dialog__notify',
        id: 'os-change-role-notify',
      })}
    </div>`;
}

function addUsersPaneBody() {
  return `
    <div class="os-add-users">
      <div class="os-add-users__field">
        <label class="za-input-label" for="os-add-users-role">Role:</label>
        ${selectField({
          id: 'os-add-users-role',
          name: 'addUserRole',
          label: 'Role',
          value: 'User',
          cls: 'os-add-users__role',
        })}
      </div>

      <div class="os-add-users__field">
        <div class="os-add-users__label-row">
          <label class="za-input-label" for="os-add-users-emails-input">Enter Email Addresses</label>
          ${link({ label: 'Pick Users', cls: 'os-add-users__pick' })}
        </div>
        ${tokenField({
          id: 'os-add-users-emails',
          name: 'emails',
          label: 'Enter Email Addresses',
          large: true,
          cls: 'os-add-users__emails',
          tokens: [],
        })}
      </div>

      <ul class="os-add-users__tips">
        <li>To join your organization, users must accept the invitation sent via email. This invitation link expires in 7 days.</li>
        <li>Reports, dashboards, and tables must be shared individually with users to grant them access to your workspace.</li>
      </ul>
    </div>`;
}

function createAddUsersPane() {
  const host = document.createElement('div');
  host.className = 'os-add-users-host';
  host.hidden = true;
  host.innerHTML = `
    <div class="os-add-users-shell">
      ${rightPane({
        size: 'm',
        title: 'Add Users',
        showDescription: false,
        body: addUsersPaneBody(),
        actions: [
          { label: 'Close', primary: false },
          { label: 'Add', primary: true },
        ],
        cls: 'os-add-users-pane',
      })}
      <div class="os-add-users-contacts-clip" aria-hidden="true">
        ${contactsListMarkup({
          id: 'os-add-users-contacts',
          visible: true,
          sections: PICK_USERS_SECTIONS,
          contacts: PICK_USERS_CONTACTS,
        })}
      </div>
    </div>`;
  document.body.appendChild(host);

  const shell = host.querySelector('.os-add-users-shell');
  const pane = host.querySelector('.os-add-users-pane');
  const header = pane?.querySelector('.za-right-pane__header');
  if (header && !header.querySelector('.os-add-users__help')) {
    const closeBtn = header.querySelector('.za-right-pane__close');
    const help = document.createElement('button');
    help.type = 'button';
    help.className = 'os-add-users__help';
    help.setAttribute('aria-label', 'Help');
    help.innerHTML = icon('ZR-questionmark', { size: 16 });
    closeBtn?.before(help);
  }
  const contactsClip = host.querySelector('.os-add-users-contacts-clip');
  const contactsEl = host.querySelector('#os-add-users-contacts');
  const pickBtn = () => host.querySelector('.os-add-users__pick');
  const roleInput = () => host.querySelector('#os-add-users-role');
  const emailsField = host.querySelector('#os-add-users-emails');
  let open = false;
  let contactsOpen = false;
  let lastFocus = null;

  bindFocusTrap(host, () => open);

  const emailsApi = initTokenField(emailsField, {
    onBeforeAdd: () => true,
  });

  const roleMenu = createDropdownMenu(
    ADD_USER_ROLES.map((label) => ({
      label,
      onClick: () => {
        const input = roleInput();
        if (input) input.value = label;
      },
    })),
    { inset: true, width: 260 },
  );

  const setContactsOpen = (next) => {
    contactsOpen = next;
    shell?.classList.toggle('is-contacts-open', next);
    contactsClip?.setAttribute('aria-hidden', String(!next));
    if (contactsEl) {
      contactsEl.hidden = false;
      contactsEl.classList.toggle('is-open', next);
      contactsEl.setAttribute('aria-hidden', String(!next));
      contactsEl.inert = !next;
    }
    pickBtn()?.setAttribute('aria-expanded', String(next));
  };

  const closeContacts = () => {
    if (!contactsOpen) return;
    setContactsOpen(false);
  };

  const appendEmail = (contact) => {
    const email = typeof contact === 'string' ? contact : (contact?.email || contact?.value || '');
    const label = typeof contact === 'string' ? contact : (contact?.name || contact?.label || email);
    if (!email || !emailsApi) return;
    const added = emailsApi.add({
      id: email,
      value: email,
      label,
      avatar: contact?.avatar
        ? { src: contact.avatar }
        : {
            initials: String(label).split(/\s+/).map((p) => p[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() || '?',
            tone: 'cornflower',
          },
    });
    if (!added) {
      showNotification({ variant: 'warning', text: 'Already added !!', duration: 3000 });
    }
  };

  const setOpen = (next) => {
    if (next === open) return;
    open = next;
    if (next) {
      lastFocus = document.activeElement;
      const role = roleInput();
      if (role) role.value = 'User';
      emailsApi?.clear();
      setContactsOpen(false);
    }
    setRightPaneOpen(host, next, {
      paneEl: shell,
      onOpened: () => {
        requestAnimationFrame(() => focusFirst(pane || host));
      },
      onClosed: () => {
        setContactsOpen(false);
        restoreFocus(lastFocus);
        lastFocus = null;
      },
    });
  };

  const close = () => {
    if (!open) return;
    setOpen(false);
  };

  initContactsList(contactsEl, {
    onAdd: (contact) => appendEmail(contact),
    onClose: () => closeContacts(),
  });

  host.querySelector('.za-right-pane__close')?.addEventListener('click', close);
  const footerBtns = [...host.querySelectorAll('.za-right-pane__footer .za-btn')];
  footerBtns[0]?.addEventListener('click', close);
  footerBtns[1]?.addEventListener('click', close);

  host.querySelector('.os-add-users__role')?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    roleMenu.toggle(e.currentTarget);
    roleInput()?.setAttribute('aria-expanded', 'true');
  });

  pickBtn()?.addEventListener('click', (e) => {
    e.preventDefault();
    setContactsOpen(!contactsOpen);
  });

  host.addEventListener('click', (e) => {
    if (e.target === host) close();
  });

  document.addEventListener('keydown', (e) => {
    if (!open || e.key !== 'Escape') return;
    e.preventDefault();
    if (contactsOpen) closeContacts();
    else close();
  });

  return {
    open: () => setOpen(true),
    close,
    el: host,
  };
}

function manageUsersTableHtml() {
  const head = `
    <div class="za-table__head">
      <div class="za-table__row" role="row">
        ${tableTh('Email', {
          help: false,
          prefix: checkbox({
            label: '',
            ariaLabel: 'Select all users',
            checked: false,
            cls: 'os-users__check os-users__check--all',
          }),
          className: 'os-users__col--email',
        })}
        ${tableTh('Status', { help: false, className: 'os-users__col--status' })}
        ${tableTh('Roles', { help: true, className: 'os-users__col--role' })}
        ${tableTh('', { help: false, showText: false, className: 'os-users__col--actions' })}
      </div>
    </div>`;

  const rows = USERS.map((user, index) => `
    <div class="za-table__row" role="row" data-os-user-row data-os-user-role="${esc(user.role)}" data-os-user-name="${esc(user.name)}">
      ${tableCellText({
        title: user.name,
        description: user.email,
        avatar: user.accountAdmin
          ? { src: ORG.avatar }
          : { initials: user.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase() },
        prefix: checkbox({
          label: '',
          ariaLabel: `Select ${user.name}`,
          checked: false,
          cls: 'os-users__check os-users__check--row',
          value: String(index),
        }),
        className: 'os-users__col--email',
      })}
      ${tableCellControl(
        user.accountAdmin
          ? `<span class="os-users__active-text">${esc(user.status)}</span>`
          : toggle({
              checked: user.status === 'Active',
              ariaLabel: `${user.name} status`,
              cls: 'os-users__status-toggle',
            }),
        { className: 'os-users__col--status' },
      )}
      ${roleCellHtml(user)}
      ${user.accountAdmin
        ? tableCellControl('', { className: 'os-users__col--actions' })
        : tableCellControl(
          link({ label: 'Delete', cls: 'os-users__delete os-users__row-action' }),
          { className: 'os-users__col--actions' },
        )}
    </div>`).join('');

  return table({
    cls: 'os-users__table',
    html: `${head}<div class="za-table__body">${rows}</div>`,
  });
}

function manageUsersHtml() {
  const toolbarLinks = ['Change Role', 'Delete', 'Activate', 'Deactivate']
    .map((label) => link({ label, cls: 'os-users__toolbar-link' }))
    .join('');

  return `
    <div class="os-users" data-os-panel="users" hidden>
      ${tabs({
        tier: 'secondary',
        labels: ['By Users', 'By Workspaces'],
        selected: 0,
        name: 'os-users-tabs',
        cls: 'os-users__tabs',
      })}

      <p class="os-users__desc">
        You can share reports and data (tables) only to active users listed here.
      </p>

      <div class="os-users__toolbar">
        <div class="os-users__toolbar-left">
          ${button({ primary: true, label: 'Add Users', cls: 'os-users__add' })}
          <div class="os-users__selection-actions" data-os-users-actions hidden>
            ${toolbarLinks}
          </div>
        </div>
        <div class="os-users__toolbar-right">
          <button type="button" class="za-btn za-btn--secondary os-users__icon-btn"
                  data-os-users-filter aria-label="Filter" aria-haspopup="menu" aria-expanded="false">
            ${icon('ZA-filter', { size: 16 })}
          </button>
          <button type="button" class="za-btn za-btn--secondary os-users__icon-btn" aria-label="Export">
            ${icon('ZR-export', { size: 16 })}
          </button>
          ${searchField({
            placeholder: 'Search User Emails',
            label: 'Search User Emails',
            id: 'os-users-search',
            cls: 'os-users__search',
          })}
        </div>
      </div>

      <div class="os-users__panel" data-os-users-tab="0">
        <div class="os-users__table-wrap">
          ${manageUsersTableHtml()}
        </div>
        <p class="os-users__page" aria-live="polite">1 – ${USERS.length} of ${USERS_TOTAL}</p>
        ${note({
          heading: true,
          title: 'Note',
          text: "Changing a user's status to Active or Inactive will apply the update across all workspaces they're part of.",
          cls: 'os-users__note',
        })}
      </div>

      <div class="os-users__panel" data-os-users-tab="1" hidden>
        <p class="os-stub__text">By Workspaces — coming soon in this prototype.</p>
      </div>
    </div>`;
}

function manageRolesTableHtml(roles = ROLES) {
  const head = `
    <div class="za-table__head">
      <div class="za-table__row" role="row">
        ${tableTh('Role Name', {
          help: false,
          prefix: checkbox({
            label: '',
            ariaLabel: 'Select all roles',
            checked: false,
            cls: 'os-roles__check os-roles__check--all',
          }),
          className: 'os-roles__col--name',
        })}
        ${tableTh('Role Permissions', { help: false, className: 'os-roles__col--perms' })}
      </div>
    </div>`;

  const rows = roles.map((role) => `
    <div class="za-table__row" role="row" data-os-role-row data-os-role-id="${esc(role.id)}"
         data-os-role-name="${esc(role.name)}">
      ${tableCellText({
        title: role.name,
        prefix: checkbox({
          label: '',
          ariaLabel: `Select ${role.name}`,
          checked: false,
          cls: 'os-roles__check os-roles__check--row',
          value: role.id,
        }),
        className: 'os-roles__col--name',
      })}
      ${tableCellControl(
        `<span class="os-roles__perms-text">${esc(rolePermissionsSummary(role))}</span>
         <span class="os-roles__row-actions">
           <button type="button" class="os-roles__edit os-roles__row-action"
                   aria-label="Edit ${esc(role.name)}">
             ${icon('ZA-edit', { size: 14 })}
           </button>
           <button type="button" class="os-roles__delete os-roles__row-action"
                   aria-label="Delete ${esc(role.name)}">
             ${icon('ZR-trash', { size: 14 })}
           </button>
         </span>`,
        { className: 'os-roles__col--perms' },
      )}
    </div>`).join('');

  const empty = roles.length
    ? ''
    : `<div class="za-table__row os-roles__empty-row" role="row">
         <div class="za-table__td os-roles__col--empty" role="cell">No custom roles yet.</div>
       </div>`;

  return table({
    cls: 'os-roles__table',
    html: `${head}<div class="za-table__body" data-os-roles-body>${rows}${empty}</div>`,
  });
}

function manageRolesHtml() {
  return `
    <div class="os-roles" data-os-panel="roles" hidden>
      <p class="os-roles__intro">
        Custom roles are account level roles that can be defined with a customized set of permissions for your users.
        The Account Administrator and the Organization Administrators can add, edit or delete custom roles from here.
        <button type="button" class="os-roles__help" aria-label="Help about custom roles">
          ${icon('ZR-questionmark', { size: 14 })}
        </button>
      </p>

      <div class="os-roles__toolbar">
        <div class="os-roles__toolbar-left">
          ${button({ primary: true, label: 'Add New Role', cls: 'os-roles__add' })}
          <div class="os-roles__selection-actions" data-os-roles-actions hidden>
            ${link({ label: 'Delete Roles', cls: 'os-roles__delete-selected' })}
          </div>
        </div>
        <div class="os-roles__toolbar-right">
          ${searchField({
            placeholder: 'Search Role Names',
            label: 'Search Role Names',
            id: 'os-roles-search',
            cls: 'os-roles__search',
          })}
        </div>
      </div>

      <div class="os-roles__table-wrap">
        ${manageRolesTableHtml()}
      </div>
    </div>`;
}

function permCheckboxes(items, { name, disabled = true, cls = '' } = {}) {
  return items.map((item) => checkbox({
    label: item.label,
    name,
    value: item.id,
    id: `os-role-perm-${item.id}`,
    disabled,
    cls: `os-create-role__check ${cls}`.trim(),
  })).join('');
}

function createRolePaneBody() {
  return `
    <div class="os-create-role">
      <div class="os-create-role__field">
        <label class="za-input-label" for="os-create-role-name">Role Name <span aria-hidden="true">*</span></label>
        ${textField({
          id: 'os-create-role-name',
          name: 'roleName',
          label: 'Role Name',
          value: '',
          cls: 'os-create-role__name',
        })}
      </div>

      <h3 class="os-create-role__heading">Select the permissions to be granted for this Role</h3>

      <section class="os-create-role__section" aria-labelledby="os-role-access-title">
        <h4 class="os-create-role__section-title" id="os-role-access-title">
          Access Permissions <span aria-hidden="true">*</span>
        </h4>
        <div class="os-create-role__checks os-create-role__checks--access" data-os-role-access>
          ${ACCESS_OPTIONS.map((opt) => checkbox({
            label: opt.label,
            name: 'roleAccess',
            value: opt.id,
            id: `os-role-access-${opt.id}`,
            cls: 'os-create-role__check os-create-role__check--access',
          })).join('')}
        </div>
      </section>

      <section class="os-create-role__section is-disabled" data-os-role-section="create"
               aria-labelledby="os-role-create-title">
        <h4 class="os-create-role__section-title" id="os-role-create-title">Create Permissions</h4>
        <div class="os-create-role__checks">
          ${permCheckboxes(CREATE_PERMS, { name: 'roleCreate', disabled: true })}
        </div>
      </section>

      <section class="os-create-role__section is-disabled" data-os-role-section="data"
               aria-labelledby="os-role-data-title">
        <h4 class="os-create-role__section-title" id="os-role-data-title">Data Permissions</h4>
        <div class="os-create-role__checks">
          ${permCheckboxes(DATA_PERMS, { name: 'roleData', disabled: true })}
        </div>
        <p class="os-create-role__note">
          Archive permissions can only be enabled when all other data permissions are enabled.
        </p>
      </section>

      <section class="os-create-role__section is-disabled" data-os-role-section="design"
               aria-labelledby="os-role-design-title">
        <h4 class="os-create-role__section-title" id="os-role-design-title">Design Permission</h4>
        <div class="os-create-role__checks">
          ${permCheckboxes(DESIGN_PERMS, { name: 'roleDesign', disabled: true })}
        </div>
        <p class="os-create-role__note">
          Allows the user to edit the design / structure of tables, reports and dashboards.
        </p>
      </section>
    </div>`;
}

function createCreateRolePane({ onSaved } = {}) {
  const host = document.createElement('div');
  host.className = 'os-create-role-host';
  host.hidden = true;
  host.innerHTML = `
    <div class="os-create-role-shell">
      ${rightPane({
        size: 'm',
        title: 'Create Role',
        showDescription: false,
        body: createRolePaneBody(),
        actions: [
          { label: 'Cancel', primary: false },
          { label: 'Add', primary: true },
        ],
        cls: 'os-create-role-pane',
      })}
    </div>`;
  document.body.appendChild(host);

  const shell = host.querySelector('.os-create-role-shell');
  const pane = host.querySelector('.os-create-role-pane');
  const titleEl = pane?.querySelector('.za-right-pane__title');
  const nameInput = () => host.querySelector('#os-create-role-name');
  let open = false;
  let editId = null;
  let lastFocus = null;

  bindFocusTrap(host, () => open);

  const setSectionEnabled = (enabled) => {
    host.querySelectorAll('[data-os-role-section]').forEach((section) => {
      section.classList.toggle('is-disabled', !enabled);
      section.querySelectorAll('.za-checkbox__input').forEach((input) => {
        input.disabled = !enabled;
        if (!enabled) input.checked = false;
      });
    });
  };

  const clearForm = () => {
    const name = nameInput();
    if (name) name.value = '';
    host.querySelectorAll('[data-os-role-access] .za-checkbox__input').forEach((input) => {
      input.checked = false;
    });
    setSectionEnabled(false);
    editId = null;
    if (titleEl) titleEl.textContent = 'Create Role';
    const addBtn = host.querySelectorAll('.za-right-pane__footer .za-btn')[1];
    const label = addBtn?.querySelector('.za-btn__label');
    if (label) label.textContent = 'Add';
  };

  const readPermissions = () => {
    const perms = { read: true, insight: true };
    host.querySelectorAll(
      '[data-os-role-section] .za-checkbox__input:checked',
    ).forEach((input) => {
      if (input.value) perms[input.value] = true;
    });
    return perms;
  };

  const selectedAccess = () => {
    const checked = host.querySelector('[data-os-role-access] .za-checkbox__input:checked');
    return checked?.value || '';
  };

  const setOpen = (next) => {
    open = next;
    host.hidden = !next;
    if (next) {
      lastFocus = document.activeElement;
      requestAnimationFrame(() => focusFirst(pane || host));
    } else {
      clearForm();
      restoreFocus(lastFocus);
      lastFocus = null;
    }
  };

  const close = () => {
    if (!open) return;
    setOpen(false);
  };

  const openCreate = () => {
    clearForm();
    setOpen(true);
  };

  const openEdit = (role) => {
    clearForm();
    editId = role.id;
    if (titleEl) titleEl.textContent = 'Edit Role';
    const addBtn = host.querySelectorAll('.za-right-pane__footer .za-btn')[1];
    const label = addBtn?.querySelector('.za-btn__label');
    if (label) label.textContent = 'Update';
    const name = nameInput();
    if (name) name.value = role.name;
    const accessInput = host.querySelector(`#os-role-access-${CSS.escape(role.accessType)}`);
    if (accessInput) {
      accessInput.checked = true;
      setSectionEnabled(true);
    }
    Object.entries(role.permissions || {}).forEach(([key, on]) => {
      if (!on) return;
      const input = host.querySelector(`#os-role-perm-${CSS.escape(key)}`);
      if (input) input.checked = true;
    });
    setOpen(true);
  };

  host.querySelector('[data-os-role-access]')?.addEventListener('change', (e) => {
    const input = e.target.closest('.za-checkbox__input');
    if (!input) return;
    host.querySelectorAll('[data-os-role-access] .za-checkbox__input').forEach((cb) => {
      if (cb !== input) cb.checked = false;
    });
    input.checked = true;
    setSectionEnabled(true);
  });

  const save = () => {
    const name = nameInput()?.value?.trim() || '';
    const accessType = selectedAccess();
    if (!name) {
      showNotification({ variant: 'warning', text: 'Enter a role name.', duration: 3000 });
      nameInput()?.focus();
      return;
    }
    if (!accessType) {
      showNotification({ variant: 'warning', text: 'Select an access permission.', duration: 3000 });
      return;
    }
    const payload = {
      id: editId || `role-${Date.now()}`,
      name,
      accessType,
      permissions: readPermissions(),
    };
    if (editId) {
      ROLES = ROLES.map((r) => (r.id === editId ? payload : r));
    } else {
      ROLES = [...ROLES, payload];
    }
    onSaved?.();
    close();
  };

  host.querySelector('.za-right-pane__close')?.addEventListener('click', close);
  const footerBtns = [...host.querySelectorAll('.za-right-pane__footer .za-btn')];
  footerBtns[0]?.addEventListener('click', close);
  footerBtns[1]?.addEventListener('click', save);

  host.addEventListener('click', (e) => {
    if (e.target === host) close();
  });

  document.addEventListener('keydown', (e) => {
    if (open && e.key === 'Escape') {
      e.preventDefault();
      close();
    }
  });

  return { open: openCreate, openEdit, close, el: host };
}

function logoPreviewHtml({ slot = 'product' } = {}) {
  return `
    <div class="os-logo-rebrand__preview" data-os-logo-preview="${esc(slot)}">
      <span class="os-logo-rebrand__preview-default" data-os-logo-default>
        ${icon('ZA-prodLogo', { size: 24, cls: 'os-logo-rebrand__mark' })}
        <span class="os-logo-rebrand__preview-name">Analytics</span>
      </span>
      <img class="os-logo-rebrand__preview-img" data-os-logo-img hidden alt="" width="170" height="25" />
    </div>`;
}

function logoPromoHtml() {
  const talkIcon = icon('ZR-support', { size: 16, cls: 'za-btn__icon' });
  const cards = LOGO_PROMO_CARDS.map((card) => `
    <article class="os-logo-rebrand__card">
      <div class="os-logo-rebrand__card-icon" aria-hidden="true">
        <img class="os-logo-rebrand__card-art" src="${esc(card.image)}" alt="" width="56" height="56" />
      </div>
      <div class="os-logo-rebrand__card-body">
        <h3 class="os-logo-rebrand__card-title">${esc(card.title)}</h3>
        <p class="os-logo-rebrand__card-desc">${esc(card.desc)}</p>
        <ul class="os-logo-rebrand__card-list">
          ${card.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}
        </ul>
        ${link({ label: 'Learn more', cls: 'os-logo-rebrand__card-link' })}
      </div>
    </article>`).join('');

  return `
    <aside class="os-logo-rebrand__promo" aria-labelledby="os-logo-promo-title">
      <h2 class="os-logo-rebrand__promo-title" id="os-logo-promo-title">Looking for Complete Rebranding?</h2>
      <p class="os-logo-rebrand__promo-lead">
        Go beyond logo customization. Deliver a fully branded analytics experience with your domain, colors, and identity.
      </p>
      <div class="os-logo-rebrand__cards">
        ${cards}
      </div>
      ${button({ primary: true, label: 'Talk to us', icon: talkIcon, cls: 'os-logo-rebrand__talk' })}
    </aside>`;
}

function logoRebrandHtml() {
  const poweredRadios = POWERED_BY_OPTIONS.map((opt) => radio({
    name: 'osLogoPoweredBy',
    value: opt.id,
    label: opt.label,
    checked: opt.id === 'zoho',
    cls: 'os-logo-rebrand__radio',
  })).join('');

  return `
    <div class="os-logo-rebrand" data-os-panel="logo-rebrand" hidden>
      <div class="os-logo-rebrand__layout">
        <div class="os-logo-rebrand__form">
          <section class="os-logo-rebrand__section" aria-labelledby="os-logo-upload-title">
            <h2 class="os-logo-rebrand__section-title" id="os-logo-upload-title">Upload Your Logo:</h2>
            <p class="os-logo-rebrand__desc">Browse and upload your own logo.</p>
            <div class="os-logo-rebrand__row">
              ${logoPreviewHtml({ slot: 'product' })}
              ${link({ label: 'Change', cls: 'os-logo-rebrand__change' })}
              <input type="file" class="os-logo-rebrand__file" data-os-logo-file="product"
                     accept="image/png,image/jpeg,image/gif,image/bmp,.png,.jpg,.jpeg,.gif,.bmp"
                     aria-label="Upload product logo" hidden />
            </div>
            <p class="os-logo-rebrand__status" data-os-logo-status>You have not uploaded any logo</p>
            <p class="os-logo-rebrand__hint">supported files: .gif, .jpeg, .jpg, .png, .bmp</p>
            <p class="os-logo-rebrand__hint">recommended dimension: width 170px | height 25px</p>
          </section>

          <section class="os-logo-rebrand__section" aria-labelledby="os-logo-url-title">
            <label class="os-logo-rebrand__section-title" id="os-logo-url-title" for="os-logo-url">Logo URL:</label>
            ${textField({
              id: 'os-logo-url',
              name: 'logoUrl',
              label: 'Logo URL',
              value: DEFAULT_LOGO_URL,
              placeholder: 'https://',
              cls: 'os-logo-rebrand__url',
            })}
            <p class="os-logo-rebrand__hint">(The URL to be linked from the Logo provided)</p>
          </section>

          <section class="os-logo-rebrand__section" aria-labelledby="os-logo-powered-title">
            <h2 class="os-logo-rebrand__section-title" id="os-logo-powered-title">Powered by "Logo":</h2>
            <p class="os-logo-rebrand__hint">(Footer Logo will be shown when you embed reports in other web pages)</p>
            <div class="os-logo-rebrand__radios" role="radiogroup" aria-labelledby="os-logo-powered-title">
              ${poweredRadios}
            </div>
            <div class="os-logo-rebrand__powered-custom" data-os-logo-powered-custom hidden>
              <div class="os-logo-rebrand__row">
                ${logoPreviewHtml({ slot: 'powered' })}
                ${link({ label: 'Change', cls: 'os-logo-rebrand__change-powered' })}
                <input type="file" class="os-logo-rebrand__file" data-os-logo-file="powered"
                       accept="image/png,image/jpeg,image/gif,image/bmp,.png,.jpg,.jpeg,.gif,.bmp"
                       aria-label="Upload powered by logo" hidden />
              </div>
            </div>
          </section>

          <div class="os-logo-rebrand__footer">
            ${button({ primary: true, label: 'Apply', cls: 'os-logo-rebrand__apply' })}
          </div>
        </div>

        ${logoPromoHtml()}
      </div>
    </div>`;
}

function initLogoRebrand(root) {
  const panel = root.querySelector('.os-logo-rebrand');
  if (!panel) return;

  const objectUrls = [];
  const statusEl = panel.querySelector('[data-os-logo-status]');

  const setPreview = (slot, file) => {
    const wrap = panel.querySelector(`[data-os-logo-preview="${CSS.escape(slot)}"]`);
    if (!wrap || !file) return;
    const img = wrap.querySelector('[data-os-logo-img]');
    const fallback = wrap.querySelector('[data-os-logo-default]');
    if (!img) return;
    const url = URL.createObjectURL(file);
    objectUrls.push(url);
    img.src = url;
    img.alt = file.name || 'Uploaded logo';
    img.hidden = false;
    if (fallback) fallback.hidden = true;
    if (slot === 'product' && statusEl) {
      statusEl.textContent = `Uploaded: ${file.name}`;
    }
  };

  const bindChange = (changeSel, fileSel, slot) => {
    const changeBtn = panel.querySelector(changeSel);
    const fileInput = panel.querySelector(fileSel);
    if (!changeBtn || !fileInput) return;
    changeBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (file) setPreview(slot, file);
    });
  };

  bindChange('.os-logo-rebrand__change', '[data-os-logo-file="product"]', 'product');
  bindChange('.os-logo-rebrand__change-powered', '[data-os-logo-file="powered"]', 'powered');

  const customBlock = panel.querySelector('[data-os-logo-powered-custom]');
  panel.querySelectorAll('input[name="osLogoPoweredBy"]').forEach((input) => {
    input.addEventListener('change', () => {
      if (!customBlock) return;
      customBlock.hidden = panel.querySelector('input[name="osLogoPoweredBy"]:checked')?.value !== 'custom';
    });
  });

  panel.querySelector('.os-logo-rebrand__apply')?.addEventListener('click', () => {
    showNotification({
      variant: 'success',
      text: 'Logo rebrand settings applied.',
      duration: 3000,
    });
  });
}

function fcHelpBtn(label) {
  return `
    <button type="button" class="os-feature-controls__help" aria-label="Help: ${esc(label)}">
      ${icon('ZR-questionmark', { size: 14 })}
    </button>`;
}

function fcToggleRow({ label, checked = false, name = '', dataAttr = '' } = {}) {
  let toggleHtml = toggle({
    checked,
    label: '',
    ariaLabel: label,
    name,
    cls: 'os-feature-controls__toggle',
  });
  if (dataAttr) {
    toggleHtml = toggleHtml.replace('<input ', `<input data-${dataAttr} `);
  }
  return `
    <div class="os-feature-controls__toggle-row">
      <div class="os-feature-controls__label-wrap">
        <span class="os-feature-controls__label">${esc(label)}</span>
        ${fcHelpBtn(label)}
      </div>
      ${toggleHtml}
    </div>`;
}

function fcApplyFooter() {
  return `
    <div class="os-feature-controls__footer">
      ${button({ primary: true, label: 'Apply', cls: 'os-feature-controls__apply' })}
    </div>`;
}

function fcCheckboxInline({ label, checked = false, disabled = false, id = '' } = {}) {
  return `
    <span class="os-feature-controls__check-inline">
      ${checkbox({
        label,
        checked,
        disabled,
        id,
        cls: 'os-feature-controls__check',
      })}
      ${fcHelpBtn(label)}
    </span>`;
}

function featureControlsHtml() {
  return `
    <div class="os-feature-controls" data-os-panel="feature-controls" hidden>
      <p class="os-feature-controls__intro">
        You can control specific feature functionalities of the views in your organization by providing appropriate selection.
      </p>

      ${tabs({
        tier: 'primary',
        labels: ['Sharing', 'Viewer Mode', 'DSML'],
        selected: 0,
        name: 'os-fc-primary',
        cls: 'os-feature-controls__primary-tabs',
      })}

      <div class="os-feature-controls__body">
        <div class="os-feature-controls__primary-panel" data-os-fc-primary="sharing">
          ${tabs({
            tier: 'secondary',
            labels: ['Permissions', 'Cliq', 'Slack'],
            selected: 0,
            name: 'os-fc-sharing',
            bottomLine: false,
            cls: 'os-feature-controls__subtabs',
          })}

          <div class="os-feature-controls__sharing-panel" data-os-fc-sharing="permissions">
            <section class="os-feature-controls__section" aria-labelledby="os-fc-new-users-title">
              <h2 class="os-feature-controls__section-title" id="os-fc-new-users-title">Sharing to new users</h2>
              <p class="os-feature-controls__section-desc">
                Grant permission for sharing to new users who are not part of this Organization
              </p>
              ${fcToggleRow({
                label: 'Allow sharing to new users',
                checked: true,
                dataAttr: 'os-fc-allow-new-users',
              })}
            </section>

            <section class="os-feature-controls__section" aria-labelledby="os-fc-request-title">
              <h2 class="os-feature-controls__section-title" id="os-fc-request-title">Request Access</h2>
              ${fcToggleRow({
                label: 'Request Access',
                checked: false,
                dataAttr: 'os-fc-request-access',
              })}
              <div class="os-feature-controls__checks" data-os-fc-request-admins hidden>
                ${checkbox({ label: 'Account Admin', name: 'fcRequestAdmin', value: 'account', cls: 'os-feature-controls__check' })}
                ${checkbox({ label: 'Organization Admin', name: 'fcRequestAdmin', value: 'org', cls: 'os-feature-controls__check' })}
                ${checkbox({ label: 'Workspace Admin', name: 'fcRequestAdmin', value: 'workspace', cls: 'os-feature-controls__check' })}
              </div>
            </section>

            <section class="os-feature-controls__section">
              ${fcToggleRow({
                label: 'Allow filter criteria in shared URLs',
                checked: false,
                dataAttr: 'os-fc-url-filter',
              })}
              ${link({ label: 'Learn more about URL filter criteria', cls: 'os-feature-controls__learn' })}
            </section>

            <section class="os-feature-controls__section" aria-labelledby="os-fc-support-title">
              <h2 class="os-feature-controls__section-title" id="os-fc-support-title">Share to Support</h2>
              ${fcToggleRow({
                label: 'Share to Support Access',
                checked: false,
                dataAttr: 'os-fc-support-access',
              })}
              <p class="os-feature-controls__sub-label">Permissions</p>
              ${checkbox({ label: 'Export Data', name: 'fcSupportExport', cls: 'os-feature-controls__check' })}
            </section>

            ${fcApplyFooter()}
          </div>

          <div class="os-feature-controls__sharing-panel" data-os-fc-sharing="cliq" hidden>
            <section class="os-feature-controls__section" aria-labelledby="os-fc-cliq-title">
              <h2 class="os-feature-controls__section-title" id="os-fc-cliq-title">Cliq Integration</h2>
              <p class="os-feature-controls__section-desc">
                Cliq is a messaging platform for users to easily collaborate between the members of the organization.
              </p>
              <div class="os-feature-controls__checks os-feature-controls__checks--inline">
                ${fcCheckboxInline({ label: 'Chat bar', checked: true, id: 'os-fc-chat-bar' })}
                ${fcCheckboxInline({ label: 'Cliq group', checked: true, id: 'os-fc-cliq-group' })}
                ${fcCheckboxInline({ label: 'Share to Cliq', checked: false, id: 'os-fc-share-cliq' })}
              </div>
            </section>
            ${fcApplyFooter()}
          </div>

          <div class="os-feature-controls__sharing-panel" data-os-fc-sharing="slack" hidden>
            <section class="os-feature-controls__section">
              <p class="os-feature-controls__section-desc">
                Integrating with Slack allows you to share reports and send alerts from Zoho Analytics to Slack Workspaces.
                As an administrator, you can authenticate and add the Slack Workspaces to which you can share reports from Zoho Analytics.
              </p>
              ${button({ primary: true, label: 'Add Slack Workspaces', cls: 'os-feature-controls__add-slack' })}
              <div class="os-feature-controls__empty">
                <p class="os-feature-controls__empty-title">No Workspaces Available</p>
                <p class="os-feature-controls__empty-desc">
                  Click on &quot;Add Slack Workspaces&quot; to authorize slack workspaces
                </p>
              </div>
            </section>
          </div>
        </div>

        <div class="os-feature-controls__primary-panel" data-os-fc-primary="viewer" hidden>
          <p class="os-feature-controls__section-desc">
            Enlarge and focus on the view displayed on screen and hide the related toolbar options from the UI.
            ${link({ label: 'Learn more', cls: 'os-feature-controls__learn' })}
          </p>
          ${fcToggleRow({ label: 'Viewer Mode', checked: true, dataAttr: 'os-fc-viewer-mode' })}
          ${fcToggleRow({ label: 'Display Title', checked: true, dataAttr: 'os-fc-display-title' })}
          <div class="os-feature-controls__segment-row">
            <span class="os-feature-controls__sub-label">Toolbar Style:</span>
            <div class="os-feature-controls__segment" role="group" aria-label="Toolbar Style">
              ${button({ primary: false, label: 'Floating', cls: 'os-feature-controls__segment-btn', type: 'button' }).replace('<button ', '<button data-os-fc-toolbar-style="floating" aria-pressed="false" ')}
              ${button({ primary: false, label: 'Static', cls: 'os-feature-controls__segment-btn is-selected', type: 'button' }).replace('<button ', '<button data-os-fc-toolbar-style="static" aria-pressed="true" ')}
            </div>
          </div>
          ${fcApplyFooter()}
        </div>

        <div class="os-feature-controls__primary-panel" data-os-fc-primary="dsml" hidden>
          ${fcToggleRow({ label: 'Code Studio', checked: true, dataAttr: 'os-fc-code-studio' })}
          ${fcToggleRow({ label: 'AutoML', checked: true, dataAttr: 'os-fc-automl' })}
          ${fcApplyFooter()}
        </div>
      </div>
    </div>`;
}

function initFeatureControls(root) {
  const panel = root.querySelector('.os-feature-controls');
  if (!panel) return;

  const primaryIds = ['sharing', 'viewer', 'dsml'];
  const sharingIds = ['permissions', 'cliq', 'slack'];

  const primaryTabs = panel.querySelector('.os-feature-controls__primary-tabs');
  const secondaryTabs = panel.querySelector('.os-feature-controls__subtabs');
  const primaryPanels = panel.querySelectorAll('[data-os-fc-primary]');
  const sharingPanels = panel.querySelectorAll('[data-os-fc-sharing]');

  const showPrimary = (index) => {
    const id = primaryIds[index] ?? primaryIds[0];
    primaryPanels.forEach((el) => {
      el.hidden = el.dataset.osFcPrimary !== id;
    });
    if (secondaryTabs) secondaryTabs.hidden = id !== 'sharing';
  };

  const showSharing = (index) => {
    const id = sharingIds[index] ?? sharingIds[0];
    sharingPanels.forEach((el) => {
      el.hidden = el.dataset.osFcSharing !== id;
    });
  };

  if (primaryTabs) {
    primaryTabs.addEventListener('click', (event) => {
      const tab = event.target.closest('.za-tabs__tab');
      if (!tab || !primaryTabs.contains(tab)) return;
      showPrimary(Number(tab.dataset.tabsIndex));
    });
    showPrimary(0);
  }

  if (secondaryTabs) {
    secondaryTabs.addEventListener('click', (event) => {
      const tab = event.target.closest('.za-tabs__tab');
      if (!tab || !secondaryTabs.contains(tab)) return;
      showSharing(Number(tab.dataset.tabsIndex));
    });
    showSharing(0);
  }

  const requestToggle = panel.querySelector('[data-os-fc-request-access]');
  const requestAdmins = panel.querySelector('[data-os-fc-request-admins]');
  const syncRequestAdmins = () => {
    if (requestAdmins && requestToggle) {
      requestAdmins.hidden = !requestToggle.checked;
    }
  };
  requestToggle?.addEventListener('change', syncRequestAdmins);
  syncRequestAdmins();

  const chatBar = panel.querySelector('#os-fc-chat-bar');
  const cliqGroup = panel.querySelector('#os-fc-cliq-group');
  const syncCliqGroup = () => {
    if (!cliqGroup) return;
    const enabled = !!chatBar?.checked;
    cliqGroup.disabled = !enabled;
    cliqGroup.closest('.za-checkbox')?.classList.toggle('is-disabled', !enabled);
  };
  chatBar?.addEventListener('change', syncCliqGroup);
  syncCliqGroup();

  panel.querySelectorAll('[data-os-fc-toolbar-style]').forEach((btn) => {
    btn.addEventListener('click', () => {
      panel.querySelectorAll('[data-os-fc-toolbar-style]').forEach((item) => {
        const selected = item === btn;
        item.classList.toggle('is-selected', selected);
        item.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
    });
  });

  panel.querySelectorAll('.os-feature-controls__apply').forEach((btn) => {
    btn.addEventListener('click', () => {
      showNotification({
        variant: 'success',
        text: 'Feature control settings applied.',
        duration: 3000,
      });
    });
  });
}

function scHelpBtn(label) {
  return `
    <button type="button" class="os-security-controls__help" aria-label="Help: ${esc(label)}">
      ${icon('ZR-questionmark', { size: 14 })}
    </button>`;
}

function scToggleRow({
  label,
  checked = false,
  name = '',
  dataAttr = '',
  help = false,
  desc = '',
  bordered = true,
} = {}) {
  let toggleHtml = toggle({
    checked,
    label: '',
    ariaLabel: label,
    name,
    cls: 'os-security-controls__toggle',
  });
  if (dataAttr) {
    toggleHtml = toggleHtml.replace('<input ', `<input data-${dataAttr} `);
  }
  const borderCls = bordered ? '' : ' os-security-controls__toggle-block--plain';
  return `
    <div class="os-security-controls__toggle-block${borderCls}">
      <div class="os-security-controls__toggle-row">
        <div class="os-security-controls__label-wrap">
          <span class="os-security-controls__label">${esc(label)}</span>
          ${help ? scHelpBtn(label) : ''}
        </div>
        ${toggleHtml}
      </div>
      ${desc ? `<p class="os-security-controls__section-desc">${esc(desc)}</p>` : ''}
    </div>`;
}

function scApplyFooter() {
  return `
    <div class="os-security-controls__footer">
      ${button({ primary: true, label: 'Apply', cls: 'os-security-controls__apply' })}
    </div>`;
}

function scIpRangeRow(index = 0) {
  return `
    <div class="os-security-controls__ip-row" data-os-sc-ip-row>
      ${textField({
        label: 'From IP',
        placeholder: 'From IP',
        name: `scIpFrom-${index}`,
        cls: 'os-security-controls__ip-field',
      })}
      <span class="os-security-controls__ip-sep" aria-hidden="true">-</span>
      ${textField({
        label: 'To IP',
        placeholder: 'To IP',
        name: `scIpTo-${index}`,
        cls: 'os-security-controls__ip-field',
      })}
      <button type="button" class="os-security-controls__ip-remove" aria-label="Remove IP range" hidden>
        ${icon('ZR-trash', { size: 14 })}
      </button>
    </div>`;
}

function scTickCell(enabled = true) {
  return tableCellControl(
    enabled
      ? `<span class="os-security-controls__tick" aria-label="Allowed">${icon('ZR-tick', { size: 14 })}</span>`
      : `<span class="os-security-controls__tick os-security-controls__tick--off" aria-label="Not allowed"></span>`,
    { className: 'os-security-controls__col--perm' },
  );
}

function scAccessMatrixHtml() {
  const head = `
    <div class="za-table__head">
      <div class="za-table__row" role="row">
        ${tableTh('', { help: false, showText: false, className: 'os-security-controls__col--row-label' })}
        ${SC_ACCESS_COLS.map((col) => tableTh(col, { help: false, className: 'os-security-controls__col--perm' })).join('')}
        ${tableTh('', { help: false, showText: false, className: 'os-security-controls__col--actions' })}
      </div>
    </div>`;

  const accountRow = `
    <div class="za-table__row" role="row" data-os-sc-access-account>
      ${tableCellText({ title: 'Account Permissions', className: 'os-security-controls__col--row-label' })}
      ${SC_ACCESS_COLS.map(() => scTickCell(true)).join('')}
      ${tableCellControl(
        `<button type="button" class="za-link os-security-controls__edit-link" data-os-sc-access-edit="account" aria-label="Edit Account Permissions">
          ${icon('ZA-edit', { size: 14 })}
        </button>`,
        { className: 'os-security-controls__col--actions' },
      )}
    </div>`;

  const wsRows = SC_ACCESS_WORKSPACES.map((ws, index) => `
    <div class="za-table__row" role="row" data-os-sc-access-ws data-os-sc-ws-name="${esc(ws.name)}">
      ${tableCellText({ title: ws.name, className: 'os-security-controls__col--row-label' })}
      ${ws.perms.map((on) => scTickCell(on)).join('')}
      ${tableCellControl(
        `<button type="button" class="za-link os-security-controls__edit-link" data-os-sc-access-edit="workspace" data-os-sc-ws-index="${index}" aria-label="Edit access for ${esc(ws.name)}">
          ${icon('ZA-edit', { size: 14 })}
        </button>`,
        { className: 'os-security-controls__col--actions' },
      )}
    </div>`).join('');

  return `
    <div class="os-security-controls__table-wrap os-security-controls__table-wrap--access">
      ${table({
        cls: 'os-security-controls__table os-security-controls__table--access',
        html: `${head}<div class="za-table__body">${accountRow}</div>`,
      })}
    </div>
    <div class="os-security-controls__ws-block">
      <div class="os-security-controls__ws-toolbar">
        <h3 class="os-security-controls__section-title">Workspace Level Restriction</h3>
        ${searchField({
          placeholder: 'Search Workspace',
          label: 'Search Workspace',
          cls: 'os-security-controls__ws-search',
          id: 'os-sc-access-ws-search',
        })}
      </div>
      <div class="os-security-controls__table-wrap">
        ${table({
          cls: 'os-security-controls__table os-security-controls__table--access',
          html: `
            <div class="za-table__head">
              <div class="za-table__row" role="row">
                ${tableTh('Workspace Name', { help: false, className: 'os-security-controls__col--row-label' })}
                ${SC_ACCESS_COLS.map((col) => tableTh(col, { help: false, className: 'os-security-controls__col--perm' })).join('')}
                ${tableTh('', { help: false, showText: false, className: 'os-security-controls__col--actions' })}
              </div>
            </div>
            <div class="za-table__body" data-os-sc-access-ws-body>${wsRows}</div>`,
        })}
      </div>
      <p class="os-security-controls__empty-inline" data-os-sc-access-ws-empty hidden>No Matching Workspaces !!</p>
    </div>`;
}

function scIpWorkspaceTableHtml() {
  const head = `
    <div class="za-table__head">
      <div class="za-table__row" role="row">
        ${tableTh('Workspace Name', { help: false, className: 'os-security-controls__col--name' })}
        ${tableTh('Apply Account Settings', { help: false, className: 'os-security-controls__col--account' })}
        ${tableTh('Workspace IP Range', { help: false, className: 'os-security-controls__col--range' })}
        ${tableTh('Restriction Status', { help: false, className: 'os-security-controls__col--status' })}
        ${tableTh('', { help: false, showText: false, className: 'os-security-controls__col--actions' })}
      </div>
    </div>`;

  const rows = SC_IP_WORKSPACES.map((ws, index) => `
    <div class="za-table__row" role="row" data-os-sc-ws-row data-os-sc-ws-name="${esc(ws.name)}">
      ${tableCellText({ title: ws.name, className: 'os-security-controls__col--name' })}
      ${tableCellText({ title: ws.applyAccount, className: 'os-security-controls__col--account' })}
      ${tableCellText({ title: ws.ipRange, className: 'os-security-controls__col--range' })}
      ${tableCellText({ title: ws.status, className: 'os-security-controls__col--status' })}
      ${tableCellControl(
        `<button type="button" class="za-link os-security-controls__edit-link" data-os-sc-ws-edit data-os-sc-ws-index="${index}" aria-label="Edit IP restriction for ${esc(ws.name)}">
          ${icon('ZA-edit', { size: 14 })}
        </button>`,
        { className: 'os-security-controls__col--actions' },
      )}
    </div>`).join('');

  return table({
    cls: 'os-security-controls__table',
    html: `${head}<div class="za-table__body">${rows}</div>`,
  });
}

function scAccessEditPaneBody() {
  const domainField = (id) => `
    <div class="os-security-controls__domains" data-os-sc-pane-domains="${esc(id)}" hidden>
      ${textField({
        label: 'Trusted domains',
        placeholder: 'Add Trusted Domains (Ex: zoho.com)',
        name: id,
        id: `os-sc-pane-${id}`,
        cls: 'os-security-controls__domain-input',
      })}
    </div>`;

  const section = ({ id, title, allowLabel, allowAttr, domainsAttr }) => `
    <section class="os-security-controls__pane-section" aria-labelledby="${esc(id)}">
      <h3 class="os-security-controls__pane-title" id="${esc(id)}">${esc(title)}</h3>
      ${allowLabel
        ? scToggleRow({
            label: allowLabel,
            checked: true,
            dataAttr: allowAttr,
          })
        : ''}
      ${domainsAttr
        ? `${scToggleRow({
            label: 'Allowed Domains:',
            checked: false,
            help: true,
            dataAttr: domainsAttr,
          })}${domainField(domainsAttr)}`
        : ''}
    </section>`;

  return `
    <div class="os-security-controls__pane-body">
      ${section({
        id: 'os-sc-pane-share',
        title: 'Share Views',
        domainsAttr: 'os-sc-pane-share-domains',
      })}
      ${section({
        id: 'os-sc-pane-private',
        title: 'Private Links accessible without login',
        allowLabel: 'Allow private links:',
        allowAttr: 'os-sc-pane-allow-private',
        domainsAttr: 'os-sc-pane-private-domains',
      })}
      ${section({
        id: 'os-sc-pane-public',
        title: 'Public Views',
        allowLabel: 'Allow making views public:',
        allowAttr: 'os-sc-pane-allow-public',
        domainsAttr: 'os-sc-pane-public-domains',
      })}
      ${section({
        id: 'os-sc-pane-export',
        title: 'Export Views',
        allowLabel: 'Allow exporting views',
        allowAttr: 'os-sc-pane-allow-export',
      })}
      ${section({
        id: 'os-sc-pane-email',
        title: 'Email Views',
        allowLabel: 'Allow sending emails:',
        allowAttr: 'os-sc-pane-allow-email',
        domainsAttr: 'os-sc-pane-email-domains',
      })}
    </div>`;
}

function createAccessRestrictionPane() {
  const host = document.createElement('div');
  host.className = 'os-security-controls-pane-host';
  host.hidden = true;
  host.innerHTML = rightPane({
    size: 'm',
    title: 'Access Restriction for Organization',
    showDescription: false,
    body: scAccessEditPaneBody(),
    actions: [
      { label: 'Cancel', primary: false },
      { label: 'Save', primary: true },
    ],
    cls: 'os-security-controls-pane',
  });
  document.body.appendChild(host);

  const pane = host.querySelector('.os-security-controls-pane');
  const header = pane?.querySelector('.za-right-pane__header');
  if (header && !header.querySelector('.os-security-controls__pane-help')) {
    const closeBtn = header.querySelector('.za-right-pane__close');
    const help = document.createElement('button');
    help.type = 'button';
    help.className = 'os-security-controls__pane-help';
    help.setAttribute('aria-label', 'Help');
    help.innerHTML = icon('ZR-questionmark', { size: 16 });
    closeBtn?.before(help);
  }

  let open = false;
  let lastFocus = null;
  bindFocusTrap(host, () => open);

  const setOpen = (next) => {
    open = next;
    host.hidden = !next;
    host.inert = !next;
    if (next) {
      lastFocus = document.activeElement;
      focusFirst(pane);
    } else {
      restoreFocus(lastFocus);
    }
  };

  const close = () => setOpen(false);

  host.querySelectorAll('[data-os-sc-pane-domains]').forEach((block) => {
    const attr = block.dataset.osScPaneDomains;
    const toggleInput = host.querySelector(`[data-${attr}]`);
    const sync = () => {
      block.hidden = !toggleInput?.checked;
    };
    toggleInput?.addEventListener('change', sync);
    sync();
  });

  host.querySelector('.za-right-pane__close')?.addEventListener('click', close);
  const footerBtns = [...host.querySelectorAll('.za-right-pane__footer .za-btn')];
  footerBtns[0]?.addEventListener('click', close);
  footerBtns[1]?.addEventListener('click', () => {
    showNotification({
      variant: 'success',
      text: 'Access restriction settings saved.',
      duration: 3000,
    });
    close();
  });

  host.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      close();
    }
  });

  return {
    open: (title) => {
      const titleEl = host.querySelector('.za-right-pane__title');
      if (titleEl && title) titleEl.textContent = title;
      setOpen(true);
    },
    close,
  };
}

function securityControlsHtml() {
  return `
    <div class="os-security-controls" data-os-panel="security-controls" hidden>
      <p class="os-security-controls__intro">
        You can control access to data/views in your organization by applying appropriate security restrictions
        ${scHelpBtn('Security Controls')}
      </p>

      ${tabs({
        tier: 'primary',
        labels: ['Access Restriction', 'IP Restriction', 'Code Studio Allowed Domains'],
        selected: 0,
        name: 'os-sc-primary',
        cls: 'os-security-controls__primary-tabs',
      })}

      <div class="os-security-controls__body">
        <div class="os-security-controls__primary-panel" data-os-sc-primary="access">
          ${scToggleRow({
            label: 'Access Restriction',
            checked: true,
            dataAttr: 'os-sc-access-enabled',
            desc: 'Control access to various sharing and publishing options available in Zoho Analytics',
          })}
          <div class="os-security-controls__access-body" data-os-sc-access-body>
            ${scAccessMatrixHtml()}
          </div>
        </div>

        <div class="os-security-controls__primary-panel" data-os-sc-primary="ip" hidden>
          ${scToggleRow({
            label: 'IP Restriction',
            checked: true,
            dataAttr: 'os-sc-ip-enabled',
            desc: 'Configure allowed IP ranges from which your organization data in Zoho Analytics can be accessed',
          })}

          <div class="os-security-controls__ip-config" data-os-sc-ip-config>
            ${scToggleRow({
              label: 'Account Settings',
              checked: false,
              dataAttr: 'os-sc-account-settings',
              bordered: false,
            })}

            <div class="os-security-controls__ip-ranges" data-os-sc-org-ranges hidden>
              <p class="os-security-controls__sub-label">Specify allowed IP ranges:</p>
              <div class="os-security-controls__ip-list" data-os-sc-ip-list>
                ${scIpRangeRow(0)}
              </div>
              ${link({ label: '+ Add New IP Range', cls: 'os-security-controls__add-ip' })}
              ${checkbox({
                label: 'Apply IP restriction for publicly accessible views',
                name: 'scPublicIp',
                cls: 'os-security-controls__check',
              })}
              ${scApplyFooter()}
            </div>

            <section class="os-security-controls__section os-security-controls__section--ws" aria-labelledby="os-sc-ws-ip-title">
              <div class="os-security-controls__ws-toolbar">
                <h2 class="os-security-controls__section-title" id="os-sc-ws-ip-title">Workspace Level Restriction</h2>
                ${searchField({
                  placeholder: 'Search Workspace',
                  label: 'Search Workspace',
                  cls: 'os-security-controls__ws-search',
                  id: 'os-sc-ip-ws-search',
                })}
              </div>
              <div class="os-security-controls__table-wrap">
                ${scIpWorkspaceTableHtml()}
              </div>
              <p class="os-security-controls__empty-inline" data-os-sc-ip-ws-empty hidden>No Matching Workspaces !!</p>
            </section>
          </div>
        </div>

        <div class="os-security-controls__primary-panel" data-os-sc-primary="code" hidden>
          <section class="os-security-controls__section" aria-labelledby="os-sc-code-title">
            <h2 class="os-security-controls__section-title" id="os-sc-code-title">Allowed Domains for Code Studio</h2>
            <p class="os-security-controls__section-desc">
              Add trusted domains that Code Studio can access for operations. Only approved domains will be permitted in API calls from code studio.
            </p>
            <div class="os-security-controls__empty" data-os-sc-domains-empty>
              <p class="os-security-controls__empty-title">No Domains configured</p>
              <p class="os-security-controls__empty-desc">
                To improve the security of Code Studio operations, add trusted domains that Codestudio can access. Only approved domains will be permitted in API
              </p>
              ${link({ label: 'How to configure domain?', cls: 'os-security-controls__how-link' })}
            </div>
            <div class="os-security-controls__table-wrap" data-os-sc-domains-table hidden></div>
            ${button({ primary: true, label: 'Add Domain', cls: 'os-security-controls__add-domain' })}
          </section>
        </div>
      </div>
    </div>`;
}

function initSecurityControls(root) {
  const panel = root.querySelector('.os-security-controls');
  if (!panel) return;

  const primaryIds = ['access', 'ip', 'code'];
  const primaryTabs = panel.querySelector('.os-security-controls__primary-tabs');
  const primaryPanels = panel.querySelectorAll('[data-os-sc-primary]');

  const showPrimary = (index) => {
    const id = primaryIds[index] ?? primaryIds[0];
    primaryPanels.forEach((el) => {
      el.hidden = el.dataset.osScPrimary !== id;
    });
  };

  if (primaryTabs) {
    primaryTabs.addEventListener('click', (event) => {
      const tab = event.target.closest('.za-tabs__tab');
      if (!tab || !primaryTabs.contains(tab)) return;
      showPrimary(Number(tab.dataset.tabsIndex));
    });
    showPrimary(0);
  }

  const accessToggle = panel.querySelector('[data-os-sc-access-enabled]');
  const accessBody = panel.querySelector('[data-os-sc-access-body]');
  const syncAccessBody = () => {
    if (accessBody && accessToggle) accessBody.hidden = !accessToggle.checked;
  };
  accessToggle?.addEventListener('change', syncAccessBody);
  syncAccessBody();

  const accessPane = createAccessRestrictionPane();
  panel.addEventListener('click', (event) => {
    const editBtn = event.target.closest('[data-os-sc-access-edit]');
    if (!editBtn || !panel.contains(editBtn)) return;
    const kind = editBtn.dataset.osScAccessEdit;
    if (kind === 'account') {
      accessPane.open('Access Restriction for Organization');
      return;
    }
    const row = editBtn.closest('[data-os-sc-access-ws]');
    const name = row?.dataset.osScWsName || 'Workspace';
    accessPane.open(`Access Restriction for ${name}`);
  });

  const wsSearch = panel.querySelector('#os-sc-access-ws-search');
  const wsBody = panel.querySelector('[data-os-sc-access-ws-body]');
  const wsEmpty = panel.querySelector('[data-os-sc-access-ws-empty]');
  const filterAccessWorkspaces = () => {
    if (!wsBody) return;
    const q = (wsSearch?.value || '').trim().toLowerCase();
    let visible = 0;
    wsBody.querySelectorAll('[data-os-sc-access-ws]').forEach((row) => {
      const match = !q || (row.dataset.osScWsName || '').toLowerCase().includes(q);
      row.hidden = !match;
      if (match) visible += 1;
    });
    if (wsEmpty) wsEmpty.hidden = visible > 0;
  };
  wsSearch?.addEventListener('input', filterAccessWorkspaces);

  const ipToggle = panel.querySelector('[data-os-sc-ip-enabled]');
  const ipConfig = panel.querySelector('[data-os-sc-ip-config]');
  const syncIpConfig = () => {
    if (ipConfig && ipToggle) ipConfig.hidden = !ipToggle.checked;
  };
  ipToggle?.addEventListener('change', syncIpConfig);
  syncIpConfig();

  const accountToggle = panel.querySelector('[data-os-sc-account-settings]');
  const orgRanges = panel.querySelector('[data-os-sc-org-ranges]');
  const syncOrgRanges = () => {
    if (orgRanges && accountToggle) orgRanges.hidden = !accountToggle.checked;
  };
  accountToggle?.addEventListener('change', syncOrgRanges);
  syncOrgRanges();

  const ipWsSearch = panel.querySelector('#os-sc-ip-ws-search');
  const ipWsEmpty = panel.querySelector('[data-os-sc-ip-ws-empty]');
  const filterIpWorkspaces = () => {
    const q = (ipWsSearch?.value || '').trim().toLowerCase();
    let visible = 0;
    panel.querySelectorAll('[data-os-sc-ws-row]').forEach((row) => {
      const match = !q || (row.dataset.osScWsName || '').toLowerCase().includes(q);
      row.hidden = !match;
      if (match) visible += 1;
    });
    if (ipWsEmpty) ipWsEmpty.hidden = visible > 0;
  };
  ipWsSearch?.addEventListener('input', filterIpWorkspaces);

  const ipList = panel.querySelector('[data-os-sc-ip-list]');
  const syncIpRemoveButtons = () => {
    if (!ipList) return;
    const rows = ipList.querySelectorAll('[data-os-sc-ip-row]');
    rows.forEach((row) => {
      const removeBtn = row.querySelector('.os-security-controls__ip-remove');
      if (removeBtn) removeBtn.hidden = rows.length < 2;
    });
  };

  panel.querySelector('.os-security-controls__add-ip')?.addEventListener('click', (event) => {
    event.preventDefault();
    if (!ipList) return;
    const index = ipList.querySelectorAll('[data-os-sc-ip-row]').length;
    ipList.insertAdjacentHTML('beforeend', scIpRangeRow(index));
    syncIpRemoveButtons();
  });

  ipList?.addEventListener('click', (event) => {
    const removeBtn = event.target.closest('.os-security-controls__ip-remove');
    if (!removeBtn || !ipList.contains(removeBtn)) return;
    removeBtn.closest('[data-os-sc-ip-row]')?.remove();
    syncIpRemoveButtons();
  });
  syncIpRemoveButtons();

  const workspaceEditDialog = createDialog({
    title: 'Workspace Level Restriction',
    showDescription: false,
    width: '480px',
    height: 'auto',
    cls: 'za-dialog--hug os-security-controls__dialog',
    body: `
      <div class="os-security-controls__dialog-body">
        <p class="os-security-controls__sub-label" data-os-sc-ws-dialog-name>Workspace</p>
        <p class="os-security-controls__sub-label">Specify allowed IP ranges:</p>
        <div class="os-security-controls__ip-list">
          ${scIpRangeRow(0)}
        </div>
        ${checkbox({
          label: 'Apply IP restriction for publicly accessible views',
          name: 'scWsPublicIp',
          cls: 'os-security-controls__check',
        })}
        ${checkbox({
          label: 'Apply Account Settings IP Ranges',
          name: 'scWsApplyAccount',
          checked: true,
          cls: 'os-security-controls__check',
        })}
      </div>`,
    actions: [
      { label: 'Cancel', primary: false, onClick: ({ close }) => close() },
      {
        label: 'Save',
        primary: true,
        onClick: ({ close }) => {
          showNotification({
            variant: 'success',
            text: 'Workspace IP restriction saved.',
            duration: 3000,
          });
          close();
        },
      },
    ],
  });

  panel.querySelectorAll('[data-os-sc-ws-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const row = btn.closest('[data-os-sc-ws-row]');
      const name = row?.dataset.osScWsName || 'Workspace';
      const nameEl = workspaceEditDialog.dialogEl?.querySelector('[data-os-sc-ws-dialog-name]');
      if (nameEl) nameEl.textContent = name;
      workspaceEditDialog.open();
    });
  });

  let codeDomains = [];

  const domainInput = () =>
    domainDialog.dialogEl?.querySelector('#os-sc-add-domain-input');

  const domainDialog = createDialog({
    title: 'Add Domain',
    showDescription: false,
    width: '440px',
    height: 'auto',
    cls: 'za-dialog--hug os-security-controls__dialog',
    body: `
      <div class="os-security-controls__dialog-body">
        ${textField({
          label: 'Domain name',
          placeholder: 'e.g. finepick.com',
          name: 'scAddDomain',
          id: 'os-sc-add-domain-input',
          cls: 'os-security-controls__domain-input',
        })}
      </div>`,
    actions: [
      {
        label: 'Cancel',
        primary: false,
        onClick: ({ close }) => {
          const input = domainInput();
          if (input) input.value = '';
          close();
        },
      },
      {
        label: 'Add',
        primary: true,
        onClick: ({ close }) => {
          const input = domainInput();
          const value = input?.value?.trim();
          if (!value) {
            showNotification({
              variant: 'error',
              text: 'Enter a domain name.',
              duration: 3000,
            });
            return;
          }
          codeDomains.push({ domain: value });
          renderCodeDomains();
          if (input) input.value = '';
          showNotification({
            variant: 'success',
            text: 'Domain added to whitelist.',
            duration: 3000,
          });
          close();
        },
      },
    ],
  });

  const renderCodeDomains = () => {
    const empty = panel.querySelector('[data-os-sc-domains-empty]');
    const wrap = panel.querySelector('[data-os-sc-domains-table]');
    if (!empty || !wrap) return;

    if (!codeDomains.length) {
      empty.hidden = false;
      wrap.hidden = true;
      wrap.innerHTML = '';
      return;
    }

    empty.hidden = true;
    wrap.hidden = false;
    const head = `
      <div class="za-table__head">
        <div class="za-table__row" role="row">
          ${tableTh('Domain Name', { help: false, className: 'os-security-controls__col--domain' })}
          ${tableTh('Actions', { help: false, className: 'os-security-controls__col--domain-actions' })}
        </div>
      </div>`;
    const rows = codeDomains.map((item, index) => `
      <div class="za-table__row" role="row" data-os-sc-domain-row data-os-sc-domain="${esc(item.domain)}">
        ${tableCellText({ title: item.domain, className: 'os-security-controls__col--domain' })}
        ${tableCellControl(
          `<div class="os-security-controls__row-actions">
            <button type="button" class="os-security-controls__icon-btn" data-os-sc-domain-delete data-index="${index}" aria-label="Delete ${esc(item.domain)}">
              ${icon('ZR-trash', { size: 14 })}
            </button>
          </div>`,
          { className: 'os-security-controls__col--domain-actions' },
        )}
      </div>`).join('');
    wrap.innerHTML = table({
      cls: 'os-security-controls__table os-security-controls__table--domains',
      html: `${head}<div class="za-table__body">${rows}</div>`,
    });
  };

  panel.querySelector('.os-security-controls__add-domain')?.addEventListener('click', () => {
    domainDialog.open();
    focusFirst(domainDialog.dialogEl);
  });

  panel.addEventListener('click', (event) => {
    const deleteBtn = event.target.closest('[data-os-sc-domain-delete]');
    if (deleteBtn && panel.contains(deleteBtn)) {
      const index = Number(deleteBtn.dataset.index);
      if (!Number.isNaN(index)) {
        codeDomains.splice(index, 1);
        renderCodeDomains();
        showNotification({
          variant: 'success',
          text: 'Domain removed from whitelist.',
          duration: 3000,
        });
      }
    }
  });

  panel.querySelectorAll('.os-security-controls__apply').forEach((btn) => {
    btn.addEventListener('click', () => {
      showNotification({
        variant: 'success',
        text: 'Security control settings applied.',
        duration: 3000,
      });
    });
  });
}

function genaiHelpBtn(label) {
  return `
    <button type="button" class="os-genai__help" aria-label="Help: ${esc(label)}">
      ${TABLE_HELP_ICON}
    </button>`;
}

function genaiAuthBannerHtml(message) {
  const needAuth = genaiNeedsExternalAuth();
  return `
    <p class="os-genai__auth-banner" role="status" data-os-genai-auth-banner${needAuth ? '' : ' hidden'}>
      ${esc(message)}
      ${link({ label: 'Authenticate now', cls: 'os-genai__auth-now' }).replace(
        '<button ',
        '<button type="button" data-os-genai-auth-now ',
      )}
    </p>`;
}

function syncGenaiAuthBanners(root) {
  const needAuth = genaiNeedsExternalAuth();
  root.querySelectorAll('[data-os-genai-auth-banner]').forEach((el) => {
    el.hidden = !needAuth;
  });
}

function genaiSkillRow(skill) {
  const noteBlock = skill.note
    ? `<p class="os-genai__skill-note"><strong>Note:</strong> ${esc(skill.note)}</p>`
    : '';

  const descHtml = skill.desc
    ? ` ${esc(skill.desc)}`
    : '';

  /* v3: PM — sub-content text only, no child checkboxes */
  const checkHtml = (genaiVariant() === 'v3' || genaiIsFlatPmVariant())
    ? ''
    : checkbox({
      label: '',
      ariaLabel: skill.label,
      checked: !!skill.checked,
      name: 'genaiSkill',
      value: skill.id,
      id: `os-genai-skill-${skill.id}`,
      cls: 'os-genai__skill-check',
    });

  return `
    <div class="os-genai__skill" data-os-genai-skill="${esc(skill.id)}">
      <div class="os-genai__skill-info">
        <div class="os-genai__skill-row">
          ${checkHtml}
          <div class="os-genai__skill-copy">
            <p class="os-genai__skill-text">
              <strong class="os-genai__skill-name">${esc(skill.label)}${skill.desc ? ':' : ''}</strong>${descHtml}
            </p>
            ${noteBlock}
          </div>
        </div>
      </div>
    </div>`;
}

function genaiGroupLlmHtml(group, { visible = true } = {}) {
  return `
    <div class="os-genai__group-llm${visible ? '' : ' is-concealed'}" data-os-genai-group-llm="${esc(group.id)}"${visible ? '' : ' aria-hidden="true"'}>
      <span class="os-genai__vendor-label">LLM</span>
      ${selectField({
        label: `LLM for ${group.title}`,
        value: group.llm,
        id: `os-genai-llm-${group.id}`,
        cls: 'os-genai__vendor-select',
      }).replace(
        'class="za-input-field',
        `data-os-genai-llm-wrap="${esc(group.id)}" class="za-input-field`,
      )}
    </div>`;
}

function genaiCapabilityCheckHtml(item) {
  const llmVisible = !!item.checked;
  return `
    <div class="os-genai__capability-row" data-os-genai-skill="${esc(item.id)}">
      <div class="os-genai__skill-row os-genai__capability-row__main">
        ${checkbox({
          label: '',
          ariaLabel: item.label,
          checked: !!item.checked,
          name: 'genaiCapability',
          value: item.id,
          id: `os-genai-skill-${item.id}`,
          cls: 'os-genai__skill-check',
        })}
        <span class="os-genai__group-title">${esc(item.label)}</span>
      </div>
      ${genaiGroupLlmHtml({ id: item.id, title: item.label, llm: item.llm }, { visible: llmVisible })}
    </div>`;
}

function genaiSkillTagsHtml(tags = []) {
  if (!tags.length) return '';
  return `
    <div class="os-genai__skill-tags">
      ${tags.map((t) => `<span class="os-genai__skill-tag">${esc(t)}</span>`).join('')}
    </div>`;
}

/** v4 expand body: description + related tags (no child checkboxes). */
function genaiExpandDetailHtml(group) {
  const parts = [];
  if (group.desc) {
    parts.push(`<p class="os-genai__group-desc">${esc(group.desc)}</p>`);
  }
  if (group.tags?.length) {
    parts.push(genaiSkillTagsHtml(group.tags));
  }
  (group.details || []).forEach((detail) => {
    parts.push(`
      <div class="os-genai__detail">
        <p class="os-genai__detail-title">${esc(detail.label)}</p>
        ${detail.desc ? `<p class="os-genai__group-desc">${esc(detail.desc)}</p>` : ''}
        ${genaiSkillTagsHtml(detail.tags || [])}
      </div>`);
  });
  return parts.join('');
}

function genaiSkillGroupHtml(group) {
  const isV4 = genaiIsFlatPmVariant();
  const skillsHtml = !isV4 && group.skills.length
    ? group.skills.map(genaiSkillRow).join('')
    : '';
  const bodyInner = isV4 ? genaiExpandDetailHtml(group) : skillsHtml;
  const hasParentCheck = genaiHasParentCheck();

  const parentCheck = hasParentCheck
    ? checkbox({
      label: '',
      ariaLabel: `Enable ${group.title}`,
      checked: group.checked !== false,
      name: 'genaiParent',
      value: group.id,
      id: `os-genai-parent-${group.id}`,
      cls: 'os-genai__parent-check',
    }).replace(
      '<label ',
      `<label data-os-genai-parent-check="${esc(group.id)}" `,
    )
    : '';

  /* v2/v3/v4 order: chevron → checkbox → title. v1: chevron + title only. */
  const groupLead = hasParentCheck
    ? `
        <div class="os-genai__group-lead">
          <button type="button" class="os-genai__group-chevron-btn" aria-expanded="${group.open ? 'true' : 'false'}"
                  data-os-genai-group-toggle aria-controls="os-genai-group-${esc(group.id)}"
                  aria-label="${esc(group.title)}">
            <span class="os-genai__group-chevron" aria-hidden="true">${CHEVRON}</span>
          </button>
          ${parentCheck}
          <button type="button" class="os-genai__group-toggle" aria-expanded="${group.open ? 'true' : 'false'}"
                  data-os-genai-group-toggle aria-controls="os-genai-group-${esc(group.id)}">
            <span class="os-genai__group-title">${esc(group.title)}</span>
          </button>
        </div>`
    : `
        <button type="button" class="os-genai__group-toggle" aria-expanded="${group.open ? 'true' : 'false'}"
                data-os-genai-group-toggle aria-controls="os-genai-group-${esc(group.id)}">
          <span class="os-genai__group-chevron" aria-hidden="true">${CHEVRON}</span>
          <span class="os-genai__group-title">${esc(group.title)}</span>
        </button>`;

  /* v2/v3/v4: parent checkbox; v1: any child checked → show LLM */
  const llmVisible = hasParentCheck
    ? group.checked !== false
    : group.skills.some((s) => !!s.checked);

  return `
    <section class="os-genai__group${group.open ? ' is-open' : ''}" data-os-genai-group="${esc(group.id)}">
      <div class="os-genai__group-bar">
        ${groupLead}
        ${genaiGroupLlmHtml(group, { visible: llmVisible })}
      </div>
      <div class="os-genai__group-body" id="os-genai-group-${esc(group.id)}"
           aria-hidden="${group.open ? 'false' : 'true'}">
        <div class="os-genai__group-body-inner">
          ${bodyInner}
        </div>
      </div>
    </section>`;
}

function genaiVendorLogo(vendor) {
  if (vendor.logoIcon) {
    const extra = vendor.logoIcon === 'ZR-zia' ? ' os-genai__vendor-logo--zia' : '';
    return `<span class="os-genai__vendor-logo os-genai__vendor-logo--icon${extra}" aria-hidden="true">${icon(vendor.logoIcon, { size: 24 })}</span>`;
  }
  if (vendor.logo) {
    return `<img class="os-genai__vendor-logo" src="${esc(vendor.logo)}" alt="" width="24" height="24" />`;
  }
  const initials = vendor.initials
    || vendor.name.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase()
    || '?';
  return `<span class="os-genai__vendor-initials" aria-hidden="true">${esc(initials)}</span>`;
}

function genaiModeBadge(mode) {
  const kind = mode === 'BYOK' ? 'byok' : 'zks';
  return status({
    status: kind === 'byok' ? 'progress' : 'success',
    label: mode,
    showIcon: false,
    cls: `os-genai__mode-badge os-genai__mode-badge--${kind}`,
  });
}

function genaiAuthTableHtml() {
  const head = `
    <div class="za-table__head">
      <div class="za-table__row" role="row">
        ${tableTh('AI Vendor', { help: false, className: 'os-genai__col--vendor' })}
        ${tableTh('Total Tokens Consumed (This Month)', { help: false, className: 'os-genai__col--tokens' })}
        ${tableTh('Authentication mode', { help: false, className: 'os-genai__col--mode' })}
        ${tableTh('Status', { help: false, className: 'os-genai__col--status' })}
        ${tableTh('', { help: false, showText: false, className: 'os-genai__col--actions' })}
      </div>
    </div>`;

  const rows = GENAI_VENDORS.map((v) => `
    <div class="za-table__row" role="row" data-os-genai-vendor="${esc(v.id)}">
      ${tableCellText({
        title: v.name,
        className: 'os-genai__col--vendor',
        prefix: genaiVendorLogo(v),
      })}
      ${tableCellControl(
        `<span class="os-genai__token-cell">
          <span class="os-genai__token-value">${esc(v.tokens)}</span>
          ${link({ label: 'View Usage Dashboard', cls: 'os-genai__usage-dash' }).replace(
            '<button ',
            `<button type="button" data-os-genai-usage-dash="${esc(v.id)}" `,
          )}
        </span>`,
        { className: 'os-genai__col--tokens' },
      )}
      ${tableCellControl(genaiModeBadge(v.mode), { className: 'os-genai__col--mode' })}
      ${tableCellText({ title: v.status, className: 'os-genai__col--status' })}
      ${tableCellControl(
        link({ label: v.action, cls: 'os-genai__edit-config' }).replace(
          '<button ',
          `<button data-os-genai-edit="${esc(v.id)}" `,
        ),
        { className: 'os-genai__col--actions' },
      )}
    </div>`).join('');

  return table({
    cls: 'os-genai__auth-table',
    html: `${head}<div class="za-table__body">${rows}</div>`,
  });
}

function genaiUsageBarHtml({ used, total, variant = 'zks', label }) {
  const pct = total > 0 ? Math.round((used / total) * 100) : 0;
  const fillCls = variant === 'bonus'
    ? 'os-genai__usage-bar-fill os-genai__usage-bar-fill--bonus'
    : 'os-genai__usage-bar-fill';
  const barCls = variant === 'bonus'
    ? 'os-genai__usage-bar os-genai__usage-bar--bonus'
    : 'os-genai__usage-bar';
  return `
    <div class="${barCls}" role="progressbar" aria-valuenow="${used}" aria-valuemin="0" aria-valuemax="${total}" aria-label="${esc(label)}">
      <div class="${fillCls}" style="width: ${pct}%"></div>
    </div>`;
}

function genaiUsageSegStyle(pct, { minPx = 0 } = {}) {
  if (minPx > 0 && pct > 0) {
    return `flex:0 0 ${pct}%;width:${pct}%;min-width:${minPx}px;max-width:none`;
  }
  return `flex:0 0 ${pct}%;width:${pct}%;max-width:${pct}%`;
}

/** v6: one pool bar — solid used | black tick | hatch remaining. */
function genaiUsagePoolBarHtml({ label, used, remain, total, usedMod, remainMod, legend }) {
  const fmt = (n) => n.toLocaleString('en-US');
  const usedPct = total > 0 ? (used / total) * 100 : 0;
  const remainPct = total > 0 ? (remain / total) * 100 : 0;
  const legendHtml = legend?.length
    ? `
      <ul class="os-genai__usage-legend os-genai__usage-legend--pool">
        ${legend.map((item) => `
          <li class="os-genai__usage-legend-item">
            <span class="os-genai__usage-legend-dot os-genai__usage-legend-dot--${item.mod}" aria-hidden="true"></span>
            <span class="os-genai__usage-legend-label">${esc(item.label)}</span>
          </li>`).join('')}
      </ul>`
    : '';
  return `
    <div class="os-genai__usage-pool">
      <div class="os-genai__usage-pool-head">
        <p class="os-genai__usage-pool-title">${esc(label)}</p>
        <p class="os-genai__usage-pool-meta">${fmt(used)} used · ${fmt(remain)} remaining</p>
      </div>
      <div
        class="os-genai__usage-bar os-genai__usage-bar--stacked os-genai__usage-bar--pool"
        role="progressbar"
        aria-valuenow="${used}"
        aria-valuemin="0"
        aria-valuemax="${total}"
        aria-label="${esc(label)}"
      >
        ${used > 0 ? `<span class="os-genai__usage-bar-seg os-genai__usage-bar-seg--${usedMod}" style="${genaiUsageSegStyle(usedPct, { minPx: 16 })}"></span>` : ''}
        ${used > 0 && remain > 0 ? `<span class="os-genai__usage-bar-marker os-genai__usage-bar-marker--${usedMod}" aria-hidden="true"></span>` : ''}
        ${remain > 0 ? `<span class="os-genai__usage-bar-seg os-genai__usage-bar-seg--${remainMod}" style="${genaiUsageSegStyle(remainPct)}"></span>` : ''}
      </div>
      ${legendHtml}
    </div>`;
}

function genaiUsagePctCell(pct) {
  return `<span class="os-genai__usage-pct-label">${pct}%</span>`;
}

function genaiUsageHtml() {
  const { zks, bonus, vendors, agents, note: noteText } = GENAI_USAGE;

  const variant = genaiVariant();
  const isUsageV6 = variant === 'v6';
  const isUsageV7 = variant === 'v7';
  const isUsageNewCredits = isUsageV6 || isUsageV7;
  /* Screenshot values (v6/v7): 5,000 AI + 20,000 Zoho LLM; 2,150 used · 9%. */
  const aiTotal = isUsageNewCredits ? 5000 : zks.total;
  const llmTotal = isUsageNewCredits ? 20000 : bonus.total;
  const totalAvailable = aiTotal + llmTotal;
  /* AI Credits first; Zoho LLM starts only after AI Credits are exhausted. */
  const zksUsed = isUsageNewCredits ? 2150 : Math.min(zks.used, zks.total);
  const bonusUsed = zksUsed < aiTotal
    ? 0
    : (isUsageNewCredits ? 0 : Math.min(bonus.used, bonus.total));
  const usedTotal = zksUsed + bonusUsed;
  const remainingTotal = Math.max(0, totalAvailable - usedTotal);
  const pctUsed = totalAvailable > 0 ? Math.round((usedTotal / totalAvailable) * 100) : 0;
  const bonusRemain = Math.max(0, llmTotal - bonusUsed);
  const zksRemain = Math.max(0, aiTotal - zksUsed);
  /* Bar L→R: Bonus (green) → ZKS (blue) → Remaining */
  const pctOfTotal = (n) => (totalAvailable > 0 ? (n / totalAvailable) * 100 : 0);
  const zksSegPct = pctOfTotal(zksUsed);
  const bonusSegPct = pctOfTotal(bonusUsed);
  const freeSegPct = Math.max(0, 100 - zksSegPct - bonusSegPct);
  const fmt = (n) => n.toLocaleString('en-US');
  const usageBarInner = (isUsageV6 || isUsageV7)
    ? ''
    : `
            <span
              class="os-genai__usage-bar-seg os-genai__usage-bar-seg--bonus"
              style="${genaiUsageSegStyle(bonusSegPct, { minPx: bonusUsed > 0 ? 16 : 0 })}"
            ></span>
            <span
              class="os-genai__usage-bar-seg os-genai__usage-bar-seg--zks"
              style="${genaiUsageSegStyle(zksSegPct)}"
            ></span>
            <span
              class="os-genai__usage-bar-seg os-genai__usage-bar-seg--free"
              style="${genaiUsageSegStyle(freeSegPct)}"
            ></span>`;
  const usageV6Pools = `
          <div class="os-genai__usage-pools">
            ${genaiUsagePoolBarHtml({
              label: 'AI Credits',
              used: zksUsed,
              remain: zksRemain,
              total: aiTotal,
              usedMod: 'zks',
              remainMod: 'zks-remain',
              legend: [
                { mod: 'zks', label: 'AI Credits used' },
                { mod: 'zks-remain', label: 'AI Credits remaining' },
              ],
            })}
            ${genaiUsagePoolBarHtml({
              label: 'Zoho LLM Credits',
              used: bonusUsed,
              remain: bonusRemain,
              total: llmTotal,
              usedMod: 'bonus',
              remainMod: 'bonus-remain',
              legend: [
                { mod: 'bonus', label: 'Zoho LLM Credits used' },
                { mod: 'bonus-remain', label: 'Zoho LLM Credits remaining' },
              ],
            })}
          </div>`;
  const usageV7Combined = `
          <div
            class="os-genai__usage-bar os-genai__usage-bar--stacked os-genai__usage-bar--combined"
            role="progressbar"
            aria-valuenow="${usedTotal}"
            aria-valuemin="0"
            aria-valuemax="${totalAvailable}"
            aria-label="Total credit usage"
          >
            <span class="os-genai__usage-bar-pool os-genai__usage-bar-pool--ai" style="${genaiUsageSegStyle(pctOfTotal(aiTotal))}">
              ${zksUsed > 0 ? `<span class="os-genai__usage-bar-seg os-genai__usage-bar-seg--zks" style="${genaiUsageSegStyle(aiTotal > 0 ? (zksUsed / aiTotal) * 100 : 0)}"></span>` : ''}
              ${zksRemain > 0 ? `<span class="os-genai__usage-bar-seg os-genai__usage-bar-seg--zks-remain"></span>` : ''}
            </span>
            <span class="os-genai__usage-bar-pool os-genai__usage-bar-pool--llm" style="${genaiUsageSegStyle(pctOfTotal(llmTotal))}">
              ${bonusUsed > 0 ? `<span class="os-genai__usage-bar-seg os-genai__usage-bar-seg--bonus" style="${genaiUsageSegStyle(llmTotal > 0 ? (bonusUsed / llmTotal) * 100 : 0)}"></span>` : ''}
              ${bonusRemain > 0 ? `<span class="os-genai__usage-bar-seg os-genai__usage-bar-seg--available"></span>` : ''}
            </span>
          </div>
          <div class="os-genai__usage-legend-row">
            <ul class="os-genai__usage-legend os-genai__usage-legend--combined" style="${genaiUsageSegStyle(pctOfTotal(aiTotal))}">
              <li class="os-genai__usage-legend-item">
                <span class="os-genai__usage-legend-dot os-genai__usage-legend-dot--zks" aria-hidden="true"></span>
                <span class="os-genai__usage-legend-label">AI Credits:</span>
                <span class="os-genai__usage-legend-value">${fmt(zksUsed)}</span>
                <span class="os-genai__usage-legend-label">used of ${fmt(aiTotal)}</span>
              </li>
            </ul>
            <ul class="os-genai__usage-legend os-genai__usage-legend--combined" style="${genaiUsageSegStyle(pctOfTotal(llmTotal))}">
              <li class="os-genai__usage-legend-item">
                <span class="os-genai__usage-legend-dot os-genai__usage-legend-dot--bonus" aria-hidden="true"></span>
                <span class="os-genai__usage-legend-label">Zoho LLM Credits:</span>
                <span class="os-genai__usage-legend-value">${fmt(bonusUsed)}</span>
                <span class="os-genai__usage-legend-label">used of ${fmt(llmTotal)}</span>
              </li>
            </ul>
          </div>`;

  const vendorHead = `
    <div class="za-table__head">
      <div class="za-table__row" role="row">
        ${tableTh('AI Vendor', { help: false, className: 'os-genai__usage-col--name' })}
        ${tableTh('Credits Used', { help: false, className: 'os-genai__usage-col--credits' })}
        ${tableTh('% of Total', { help: false, className: 'os-genai__usage-col--pct' })}
      </div>
    </div>`;
  const vendorRows = vendors.map((v) => `
    <div class="za-table__row" role="row">
      ${tableCellText({ title: v.name, className: 'os-genai__usage-col--name' })}
      ${tableCellControl(
        `<span class="os-genai__usage-credit-val">${esc(String(v.credits))}</span>`,
        { className: 'os-genai__usage-col--credits' },
      )}
      ${tableCellControl(genaiUsagePctCell(v.pct), { className: 'os-genai__usage-col--pct' })}
    </div>`).join('');

  const agentHead = `
    <div class="za-table__head">
      <div class="za-table__row" role="row">
        ${tableTh('Agent', { help: false, className: 'os-genai__usage-col--agent' })}
        ${tableTh('Sessions', { help: false, className: 'os-genai__usage-col--sessions' })}
        ${tableTh('Credits', { help: false, className: 'os-genai__usage-col--agent-credits' })}
        ${tableTh('Last Active', { help: false, className: 'os-genai__usage-col--active' })}
      </div>
    </div>`;
  const agentRows = agents.map((a) => `
    <div class="za-table__row" role="row">
      ${tableCellText({ title: a.name, className: 'os-genai__usage-col--agent' })}
      ${tableCellText({ title: String(a.sessions), className: 'os-genai__usage-col--sessions' })}
      ${tableCellControl(
        `<span class="os-genai__usage-credit-val">${esc(a.credits)}</span>`,
        { className: 'os-genai__usage-col--agent-credits' },
      )}
      ${tableCellControl(
        `<span class="os-genai__usage-last-active">${esc(a.lastActive)}</span>`,
        { className: 'os-genai__usage-col--active' },
      )}
    </div>`).join('');

  return `
    <div class="os-genai__usage">
      <div class="os-genai__usage-summary">
        <article class="os-genai__usage-total" aria-labelledby="os-genai-usage-total-title">
          <div class="os-genai__usage-total-head">
            <div class="os-genai__usage-total-head-main">
              ${isUsageNewCredits ? '' : `
              <span class="os-genai__usage-total-icon" aria-hidden="true">
                <svg class="za-icon os-genai__usage-total-icon-svg" width="24" height="24" viewBox="0 0 33 32" focusable="false">
                  <g fill="none" stroke="#000" stroke-width="1" stroke-linejoin="round" stroke-linecap="round">
                    <path d="M26.495 6.339c-0.111 0.069-0.209 0.125-0.306 0.167-2.030 1.168-4.059 2.335-6.075 3.517-1.696 0.987-2.474 2.877-1.96 4.671 0.737 2.572 3.642 3.739 5.977 2.405 2.043-1.168 4.087-2.363 6.13-3.531 0.097-0.056 0.181-0.111 0.292-0.167 0.056 0.083 0.111 0.153 0.139 0.222 0.445 0.778 0.904 1.557 1.348 2.335 1.070 1.863 0.459 4.156-1.39 5.227-5.922 3.434-11.858 6.853-17.793 10.273-1.877 1.084-4.156 0.459-5.241-1.418-2.363-4.087-4.726-8.174-7.076-12.261-1.084-1.891-0.473-4.184 1.404-5.268 5.908-3.406 11.83-6.825 17.738-10.231 1.877-1.084 4.17-0.473 5.268 1.418 0.473 0.806 0.931 1.612 1.39 2.405 0.042 0.069 0.083 0.139 0.139 0.236v0z" />
                    <path d="M20.601 14.374c-0.57-0.987-0.236-2.238 0.751-2.808s2.238-0.222 2.794 0.765c0.542 0.959 0.222 2.196-0.737 2.766s-2.238 0.236-2.808-0.737v0z" />
                    <path d="M17.724 1.849l-3.169-1.432c-2.002-0.904-4.365-0.292-5.685 1.474l-6.533 8.855 15.388-8.897z" />
                  </g>
                </svg>
              </span>`}
              <div class="os-genai__usage-total-head-copy">
                <h3 class="os-genai__usage-total-title" id="os-genai-usage-total-title">Total Credits</h3>
                <p class="os-genai__usage-total-includes">
                  Includes ${fmt(isUsageNewCredits ? aiTotal : zks.total)} ${isUsageNewCredits ? 'AI Credits' : 'ZKS Credits'} + ${fmt(isUsageNewCredits ? llmTotal : bonus.total)} ${isUsageNewCredits ? 'Zoho LLM Credits' : 'Zoho LLM Bonus Credits'}${isUsageV7 ? genaiHelpBtn('Includes') : ''}
                </p>
              </div>
            </div>
            <p class="os-genai__usage-total-summary">
              ${fmt(usedTotal)} of ${fmt(totalAvailable)} used
              <span class="os-genai__usage-total-summary-pct">· ${pctUsed}%</span>
            </p>
          </div>

          ${isUsageV7 ? usageV7Combined : isUsageV6 ? usageV6Pools : `
          <div
            class="os-genai__usage-bar os-genai__usage-bar--stacked"
            role="progressbar"
            aria-valuenow="${usedTotal}"
            aria-valuemin="0"
            aria-valuemax="${totalAvailable}"
            aria-label="Total credit usage"
          >
            ${usageBarInner}
          </div>`}

          ${isUsageV6 || isUsageV7 ? '' : `
          <ul class="os-genai__usage-legend">
            <li class="os-genai__usage-legend-item">
              <span class="os-genai__usage-legend-dot os-genai__usage-legend-dot--bonus" aria-hidden="true"></span>
              <span class="os-genai__usage-legend-label">Zoho LLM Bonus Credits:</span>
              <span class="os-genai__usage-legend-value">${fmt(bonusUsed)}</span>
            </li>
            <li class="os-genai__usage-legend-item">
              <span class="os-genai__usage-legend-dot os-genai__usage-legend-dot--zks" aria-hidden="true"></span>
              <span class="os-genai__usage-legend-label">ZKS Credits:</span>
              <span class="os-genai__usage-legend-value">${fmt(zksUsed)}</span>
            </li>
            <li class="os-genai__usage-legend-item">
              <span class="os-genai__usage-legend-dot os-genai__usage-legend-dot--free" aria-hidden="true"></span>
              <span class="os-genai__usage-legend-label">Remaining:</span>
              <span class="os-genai__usage-legend-value">${fmt(remainingTotal)}</span>
            </li>
          </ul>`}

          <div class="os-genai__usage-total-footer">
            ${button({
              primary: true,
              label: 'Buy Add-on Credits',
              cls: 'os-genai__usage-buy',
            }).replace('<button ', '<button type="button" data-os-genai-buy-credits ')}
            ${isUsageNewCredits ? '' : `
            <span class="os-genai__usage-total-cycle">
              <span class="os-genai__usage-total-cycle-icon" aria-hidden="true">${icon('ZR-calendar', { size: 14 })}</span>
              ${esc(zks.cycle)}
            </span>`}
            <span class="os-genai__usage-total-reset">${esc(isUsageNewCredits
              ? 'Zoho LLM credits reset in 26 days. AI Credits are one-time and don\'t reset'
              : zks.reset)}</span>
          </div>
        </article>
      </div>

      <section class="os-genai__usage-section os-genai__usage-consumption" aria-labelledby="os-genai-usage-consumption-title">
        <h3 class="os-genai__usage-section-title" id="os-genai-usage-consumption-title">
          Credit Consumption
        </h3>
        ${tabs({
          tier: 'secondary',
          labels: ['by AI Vendor', 'by Agent'],
          selected: 0,
          name: 'os-genai-usage-consumption',
          cls: 'os-genai__usage-consumption-tabs',
        })}
        <div class="os-genai__usage-consumption-panels">
          <div class="os-genai__usage-consumption-panel" data-os-genai-usage-consumption="vendor">
            <div class="os-genai__usage-table-wrap">
              ${table({
                cls: 'os-genai__usage-table os-genai__usage-table--vendors',
                html: `${vendorHead}<div class="za-table__body">${vendorRows}</div>`,
              })}
            </div>
          </div>
          <div class="os-genai__usage-consumption-panel" data-os-genai-usage-consumption="agent" hidden>
            <div class="os-genai__usage-table-wrap">
              ${table({
                cls: 'os-genai__usage-table os-genai__usage-table--agents',
                html: `${agentHead}<div class="za-table__body">${agentRows}</div>`,
              })}
            </div>
          </div>
        </div>
      </section>

      ${note({
        title: 'Note',
        text: noteText,
        icon: false,
        cls: 'os-genai__usage-note',
      })}
    </div>`;
}

function genaiPasswordField({ label, name, id, value = '••••••••••••••••' }) {
  return `
    <div class="os-genai__edit-field">
      <label class="za-input-label" for="${esc(id)}" data-os-genai-pane-field-label>${esc(label)}</label>
      ${textField({
        label,
        name,
        id,
        value,
        cls: 'os-genai__edit-input',
      }).replace('type="text"', 'type="password"')}
    </div>`;
}

function createGenaiConfigPane({ onAuthChange } = {}) {
  let activeVendorId = null;
  /* Unique name — HMR / re-init can leave multiple panes; radios must not share a name */
  const authModeName = `os-genai-auth-mode-${Math.random().toString(36).slice(2, 9)}`;

  /* Drop stale GenAI edit panes from prior inits (HMR) so radios/focus stay clean */
  document.querySelectorAll('.za-right-pane-backdrop:has(.os-genai__edit-pane)').forEach((el) => {
    el.remove();
  });

  const paneApi = createRightPane({
    title: 'Edit Configuration',
    showDescription: false,
    size: 'm',
    cls: 'os-genai__edit-pane',
    body: `
      <div class="os-genai__edit">
        <div class="os-genai__edit-vendor">
          <div class="os-genai__edit-vendor-lead">
            <span class="os-genai__edit-vendor-logo" data-os-genai-pane-logo></span>
            <span class="os-genai__edit-vendor-name" data-os-genai-pane-name>OpenAI</span>
            ${toggle({
              checked: true,
              label: '',
              ariaLabel: 'Vendor enabled',
              cls: 'os-genai__edit-toggle',
            }).replace('<input ', '<input data-os-genai-pane-enabled ')}
          </div>
        </div>

        <section class="os-genai__edit-mode" aria-labelledby="os-genai-pane-mode-title">
          <h3 class="os-genai__edit-heading" id="os-genai-pane-mode-title">Authentication Mode</h3>
          <div class="os-genai__edit-modes" role="radiogroup" aria-labelledby="os-genai-pane-mode-title">
            ${radio({
              name: authModeName,
              value: 'zks',
              label: 'Zoho Key Service (ZKS)',
              checked: true,
              cls: 'os-genai__edit-mode-radio',
            })}
            ${radio({
              name: authModeName,
              value: 'byok',
              label: 'Bring Your Own Key (BYOK)',
              checked: false,
              cls: 'os-genai__edit-mode-radio',
            })}
          </div>
        </section>

        <div class="os-genai__edit-zks" data-os-genai-pane-zks>
          <div class="os-genai__edit-widgets">
            ${widget({
              type: 'cornflower',
              title: '7.0K',
              description: 'Total Credits Consumed',
              showIcon: false,
              cls: 'os-genai__edit-widget',
            }).replace(
              'class="za-widget__title"',
              'class="za-widget__title" data-os-genai-pane-credits',
            )}
            ${widget({
              type: 'teal',
              title: '575.8K',
              description: 'Total Tokens Consumed',
              showIcon: false,
              cls: 'os-genai__edit-widget',
            }).replace(
              'class="za-widget__title"',
              'class="za-widget__title" data-os-genai-pane-tokens',
            )}
          </div>
        </div>

        <div class="os-genai__edit-byok" data-os-genai-pane-byok hidden>
          <div class="os-genai__edit-byok-header">
            <p class="os-genai__edit-hint">
              <span data-os-genai-pane-hint>Enter your OpenAI credentials to access the assistant.</span>
              ${link({ label: 'Learn More', cls: 'os-genai__edit-learn' }).replace(
                '<button ',
                '<button type="button" data-os-genai-pane-learn ',
              )}
            </p>
            ${link({ label: 'Remove Credentials', cls: 'os-genai__edit-remove' }).replace(
              '<button ',
              '<button type="button" data-os-genai-pane-remove ',
            )}
          </div>
          ${genaiPasswordField({
            label: 'OpenAI Org ID',
            name: 'genaiOrgId',
            id: 'os-genai-pane-org-id',
          })}
          ${genaiPasswordField({
            label: 'Secret Key',
            name: 'genaiSecret',
            id: 'os-genai-pane-secret',
          })}
        </div>

        <section class="os-genai__edit-caps" aria-labelledby="os-genai-pane-caps-title">
          <h3 class="os-genai__edit-heading" id="os-genai-pane-caps-title">
            GenAI capabilities used by integrated AI vendors
          </h3>
          <div class="os-genai__edit-caps-box" data-os-genai-pane-skills>
            <p class="os-genai__edit-caps-empty">No Feature Found</p>
          </div>
        </section>
      </div>`,
    actions: [
      { label: 'Cancel', primary: false, onClick: ({ close }) => close() },
      {
        label: 'Save',
        primary: true,
        onClick: ({ close }) => {
          const vendor = GENAI_VENDORS.find((v) => v.id === activeVendorId);
          const enabledEl = paneApi.paneEl?.querySelector('[data-os-genai-pane-enabled]');
          const modeEl = paneApi.paneEl?.querySelector(
            `input[name="${authModeName}"].za-radio__input:checked`,
          );
          if (vendor) {
            const enabled = !!enabledEl?.checked;
            vendor.status = enabled ? 'Enabled' : 'Disabled';
            vendor.action = enabled ? 'Edit Configuration' : 'Authenticate now';
            vendor.mode = modeEl?.value === 'byok' ? 'BYOK' : 'ZKS';
            onAuthChange?.(vendor);
          }
          showNotification({
            variant: 'success',
            text: 'AI vendor configuration saved.',
            duration: 3000,
          });
          close();
        },
      },
    ],
  });

  /* DS close control + live icon size (16×16 #ZR-close) */
  const editCloseBtn = paneApi.paneEl?.querySelector('.za-right-pane__close');
  if (editCloseBtn) {
    editCloseBtn.innerHTML = icon('ZR-close', { size: 16 });
  }

  const fillSkills = (llmLabel) => {
    const box = paneApi.paneEl?.querySelector('[data-os-genai-pane-skills]');
    if (!box) return;
    const skills = genaiAllCapabilityGroups()
      .filter((g) => g.llm === llmLabel)
      .flatMap((g) => (g.skills.length ? g.skills.map((s) => s.label) : [g.title]));
    box.innerHTML = skills.length
      ? `<ul class="os-genai__edit-caps-list">${skills.map((label) => `<li>${esc(label)}</li>`).join('')}</ul>`
      : '<p class="os-genai__edit-caps-empty">No Feature Found</p>';
  };

  const syncAuthModeUi = (modeValue) => {
    const isByok = modeValue === 'byok';
    const zks = paneApi.paneEl?.querySelector('[data-os-genai-pane-zks]');
    const byok = paneApi.paneEl?.querySelector('[data-os-genai-pane-byok]');
    if (zks) zks.hidden = isByok;
    if (byok) byok.hidden = !isByok;
    const radios = paneApi.paneEl?.querySelectorAll(`input[name="${authModeName}"]`) || [];
    radios.forEach((input) => {
      const on = input.value === modeValue;
      input.checked = on;
      if (on) input.setAttribute('checked', '');
      else input.removeAttribute('checked');
    });
  };

  paneApi.paneEl?.addEventListener('change', (event) => {
    const input = event.target.closest(`input[name="${authModeName}"].za-radio__input`);
    if (!input || !paneApi.paneEl?.contains(input)) return;
    syncAuthModeUi(input.value);
  });

  paneApi.paneEl?.querySelector('[data-os-genai-pane-remove]')?.addEventListener('click', () => {
    const orgId = paneApi.paneEl?.querySelector('#os-genai-pane-org-id');
    const secret = paneApi.paneEl?.querySelector('#os-genai-pane-secret');
    if (orgId) orgId.value = '';
    if (secret) secret.value = '';
    showNotification({
      variant: 'default',
      text: 'Credentials removed.',
      duration: 2500,
    });
  });

  paneApi.paneEl?.querySelector('[data-os-genai-pane-learn]')?.addEventListener('click', () => {
    showNotification({
      variant: 'default',
      text: 'Learn More is not available in this prototype.',
      duration: 2500,
    });
  });

  return {
    open: (vendorId) => {
      activeVendorId = vendorId;
      const vendor = GENAI_VENDORS.find((v) => v.id === vendorId);
      const logoEl = paneApi.paneEl?.querySelector('[data-os-genai-pane-logo]');
      const nameEl = paneApi.paneEl?.querySelector('[data-os-genai-pane-name]');
      const enabled = paneApi.paneEl?.querySelector('[data-os-genai-pane-enabled]');
      const creditsEl = paneApi.paneEl?.querySelector('[data-os-genai-pane-credits]');
      const tokensEl = paneApi.paneEl?.querySelector('[data-os-genai-pane-tokens]');
      const hintEl = paneApi.paneEl?.querySelector('[data-os-genai-pane-hint]');
      const orgLabel = paneApi.paneEl?.querySelector('#os-genai-pane-org-id')
        ?.closest('.os-genai__edit-field')
        ?.querySelector('[data-os-genai-pane-field-label]');
      const orgInput = paneApi.paneEl?.querySelector('#os-genai-pane-org-id');
      const secretInput = paneApi.paneEl?.querySelector('#os-genai-pane-secret');
      const modeValue = vendor?.mode === 'BYOK' ? 'byok' : 'zks';

      if (logoEl) logoEl.innerHTML = vendor ? genaiVendorLogo(vendor) : '';
      if (nameEl) nameEl.textContent = vendor?.name || 'Vendor';
      if (enabled) {
        enabled.checked = vendor?.status === 'Enabled';
        enabled.setAttribute('aria-label', `Enable ${vendor?.name || 'vendor'}`);
      }
      if (creditsEl) creditsEl.textContent = vendor?.creditsUsed || '—';
      if (tokensEl) tokensEl.textContent = vendor?.tokens || '—';
      if (hintEl) {
        hintEl.textContent = `Enter your ${vendor?.name || 'vendor'} credentials to access the assistant.`;
      }
      if (orgLabel) orgLabel.textContent = `${vendor?.name || 'Vendor'} Org ID`;
      if (orgInput) {
        orgInput.value = '••••••••••••••••';
        orgInput.setAttribute('aria-label', `${vendor?.name || 'Vendor'} Org ID`);
      }
      if (secretInput) secretInput.value = '••••••••••••••••';

      syncAuthModeUi(modeValue);
      fillSkills(vendor?.llm || vendor?.name || '');
      paneApi.open();
    },
    close: () => paneApi.close(),
  };
}

function genaiHtml() {
  const variant = genaiVariant();
  const variantCls = genaiHasParentCheck() ? ` os-genai--${variant}` : '';
  return `
    <div class="os-genai${variantCls}" data-os-panel="genai" data-os-genai-variant="${variant}" hidden>
      <p class="os-genai__intro">
        Manage AI-powered skills to provide suggestions, recommendations, and natural language interactions.
      </p>

      ${tabs({
        tier: 'primary',
        labels: ['Agents & Capabilities', 'Optimization', 'Authentication', 'Usage'],
        selected: 0,
        name: 'os-genai-primary',
        cls: 'os-genai__primary-tabs',
      })}

      <div class="os-genai__body">
        <div class="os-genai__primary-panel" data-os-genai-primary="agents">
          ${genaiAuthBannerHtml('To enable GenAI capabilities, please complete the authentication setup.')}
          <section class="os-genai__section" aria-labelledby="os-genai-agents-title">
            <h2 class="os-genai__section-title" id="os-genai-agents-title">Agents</h2>
            <div class="os-genai__groups">
              ${genaiActiveAgentGroups().map(genaiSkillGroupHtml).join('')}
            </div>
          </section>

          <section class="os-genai__section" aria-labelledby="os-genai-capabilities-title">
            <h2 class="os-genai__section-title" id="os-genai-capabilities-title">AI Capabilities</h2>
            <div class="os-genai__groups">
              ${genaiActiveCapabilityGroups().map(genaiSkillGroupHtml).join('')}
            </div>
            <div class="os-genai__capability-checks" role="group" aria-label="AI capability toggles">
              ${genaiActiveCapabilityChecks().map(genaiCapabilityCheckHtml).join('')}
            </div>
          </section>

          <section class="os-genai__section" aria-labelledby="os-genai-access-title">
            <h2 class="os-genai__section-title" id="os-genai-access-title">Access Control</h2>
            <div class="os-genai__access" role="group" aria-labelledby="os-genai-access-title">
              <span class="os-genai__sub-label">Access Level:</span>
              <div class="os-genai__access-checks">
                ${checkbox({
                  name: 'genaiAccess',
                  value: 'org',
                  label: 'All Organization Admins',
                  checked: true,
                  cls: 'os-genai__access-check',
                })}
                ${checkbox({
                  name: 'genaiAccess',
                  value: 'workspace',
                  label: 'All Workspace Admins',
                  checked: true,
                  cls: 'os-genai__access-check',
                })}
                <span class="os-genai__access-custom">
                  ${checkbox({
                    name: 'genaiAccess',
                    value: 'custom',
                    label: 'Custom Role',
                    checked: false,
                    cls: 'os-genai__access-check',
                  })}
                  ${genaiHelpBtn('Custom Role')}
                </span>
                ${checkbox({
                  name: 'genaiAccess',
                  value: 'shared',
                  label: 'All Shared users (Only Report Creation and Actions are supported.)',
                  checked: true,
                  cls: 'os-genai__access-check os-genai__access-check--shared',
                })}
              </div>
            </div>
          </section>

          <div class="os-genai__footer">
            ${button({ primary: true, label: 'Apply', cls: 'os-genai__apply' })}
          </div>
        </div>

        <div class="os-genai__primary-panel" data-os-genai-primary="optimization" hidden>
          ${genaiAuthBannerHtml('To enable Optimization using OpenAI, please complete the authentication setup.')}
          <section class="os-genai__section">
            <div class="os-genai__toggle-row">
              <span class="os-genai__label">Optimize GenAI results by sharing metadata:</span>
              ${toggle({
                checked: false,
                label: '',
                ariaLabel: 'Optimize GenAI results by sharing metadata',
                cls: 'os-genai__toggle',
              }).replace('<input ', '<input data-os-genai-optimize ')}
            </div>
            <p class="os-genai__section-desc">
              Improve the accuracy, relevance, and performance of GenAI assistance by sharing workspace metadata
              (Table Names, Column Names, Data Types, Data Models, Synonyms, Descriptions, and Report Names) for Vector Embedding
            </p>
            <p class="os-genai__inline-note">
              <strong>Note:</strong> Enabling this option only shares limited metadata. No personal or sensitive data will be shared with Zoho LLM.
            </p>
          </section>
          <div class="os-genai__footer">
            ${button({ primary: true, label: 'Apply', cls: 'os-genai__apply' })}
          </div>
        </div>

        <div class="os-genai__primary-panel" data-os-genai-primary="auth" hidden>
          <section class="os-genai__section" aria-labelledby="os-genai-auth-title">
            <p class="os-genai__auth-intro" id="os-genai-auth-title">
              Authenticate and manage access to your connected AI Vendors
            </p>
            <div class="os-genai__table-wrap">
              ${genaiAuthTableHtml()}
            </div>
            <div class="os-genai__logs-row">
              ${link({ label: 'GenAI Logs', cls: 'os-genai__logs-link' }).replace(
                '<button ',
                '<button type="button" data-os-genai-logs ',
              )}
            </div>
            <div class="za-note za-note--default os-genai__auth-note" role="note">
              <div class="za-note__header">
                <span class="za-note__title">Note:</span>
              </div>
              <ul class="os-genai__auth-note-list">
                <li>The prompt and required contextual data will be shared with the selected AI Vendor.</li>
                <li>Personally identifiable information (PII) is never shared with the selected AI Vendor.</li>
              </ul>
            </div>
          </section>
        </div>

        <div class="os-genai__primary-panel" data-os-genai-primary="usage" hidden>
          <section class="os-genai__section" aria-labelledby="os-genai-usage-title">
            <h2 class="os-genai__section-title" id="os-genai-usage-title" hidden>Usage</h2>
            ${genaiUsageHtml()}
          </section>
        </div>
      </div>
    </div>`;
}

function initGenai(root) {
  const panel = root.querySelector('.os-genai');
  if (!panel) return;

  const primaryIds = ['agents', 'optimization', 'auth', 'usage'];
  const primaryTabs = panel.querySelector('.os-genai__primary-tabs');
  const primaryPanels = panel.querySelectorAll('[data-os-genai-primary]');

  const showPrimary = (index) => {
    const id = primaryIds[index] ?? primaryIds[0];
    const body = root.querySelector('.os-main__body');
    const scrollTop = body?.scrollTop ?? 0;
    primaryPanels.forEach((el) => {
      const on = el.dataset.osGenaiPrimary === id;
      el.hidden = !on;
      el.setAttribute('aria-hidden', String(!on));
      if ('inert' in el) el.inert = !on;
    });
    /* Preserve scroll so focus/layout doesn't yank the tab bar */
    if (body) body.scrollTop = scrollTop;
  };

  const selectPrimaryTab = (index) => {
    const tab = primaryTabs?.querySelector(`[data-tabs-index="${index}"]`);
    tab?.focus({ preventScroll: true });
    tab?.click();
    showPrimary(index);
  };

  if (primaryTabs) {
    primaryTabs.addEventListener('click', (event) => {
      const tab = event.target.closest('.za-tabs__tab');
      if (!tab || !primaryTabs.contains(tab)) return;
      tab.focus({ preventScroll: true });
      showPrimary(Number(tab.dataset.tabsIndex));
    });
    showPrimary(0);
  }

  /* Usage → Credit Consumption: by AI Vendor | by Agent */
  const usageConsumptionIds = ['vendor', 'agent'];
  const usageConsumptionTabs = panel.querySelector('.os-genai__usage-consumption-tabs');
  const usageConsumptionPanels = panel.querySelectorAll('[data-os-genai-usage-consumption]');

  const showUsageConsumption = (index) => {
    const id = usageConsumptionIds[index] ?? usageConsumptionIds[0];
    usageConsumptionPanels.forEach((el) => {
      el.hidden = el.dataset.osGenaiUsageConsumption !== id;
    });
  };

  if (usageConsumptionTabs) {
    usageConsumptionTabs.addEventListener('click', (event) => {
      const tab = event.target.closest('.za-tabs__tab');
      if (!tab || !usageConsumptionTabs.contains(tab)) return;
      showUsageConsumption(Number(tab.dataset.tabsIndex));
    });
    showUsageConsumption(0);
  }

  /* Live accordion: first open by default; opening one closes the others */
  if (panel.dataset.osGenaiAccordionBound !== '1') {
    panel.dataset.osGenaiAccordionBound = '1';
    panel.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-os-genai-group-toggle]');
      if (!btn || !panel.contains(btn)) return;
      /* LLM / parent checkbox on the same row — don't toggle accordion from them */
      if (event.target.closest('[data-os-genai-group-llm], [data-os-genai-llm-wrap], [data-os-genai-parent-check]')) return;

      const group = btn.closest('[data-os-genai-group]');
      const body = group?.querySelector('.os-genai__group-body');
      if (!group || !body) return;

      const alreadyOpen = group.classList.contains('is-open');

      panel.querySelectorAll('[data-os-genai-group]').forEach((other) => {
        const otherBody = other.querySelector('.os-genai__group-body');
        const otherBtns = other.querySelectorAll('[data-os-genai-group-toggle]');
        const open = other === group && !alreadyOpen;
        other.classList.toggle('is-open', open);
        otherBtns.forEach((b) => b.setAttribute('aria-expanded', String(open)));
        otherBody?.setAttribute('aria-hidden', String(!open));
      });
    });
  }

  /* Show/hide LLM without layout jump (visibility only, space reserved) */
  const syncLlmVisibility = (llmBlock, enabled) => {
    if (!llmBlock) return;
    llmBlock.classList.toggle('is-concealed', !enabled);
    llmBlock.setAttribute('aria-hidden', String(!enabled));
  };

  /* v2/v3: parent enablement checkbox → children + show/hide LLM */
  const syncParentEnabled = (groupEl, group, enabled) => {
    groupEl.classList.toggle('is-parent-off', !enabled);
    /* v2 only: cascade check/uncheck child skill checkboxes */
    if (genaiVariant() === 'v2') {
      groupEl.querySelectorAll('.os-genai__skill').forEach((row) => {
        const skillId = row.dataset.osGenaiSkill;
        const skill = group.skills.find((s) => s.id === skillId);
        const skillInput = row.querySelector('.za-checkbox__input');
        if (!skillInput) return;
        skillInput.disabled = !enabled;
        skillInput.checked = enabled;
        if (skill) skill.checked = enabled;
      });
    }
    syncLlmVisibility(groupEl.querySelector('[data-os-genai-group-llm]'), enabled);
  };

  panel.querySelectorAll('[data-os-genai-parent-check]').forEach((label) => {
    const groupId = label.dataset.osGenaiParentCheck;
    const group = genaiAllCapabilityGroups().find((g) => g.id === groupId);
    const groupEl = label.closest('[data-os-genai-group]');
    const input = label.querySelector('.za-checkbox__input');
    if (!group || !groupEl || !input) return;

    syncParentEnabled(groupEl, group, input.checked);

    input.addEventListener('click', (event) => {
      event.stopPropagation();
    });
    input.addEventListener('change', () => {
      group.checked = input.checked;
      syncParentEnabled(groupEl, group, input.checked);
    });
  });

  /* v1: LLM shows only when at least one child skill is checked */
  if (genaiVariant() === 'v1') {
    panel.querySelectorAll('[data-os-genai-group]').forEach((groupEl) => {
      const groupId = groupEl.dataset.osGenaiGroup;
      const group = genaiAllCapabilityGroups().find((g) => g.id === groupId);
      const llmBlock = groupEl.querySelector('[data-os-genai-group-llm]');
      if (!group || !llmBlock) return;

      const syncFromChildren = () => {
        let anyChecked = false;
        groupEl.querySelectorAll('.os-genai__skill').forEach((row) => {
          const skillId = row.dataset.osGenaiSkill;
          const skill = group.skills.find((s) => s.id === skillId);
          const skillInput = row.querySelector('.za-checkbox__input');
          if (!skillInput) return;
          if (skill) skill.checked = skillInput.checked;
          if (skillInput.checked) anyChecked = true;
        });
        syncLlmVisibility(llmBlock, anyChecked);
      };

      groupEl.querySelectorAll('.os-genai__skill .za-checkbox__input').forEach((skillInput) => {
        skillInput.addEventListener('change', syncFromChildren);
      });
      syncFromChildren();
    });
  }

  /* Capability checkbox rows (Deep Research / Auto Analysis / Custom Agent) */
  panel.querySelectorAll('.os-genai__capability-row').forEach((row) => {
    const skillId = row.dataset.osGenaiSkill;
    const item = genaiActiveCapabilityChecks().find((c) => c.id === skillId);
    const input = row.querySelector('.os-genai__capability-row__main .za-checkbox__input');
    const llmBlock = row.querySelector('[data-os-genai-group-llm]');
    if (!item || !input || !llmBlock) return;

    syncLlmVisibility(llmBlock, input.checked);
    input.addEventListener('change', () => {
      item.checked = input.checked;
      syncLlmVisibility(llmBlock, input.checked);
    });
  });

  panel.querySelectorAll('[data-os-genai-llm-wrap]').forEach((wrap) => {
    const groupId = wrap.dataset.osGenaiLlmWrap;
    const owner = genaiLlmOwnerById(groupId);
    if (!owner) return;
    const input = wrap.querySelector('input');
    const menu = createDropdownMenu(
      GENAI_LLM_OPTIONS.map((label) => ({
        label,
        onClick: () => {
          if (input) input.value = label;
          owner.llm = label;
        },
      })),
      { inset: true, width: 200 },
    );
    const openMenu = (event) => {
      event.preventDefault();
      event.stopPropagation();
      menu.toggle(wrap.querySelector('.za-input-field__control') || wrap);
    };
    wrap.querySelector('.za-input-affix')?.addEventListener('click', openMenu);
    input?.addEventListener('click', openMenu);
  });

  const configPane = createGenaiConfigPane({
    onAuthChange: (vendor) => {
      const row = panel.querySelector(`[data-os-genai-vendor="${vendor.id}"]`);
      if (row) {
        const statusCell = row.querySelector('.os-genai__col--status .za-table__title');
        if (statusCell) statusCell.textContent = vendor.status;
        const actionBtn = row.querySelector('[data-os-genai-edit]');
        if (actionBtn) actionBtn.textContent = vendor.action;
        const modeCell = row.querySelector('.os-genai__col--mode');
        if (modeCell) {
          modeCell.innerHTML = genaiModeBadge(vendor.mode);
        }
      }
      syncGenaiAuthBanners(panel);
    },
  });

  const logsDashboard = createGenaiLogsDashboard();

  panel.addEventListener('click', (event) => {
    const authNow = event.target.closest('[data-os-genai-auth-now]');
    if (authNow && panel.contains(authNow)) {
      selectPrimaryTab(2);
      return;
    }

    const usageDash = event.target.closest('[data-os-genai-usage-dash]');
    if (usageDash && panel.contains(usageDash)) {
      logsDashboard.open();
      return;
    }

    const buyCredits = event.target.closest('[data-os-genai-buy-credits]');
    if (buyCredits && panel.contains(buyCredits)) {
      showNotification({
        variant: 'default',
        text: 'Buy Add-on Credits is not available in this prototype.',
        duration: 3000,
      });
      return;
    }

    const logs = event.target.closest('[data-os-genai-logs]');
    if (logs && panel.contains(logs)) {
      logsDashboard.open();
      return;
    }

    const edit = event.target.closest('[data-os-genai-edit]');
    if (edit && panel.contains(edit)) {
      configPane.open(edit.dataset.osGenaiEdit || 'openai');
    }
  });

  panel.querySelectorAll('.os-genai__apply').forEach((btn) => {
    btn.addEventListener('click', () => {
      showNotification({
        variant: 'success',
        text: 'GenAI configuration applied.',
        duration: 3000,
      });
    });
  });
}

function notifHelpBtn(label) {
  return `
    <button type="button" class="os-notifications__help" aria-label="Help: ${esc(label)}">
      ${icon('ZR-questionmark', { size: 14 })}
    </button>`;
}

function notificationsHtml() {
  return `
    <div class="os-notifications" data-os-panel="notifications" hidden>
      <p class="os-notifications__intro">
        You can configure mail notifications to monitor your account usage. A notification mail will be sent to your
        registered email address when the usage exceeds the configured threshold limit
        ${notifHelpBtn('Notifications')}
      </p>

      <section class="os-notifications__block" data-os-notif-block="row">
        <div class="os-notifications__toggle-row">
          <span class="os-notifications__label">Row Usage Notification</span>
          ${toggle({
            checked: false,
            label: '',
            ariaLabel: 'Row Usage Notification',
            cls: 'os-notifications__toggle',
          }).replace('<input ', '<input data-os-notif-row-enabled ')}
        </div>
        <div class="os-notifications__threshold" data-os-notif-row-fields>
          <div class="os-notifications__threshold-row">
            <span class="os-notifications__threshold-label">Row Threshold :</span>
            ${selectField({
              label: 'Row Threshold',
              value: '75 %',
              id: 'os-notif-row-threshold',
              cls: 'os-notifications__threshold-select',
              disabled: true,
            }).replace(
              '<div class="za-input-field',
              '<div data-os-notif-row-select class="za-input-field',
            )}
          </div>
          <p class="os-notifications__desc" data-os-notif-row-desc>
            Mail will be sent when your row usage exceeds 75% of the allowed rows as per your plan.
          </p>
        </div>
      </section>

      <section class="os-notifications__block" data-os-notif-block="users">
        <div class="os-notifications__toggle-row">
          <span class="os-notifications__label">User count notification</span>
          ${toggle({
            checked: false,
            label: '',
            ariaLabel: 'User count notification',
            cls: 'os-notifications__toggle',
          }).replace('<input ', '<input data-os-notif-users-enabled ')}
        </div>
        <div class="os-notifications__threshold" data-os-notif-users-fields>
          <div class="os-notifications__threshold-row">
            <span class="os-notifications__threshold-label">User Threshold :</span>
            ${textField({
              label: 'User Threshold',
              value: '50',
              id: 'os-notif-user-threshold',
              name: 'notifUserThreshold',
              cls: 'os-notifications__threshold-input',
              disabled: true,
            }).replace(
              '<div class="za-input-field',
              '<div data-os-notif-users-input class="za-input-field',
            )}
          </div>
          <p class="os-notifications__desc" data-os-notif-users-desc>
            Mail will be sent when your active users count exceeds 50 users.
          </p>
        </div>
      </section>
    </div>`;
}

function initNotifications(root) {
  const panel = root.querySelector('.os-notifications');
  if (!panel) return;

  const setDisabled = (wrap, disabled) => {
    if (!wrap) return;
    wrap.classList.toggle('is-disabled', disabled);
    wrap.querySelectorAll('input').forEach((input) => {
      input.disabled = disabled;
    });
    wrap.querySelectorAll('.za-input-field').forEach((field) => {
      field.classList.toggle('za-input-field--disabled', disabled);
    });
  };

  const rowToggle = panel.querySelector('[data-os-notif-row-enabled]');
  const rowFields = panel.querySelector('[data-os-notif-row-fields]');
  const rowSelectWrap = panel.querySelector('[data-os-notif-row-select]');
  const rowDesc = panel.querySelector('[data-os-notif-row-desc]');
  const rowInput = rowSelectWrap?.querySelector('input');

  const usersToggle = panel.querySelector('[data-os-notif-users-enabled]');
  const usersFields = panel.querySelector('[data-os-notif-users-fields]');
  const usersInputWrap = panel.querySelector('[data-os-notif-users-input]');
  const usersDesc = panel.querySelector('[data-os-notif-users-desc]');
  const usersInput = usersInputWrap?.querySelector('input');

  const syncRow = () => {
    const on = !!rowToggle?.checked;
    setDisabled(rowFields, !on);
  };

  const syncUsers = () => {
    const on = !!usersToggle?.checked;
    setDisabled(usersFields, !on);
  };

  const updateRowDesc = (value) => {
    const pct = String(value || '75 %').replace(/\s*%\s*$/, '').trim();
    if (rowDesc) {
      rowDesc.textContent =
        `Mail will be sent when your row usage exceeds ${pct}% of the allowed rows as per your plan.`;
    }
  };

  const updateUsersDesc = () => {
    const n = usersInput?.value?.trim() || '50';
    if (usersDesc) {
      usersDesc.textContent =
        `Mail will be sent when your active users count exceeds ${n} users.`;
    }
  };

  if (rowSelectWrap && rowInput) {
    const menu = createDropdownMenu(
      NOTIF_ROW_THRESHOLDS.map((label) => ({
        label,
        onClick: () => {
          rowInput.value = label;
          updateRowDesc(label);
        },
      })),
      { inset: true, width: 120 },
    );
    const openMenu = (event) => {
      if (rowInput?.disabled) return;
      event.preventDefault();
      menu.toggle(rowSelectWrap.querySelector('.za-input-field__control') || rowSelectWrap);
    };
    rowSelectWrap.querySelector('.za-input-affix')?.addEventListener('click', openMenu);
    rowInput.addEventListener('click', openMenu);
  }

  rowToggle?.addEventListener('change', syncRow);
  usersToggle?.addEventListener('change', syncUsers);
  usersInput?.addEventListener('input', updateUsersDesc);

  syncRow();
  syncUsers();
  updateRowDesc(rowInput?.value || '75 %');
  updateUsersDesc();
}

function emailSettingsHtml() {
  return `
    <div class="os-email-settings" data-os-panel="email-delivery" hidden>
      ${tabs({
        tier: 'primary',
        labels: ['Email Deliverability', 'Organization Email'],
        selected: 0,
        name: 'os-email-primary',
        cls: 'os-email-settings__tabs',
      })}

      <div class="os-email-settings__body">
        <div class="os-email-settings__panel" data-os-email-primary="deliverability">
          <section class="os-email-settings__section" aria-labelledby="os-email-deliv-title">
            <h2 class="os-email-settings__section-title" id="os-email-deliv-title">
              Email Deliverability Configuration
            </h2>
            <p class="os-email-settings__section-desc">
              Improve deliverability of emails sent from Zoho Analytics by adding SPF (Sender Policy Framework) and DKIM
              (Domain Keys Identified Mail) setting for your email domains.
            </p>
            <div class="os-email-settings__empty">
              <div class="os-email-settings__empty-art" aria-hidden="true">
                ${icon('noDomainLight', { width: 176, height: 156, cls: 'za-icon--multicolor' })}
              </div>
              <p class="os-email-settings__empty-title">No Domains Configured</p>
              <p class="os-email-settings__empty-desc">
                To improve the deliverability of emails, and enable a secured mailing option, we allow you to configure
                Zoho Analytics as a valid email source to mail using your mailing address.
              </p>
              ${link({ label: 'How to configure domain?', cls: 'os-email-settings__how-link' })}
              ${button({ primary: true, label: 'Add Domain', cls: 'os-email-settings__add-domain' })}
            </div>
          </section>
        </div>

        <div class="os-email-settings__panel" data-os-email-primary="org-email" hidden>
          <section class="os-email-settings__section" aria-labelledby="os-email-org-title">
            <h2 class="os-email-settings__section-title" id="os-email-org-title">
              Organization Email Address
            </h2>
            <p class="os-email-settings__section-desc">
              Add the email addresses of your various departments from which you send and receive customer emails.
              You can use these addresses as the &apos;From&apos;. The email addresses have to be verified before you can use them.
            </p>
            <div class="os-email-settings__empty">
              <div class="os-email-settings__empty-art" aria-hidden="true">
                ${icon('noDomainLight', { width: 176, height: 156, cls: 'za-icon--multicolor' })}
              </div>
              <p class="os-email-settings__empty-title">No Email Ids Configured</p>
              <p class="os-email-settings__empty-desc">
                To improve the deliverability of emails, and enable a secured mailing option, we allow you to configure
                Zoho Analytics as a valid email source to mail using your mailing address.
              </p>
              ${button({ primary: true, label: 'Add New Email Address', cls: 'os-email-settings__add-email' })}
            </div>
          </section>
        </div>
      </div>
    </div>`;
}

function initEmailSettings(root) {
  const panel = root.querySelector('.os-email-settings');
  if (!panel) return;

  const primaryIds = ['deliverability', 'org-email'];
  const primaryTabs = panel.querySelector('.os-email-settings__tabs');
  const primaryPanels = panel.querySelectorAll('[data-os-email-primary]');

  const showPrimary = (index) => {
    const id = primaryIds[index] ?? primaryIds[0];
    primaryPanels.forEach((el) => {
      el.hidden = el.dataset.osEmailPrimary !== id;
    });
  };

  if (primaryTabs) {
    primaryTabs.addEventListener('click', (event) => {
      const tab = event.target.closest('.za-tabs__tab');
      if (!tab || !primaryTabs.contains(tab)) return;
      showPrimary(Number(tab.dataset.tabsIndex));
    });
    showPrimary(0);
  }

  const domainDialog = createDialog({
    title: 'Add Domain',
    showDescription: false,
    width: '440px',
    height: 'auto',
    cls: 'za-dialog--hug os-email-settings__dialog',
    body: `
      <div class="os-email-settings__dialog-body">
        ${textField({
          label: 'Domain Name',
          placeholder: 'e.g. finepick.com',
          name: 'emailAddDomain',
          id: 'os-email-add-domain-input',
          cls: 'os-email-settings__dialog-field',
        })}
      </div>`,
    actions: [
      {
        label: 'Cancel',
        primary: false,
        onClick: ({ close }) => {
          const input = domainDialog.dialogEl?.querySelector('#os-email-add-domain-input');
          if (input) input.value = '';
          close();
        },
      },
      {
        label: 'Add',
        primary: true,
        onClick: ({ close }) => {
          const input = domainDialog.dialogEl?.querySelector('#os-email-add-domain-input');
          const value = input?.value?.trim();
          if (!value) {
            showNotification({
              variant: 'error',
              text: 'Enter a domain name.',
              duration: 3000,
            });
            return;
          }
          if (input) input.value = '';
          showNotification({
            variant: 'success',
            text: `Domain “${value}” added (prototype).`,
            duration: 3000,
          });
          close();
        },
      },
    ],
  });

  const emailDialog = createDialog({
    title: 'Add New Email Address',
    showDescription: false,
    width: '480px',
    height: 'auto',
    cls: 'za-dialog--hug os-email-settings__dialog',
    body: `
      <div class="os-email-settings__dialog-body">
        ${textField({
          label: 'Email Address',
          placeholder: 'name@company.com',
          name: 'emailAddAddress',
          id: 'os-email-add-address-input',
          cls: 'os-email-settings__dialog-field',
        })}
        ${textField({
          label: 'Display Name',
          placeholder: 'Display name',
          name: 'emailAddDisplay',
          id: 'os-email-add-display-input',
          cls: 'os-email-settings__dialog-field',
        })}
      </div>`,
    actions: [
      {
        label: 'Cancel',
        primary: false,
        onClick: ({ close }) => {
          const emailInput = emailDialog.dialogEl?.querySelector('#os-email-add-address-input');
          const nameInput = emailDialog.dialogEl?.querySelector('#os-email-add-display-input');
          if (emailInput) emailInput.value = '';
          if (nameInput) nameInput.value = '';
          close();
        },
      },
      {
        label: 'Add',
        primary: true,
        onClick: ({ close }) => {
          const emailInput = emailDialog.dialogEl?.querySelector('#os-email-add-address-input');
          const nameInput = emailDialog.dialogEl?.querySelector('#os-email-add-display-input');
          const email = emailInput?.value?.trim();
          if (!email) {
            showNotification({
              variant: 'error',
              text: 'Enter an email address.',
              duration: 3000,
            });
            return;
          }
          if (emailInput) emailInput.value = '';
          if (nameInput) nameInput.value = '';
          showNotification({
            variant: 'success',
            text: `Email “${email}” added (prototype).`,
            duration: 3000,
          });
          close();
        },
      },
    ],
  });

  panel.querySelector('.os-email-settings__add-domain')?.addEventListener('click', () => {
    domainDialog.open();
  });
  panel.querySelector('.os-email-settings__add-email')?.addEventListener('click', () => {
    emailDialog.open();
  });
  panel.querySelector('.os-email-settings__how-link')?.addEventListener('click', () => {
    showNotification({
      variant: 'default',
      text: 'Domain configuration help — prototype placeholder.',
      duration: 3000,
    });
  });
}

const PORTAL_SAMPLE = [
  {
    id: 'customentity',
    name: 'Customentity',
    url: 'customentity.zohoanalyticsportal.in',
    enabled: true,
    users: '2',
    groups: '—',
  },
];

function portalHtml() {
  const head = `
    <div class="za-table__head">
      <div class="za-table__row" role="row">
        ${tableTh('Portal Name', { help: false, className: 'os-portal__col--name' })}
        ${tableTh('Portal URL', { help: false, className: 'os-portal__col--url' })}
        ${tableTh('Status', { help: false, className: 'os-portal__col--status' })}
        ${tableTh('User(s)', { help: false, className: 'os-portal__col--users' })}
        ${tableTh('Access Group(s)', { help: false, className: 'os-portal__col--groups' })}
        ${tableTh('Edit Portal Builder', { help: false, className: 'os-portal__col--builder' })}
      </div>
    </div>`;

  const rows = PORTAL_SAMPLE.map((p) => `
    <div class="za-table__row" role="row" data-os-portal-row data-os-portal-id="${esc(p.id)}">
      ${tableCellText({ title: p.name, className: 'os-portal__col--name', titleClass: 'os-portal__name' })}
      ${tableCellControl(`
        <span class="os-portal__url-wrap">
          <span class="os-portal__url">${esc(p.url)}</span>
          <a class="os-portal__open" href="https://${esc(p.url)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(p.name)} in new tab">
            ${icon('ZR-openNewTab', { size: 14 })}
          </a>
        </span>
      `, { className: 'os-portal__col--url' })}
      ${tableCellControl(
        toggle({
          checked: p.enabled,
          label: '',
          ariaLabel: `Portal status: ${p.name}`,
          cls: 'os-portal__status-toggle',
        }),
        { className: 'os-portal__col--status' },
      )}
      ${tableCellText({ title: p.users, className: 'os-portal__col--users' })}
      ${tableCellText({ title: p.groups, className: 'os-portal__col--groups' })}
      ${tableCellControl(
        link({ label: 'Portal Builder', cls: 'os-portal__builder-link' }),
        { className: 'os-portal__col--builder' },
      )}
    </div>`).join('');

  return `
    <div class="os-portal" data-os-panel="portal" hidden>
      <div class="os-portal__intro">
        <h2 class="os-portal__heading">Manage Portal Settings:</h2>
        <p class="os-portal__desc">You can manage your portal settings in this page</p>
      </div>
      ${button({ primary: true, label: 'Create New Portal', cls: 'os-portal__create' })}
      <div class="os-portal__table-wrap">
        ${table({ cls: 'os-portal__table', html: `${head}<div class="za-table__body">${rows}</div>` })}
      </div>
    </div>`;
}

function initPortal(root) {
  const panel = root.querySelector('.os-portal');
  if (!panel) return;

  const portalCreateDialog = createDialog({
    title: 'Create New Portal',
    showDescription: false,
    width: '480px',
    height: 'auto',
    cls: 'za-dialog--hug os-portal__dialog',
    body: `
      <div class="os-portal__dialog-body">
        ${textField({
          label: 'Portal Name',
          placeholder: 'Enter portal name',
          name: 'portalName',
          id: 'os-portal-name-input',
          cls: 'os-portal__dialog-field',
        })}
      </div>`,
    actions: [
      {
        label: 'Cancel',
        primary: false,
        onClick: ({ close }) => {
          const input = portalCreateDialog.dialogEl?.querySelector('#os-portal-name-input');
          if (input) input.value = '';
          close();
        },
      },
      {
        label: 'Create',
        primary: true,
        onClick: ({ close }) => {
          const input = portalCreateDialog.dialogEl?.querySelector('#os-portal-name-input');
          const value = input?.value?.trim();
          if (!value) {
            showNotification({
              variant: 'error',
              text: 'Enter a portal name.',
              duration: 3000,
            });
            return;
          }
          if (input) input.value = '';
          showNotification({
            variant: 'success',
            text: `Portal “${value}” created (prototype).`,
            duration: 3000,
          });
          close();
        },
      },
    ],
  });

  panel.querySelector('.os-portal__create')?.addEventListener('click', () => {
    portalCreateDialog.open();
  });

  panel.querySelectorAll('.os-portal__builder-link').forEach((el) => {
    el.addEventListener('click', (event) => {
      event.preventDefault();
      showNotification({
        variant: 'default',
        text: 'Portal Builder — prototype placeholder.',
        duration: 3000,
      });
    });
  });
}

function thirdPartyAppsHtml() {
  return `
    <div class="os-third-party" data-os-panel="third-party-apps" hidden>
      <p class="os-third-party__desc">
        Manage the authorization permissions of the third-party applications integrated with Zoho Analytics.
      </p>
      <div class="os-third-party__empty">
        <div class="os-third-party__empty-art" aria-hidden="true">
          ${icon('noDataSourcesLight', { width: 176, height: 156, cls: 'za-icon--multicolor' })}
        </div>
        <p class="os-third-party__empty-title">No integration available</p>
      </div>
    </div>`;
}

const AUDIT_LOG_OPTIONS = [
  {
    id: 'access',
    label: 'Access Logs',
    desc: 'Enable this to monitor access to all the views created in this organization, by users (including public users).',
  },
  {
    id: 'activity',
    label: 'Activity Logs',
    desc: 'Enable this to monitor the activities performed in this organization.',
  },
  {
    id: 'api',
    label: 'API Logs',
    desc: 'Enable this to monitor the API call usage for this organization. Records from the last 30 days will be available for audit purposes.',
  },
  {
    id: 'genai',
    label: 'GenAI Logs',
    desc: 'Enable this to monitor the GenAI actions performed in this organization.',
  },
];

function auditLogsHtml() {
  const blocks = AUDIT_LOG_OPTIONS.map((opt) => `
    <section class="os-audit-logs__block" data-os-audit-block="${esc(opt.id)}">
      <div class="os-audit-logs__toggle-row">
        <span class="os-audit-logs__label">${esc(opt.label)}</span>
        ${toggle({
          checked: false,
          label: '',
          ariaLabel: opt.label,
          cls: 'os-audit-logs__toggle',
        }).replace('<input ', `<input data-os-audit-enabled="${esc(opt.id)}" `)}
      </div>
      <p class="os-audit-logs__desc">${esc(opt.desc)}</p>
    </section>`).join('');

  return `
    <div class="os-audit-logs" data-os-panel="audit-logs" hidden>
      <p class="os-audit-logs__intro">
        You can enable audit logging to monitor the access and usage of this organization. A separate workspace will
        be created in this organization to log every user activity and provide analytics.
        ${notifHelpBtn('Audit Logs')}
      </p>
      <div class="os-audit-logs__list">
        ${blocks}
      </div>
      ${note({
        heading: true,
        title: 'Note:',
        icon: true,
        text: 'A workspace will be created in this organization for audit logging. Rows added in this workspace will not be counted in this organization usage & subscription pricing.',
        cls: 'os-audit-logs__note',
      })}
    </div>`;
}

function initAuditLogs(root) {
  const panel = root.querySelector('.os-audit-logs');
  if (!panel) return;

  panel.querySelector('.os-notifications__help')?.addEventListener('click', () => {
    showNotification({
      variant: 'default',
      text: 'Audit Logs help — prototype placeholder.',
      duration: 3000,
    });
  });

  panel.querySelectorAll('[data-os-audit-enabled]').forEach((input) => {
    input.addEventListener('change', () => {
      const label = AUDIT_LOG_OPTIONS.find((o) => o.id === input.dataset.osAuditEnabled)?.label || 'Log';
      showNotification({
        variant: 'success',
        text: input.checked ? `${label} enabled (prototype).` : `${label} disabled (prototype).`,
        duration: 2500,
      });
    });
  });
}

function stubPanelHtml(id, title) {
  return `
    <div class="os-stub" data-os-panel="${id}" hidden>
      <p class="os-stub__text">${title} — coming soon in this prototype.</p>
    </div>`;
}

export function render() {
  /* Live delete is outline red — secondary shell + danger tokens */
  const deleteBtn = button({
    primary: false,
    danger: false,
    label: 'Delete Organization',
    cls: 'os-delete-btn',
  }).replace('<button ', '<button data-os-delete ');

  return `
    <div class="os-page">
      ${sideNavHtml()}

      <div class="os-main">
        <header class="os-main__header">
          <h1 class="os-main__title" data-os-title>Organization Details</h1>
          ${deleteBtn}
        </header>

        <div class="os-main__body" data-os-body>
          ${orgDetailsHtml()}
          ${planDetailsHtml()}
          ${manageUsersHtml()}
          ${manageRolesHtml()}
          ${logoRebrandHtml()}
          ${featureControlsHtml()}
          ${securityControlsHtml()}
          ${genaiHtml()}
          ${notificationsHtml()}
          ${emailSettingsHtml()}
          ${portalHtml()}
          ${thirdPartyAppsHtml()}
          ${auditLogsHtml()}
          ${Object.entries(SECTION_TITLES)
            .filter(([id]) => !REAL_PANELS.has(id))
            .map(([id, title]) => stubPanelHtml(id, title))
            .join('')}
        </div>
      </div>
    </div>`;
}

function showPanel(root, id) {
  const title = SECTION_TITLES[id] || 'Organization Details';
  const titleEl = root.querySelector('[data-os-title]');
  if (titleEl) titleEl.textContent = title;

  const deleteBtn = root.querySelector('[data-os-delete]');
  if (deleteBtn) deleteBtn.hidden = id !== 'org-details';

  root.querySelectorAll('[data-os-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.osPanel !== id;
  });
}

export function init() {
  document.body.classList.add('org-settings-route');

  const root = document.querySelector('.os-page');
  if (!root) return;

  /* Legacy `#/org-settings/vN` → `#/org-settings/gen-ai/vN` */
  const legacy = location.hash.match(/^#\/org-settings\/(v[2-7])\b/);
  if (legacy) {
    location.replace(`#/org-settings/gen-ai/${legacy[1]}`);
    return;
  }

  if (isOrgSettingsGenAiHash()) {
    sessionStorage.setItem(OS_GENAI_VARIANT_KEY, genaiVariant());
  }

  const initialPanel = isOrgSettingsGenAiHash()
    ? 'genai'
    : (sessionStorage.getItem(OS_PANEL_SESSION_KEY) || 'org-details');
  sessionStorage.removeItem(OS_PANEL_SESSION_KEY);

  initSidePane(root, {
    onSelect: (id) => {
      if (id === 'genai') {
        const next = `#${orgSettingsGenAiPath()}`;
        if (location.hash !== next) {
          location.hash = next;
          return;
        }
        showPanel(root, id);
        syncSideNavSelection(root, id);
        return;
      }
      if (isOrgSettingsGenAiHash()) {
        sessionStorage.setItem(OS_PANEL_SESSION_KEY, id);
        location.hash = '#/org-settings';
        return;
      }
      showPanel(root, id);
    },
  });

  showPanel(root, initialPanel);
  syncSideNavSelection(root, initialPanel);

  initTabs(root);
  initLogoRebrand(root);
  initFeatureControls(root);
  initSecurityControls(root);
  initGenai(root);
  initNotifications(root);
  initEmailSettings(root);
  initPortal(root);
  initAuditLogs(root);

  const usersRoot = root.querySelector('.os-users');
  const rolesRoot = root.querySelector('.os-roles');

  const syncRolesSelection = () => {
    if (!rolesRoot) return;
    const actionsEl = rolesRoot.querySelector('[data-os-roles-actions]');
    const selectAll = rolesRoot.querySelector('.os-roles__check--all .za-checkbox__input');
    const rows = [...rolesRoot.querySelectorAll('.os-roles__check--row .za-checkbox__input')];
    const selectedCount = rows.filter((cb) => cb.checked).length;
    if (actionsEl) actionsEl.hidden = selectedCount === 0;
    if (selectAll) {
      selectAll.checked = rows.length > 0 && selectedCount === rows.length;
      selectAll.indeterminate = selectedCount > 0 && selectedCount < rows.length;
    }
  };

  const refreshRolesTable = () => {
    if (!rolesRoot) return;
    const wrap = rolesRoot.querySelector('.os-roles__table-wrap');
    if (!wrap) return;
    const q = rolesRoot.querySelector('#os-roles-search')?.value?.trim().toLowerCase() || '';
    const filtered = ROLES.filter((r) => !q || r.name.toLowerCase().includes(q));
    wrap.innerHTML = manageRolesTableHtml(filtered);
    syncRolesSelection();
  };

  const createRolePane = createCreateRolePane({ onSaved: refreshRolesTable });

  const deleteRolesAlert = createAlertDialog({
    title: 'Delete Role(s)?',
    description: 'Selected custom role(s) will be permanently deleted. This action cannot be undone.',
    actions: [
      { label: 'No', primary: false, onClick: ({ close }) => close() },
      {
        label: 'Yes',
        primary: true,
        onClick: ({ close }) => {
          const ids = [...rolesRoot.querySelectorAll('.os-roles__check--row .za-checkbox__input:checked')]
            .map((cb) => cb.value)
            .filter(Boolean);
          if (ids.length) {
            ROLES = ROLES.filter((r) => !ids.includes(r.id));
            refreshRolesTable();
          }
          close();
        },
      },
    ],
  });

  if (rolesRoot) {
    rolesRoot.addEventListener('change', (e) => {
      const input = e.target.closest('.za-checkbox__input');
      if (!input || !rolesRoot.contains(input)) return;
      if (input.closest('.os-roles__check--all')) {
        rolesRoot.querySelectorAll('.os-roles__check--row .za-checkbox__input').forEach((cb) => {
          cb.checked = input.checked;
        });
      }
      syncRolesSelection();
    });

    rolesRoot.querySelector('#os-roles-search')?.addEventListener('input', refreshRolesTable);

    rolesRoot.querySelector('.os-roles__add')?.addEventListener('click', () => {
      createRolePane.open();
    });

    rolesRoot.addEventListener('click', (e) => {
      const deleteSelected = e.target.closest('.os-roles__delete-selected');
      if (deleteSelected && rolesRoot.contains(deleteSelected)) {
        e.preventDefault();
        deleteRolesAlert.open();
        return;
      }

      const editBtn = e.target.closest('.os-roles__edit');
      if (editBtn && rolesRoot.contains(editBtn)) {
        e.preventDefault();
        const row = editBtn.closest('[data-os-role-row]');
        const role = ROLES.find((r) => r.id === row?.dataset.osRoleId);
        if (role) createRolePane.openEdit(role);
        return;
      }

      const deleteBtn = e.target.closest('.os-roles__delete');
      if (deleteBtn && rolesRoot.contains(deleteBtn)) {
        e.preventDefault();
        const row = deleteBtn.closest('[data-os-role-row]');
        const id = row?.dataset.osRoleId;
        if (!id) return;
        rolesRoot.querySelectorAll('.os-roles__check--row .za-checkbox__input').forEach((cb) => {
          cb.checked = cb.value === id;
        });
        syncRolesSelection();
        deleteRolesAlert.open();
      }
    });

    syncRolesSelection();
  }

  if (!usersRoot) return;

  const tabList = usersRoot.querySelector('[data-tabs-name="os-users-tabs"]');
  tabList?.addEventListener('click', (e) => {
    const tab = e.target.closest('.za-tabs__tab');
    if (!tab || !tabList.contains(tab)) return;
    const index = tab.dataset.tabsIndex;
    usersRoot.querySelectorAll('[data-os-users-tab]').forEach((panel) => {
      panel.hidden = panel.dataset.osUsersTab !== index;
    });
  });

  const actionsEl = usersRoot.querySelector('[data-os-users-actions]');
  const selectAll = usersRoot.querySelector('.os-users__check--all .za-checkbox__input');
  const rowChecks = () => [...usersRoot.querySelectorAll('.os-users__check--row .za-checkbox__input')];

  const syncSelectionActions = () => {
    const rows = rowChecks();
    const selectedCount = rows.filter((cb) => cb.checked).length;
    if (actionsEl) actionsEl.hidden = selectedCount === 0;
    if (selectAll) {
      selectAll.checked = rows.length > 0 && selectedCount === rows.length;
      selectAll.indeterminate = selectedCount > 0 && selectedCount < rows.length;
    }
  };

  usersRoot.addEventListener('change', (e) => {
    const input = e.target.closest('.za-checkbox__input');
    if (!input || !usersRoot.contains(input)) return;

    if (input.closest('.os-users__check--all')) {
      rowChecks().forEach((cb) => {
        cb.checked = input.checked;
      });
    }
    syncSelectionActions();
  });

  syncSelectionActions();

  const addUsersPane = createAddUsersPane();
  usersRoot.querySelector('.os-users__add')?.addEventListener('click', () => {
    addUsersPane.open();
  });

  const changeRoleDialog = createDialog({
    title: 'Change Role',
    showDescription: false,
    width: '440px',
    height: 'auto',
    cls: 'za-dialog--hug os-users-role-dialog-shell',
    body: changeRoleDialogBody(),
    actions: [
      { label: 'Cancel', primary: false, onClick: ({ close }) => close() },
      { label: 'Apply', primary: true, onClick: ({ close }) => close() },
    ],
  });

  const roleSelectInput = () =>
    changeRoleDialog.dialogEl?.querySelector('#os-change-role-select');

  const roleMenu = createDropdownMenu(
    CHANGE_ROLE_OPTIONS.map((label) => ({
      label,
      onClick: () => {
        const input = roleSelectInput();
        if (input) input.value = label;
      },
    })),
    { inset: true, width: 280 },
  );

  const openRoleMenu = (anchor) => {
    const input = roleSelectInput();
    const field = input?.closest('.za-input-field');
    roleMenu.toggle(field || anchor);
    input?.setAttribute('aria-expanded', 'true');
  };

  changeRoleDialog.dialogEl?.querySelector('.os-users-role-dialog__select')?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    openRoleMenu(e.currentTarget);
  });

  usersRoot.addEventListener('click', (e) => {
    const changeBtn = e.target.closest('.os-users__change-role');
    if (changeBtn && usersRoot.contains(changeBtn)) {
      e.preventDefault();
      const row = changeBtn.closest('[data-os-user-row]');
      const role = row?.dataset.osUserRole || 'User';
      const input = roleSelectInput();
      if (input) {
        input.value = CHANGE_ROLE_OPTIONS.includes(role) ? role : 'User';
      }
      changeRoleDialog.open();
      return;
    }

    const deleteBtn = e.target.closest('.os-users__delete');
    if (deleteBtn && usersRoot.contains(deleteBtn)) {
      e.preventDefault();
    }
  });

  const filterBtn = usersRoot.querySelector('[data-os-users-filter]');
  if (filterBtn) {
    const filterItems = [
      { heading: 'Roles' },
      { label: 'Organization Admin', checkbox: true, checked: false },
      { label: 'Workspace Admin', checkbox: true, checked: false },
      { label: 'Viewer', checkbox: true, checked: false },
      { label: 'User', checkbox: true, checked: false },
      { label: 'Custom Role', checkbox: true, checked: false },
      'divider',
      { heading: 'Status' },
      { label: 'Active User', checkbox: true, checked: false },
      { label: 'Inactive User', checkbox: true, checked: false },
    ];

    const filterMenu = createDropdownMenu(filterItems, {
      inset: true,
      width: 220,
      align: 'end',
      onOpenChange: (open) => {
        filterBtn.setAttribute('aria-expanded', String(open));
      },
    });

    filterBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      filterMenu.toggle(e.currentTarget);
    });
  }
}

export function destroy() {
  document.body.classList.remove('org-settings-route');
}
