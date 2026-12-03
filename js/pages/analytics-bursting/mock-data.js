/* Prototype data for Analytics Bursting (dashboard only).
   Views come from the current workspace catalog in js/view-routes.js. */

import { DASHBOARD_CATALOG } from '../../view-routes.js';

export const WORKSPACE_NAME = 'Zoho SalesIQ Advanced Analytics';

/** Same folders and dashboards as the Dashboards left panel. */
export const WORKSPACE_DASHBOARD_GROUPS = [
  { heading: 'Dashboards', ids: ['chat-overview'] },
  { heading: 'Table & Reports', ids: ['gold-vs-total-newtabl'] },
  { heading: 'Auto Generated Reports', ids: ['csvparser-tests-analysis'] },
  { heading: 'Gold VS Total', ids: ['gold-vs-total'] },
];

export const WORKSPACE_DASHBOARDS = WORKSPACE_DASHBOARD_GROUPS.flatMap((group) =>
  group.ids.map((id) => ({ id, title: DASHBOARD_CATALOG[id].title, folder: group.heading }))
);

/** Opened dashboard stays selectable when it is outside this workspace list. */
export function workspaceViewOptions(current) {
  const list = WORKSPACE_DASHBOARDS.map((item) => ({ ...item }));
  if (current?.id && current.title && !list.some((item) => item.id === current.id)) {
    list.unshift({ id: current.id, title: current.title, folder: 'Open view' });
  }
  return list;
}

/** Sample rows so the picker can show search once the list is longer than 10. */
const SAMPLE_DASHBOARDS = [
  'Sales Overview Dashboard',
  'Regional Performance Dashboard',
  'Marketing Dashboard',
  'Support Tickets Dashboard',
  'Revenue Summary Dashboard',
  'Pipeline Health Dashboard',
  'Customer Satisfaction Dashboard',
  'Agent Performance Dashboard',
  'Campaign ROI Dashboard',
  'Product Usage Dashboard',
  'Executive Summary Dashboard',
].map((title, index) => ({
  id: `sample-dashboard-${index + 1}`,
  title,
  folder: 'Dashboards',
}));

/** Flat dashboard rows. Other folders stay in the catalog and are not listed yet. */
export function workspaceViewMenuItems(current, { selectedTitle, onPick } = {}) {
  const dashboardIds = new Set(
    WORKSPACE_DASHBOARD_GROUPS.find((group) => group.heading === 'Dashboards')?.ids || [],
  );
  const rows = [
    ...workspaceViewOptions(current).filter((view) => dashboardIds.has(view.id)),
    ...SAMPLE_DASHBOARDS,
  ];
  return rows.map((view) => ({
    label: view.title,
    iconId: 'ZR-dashboard24',
    selected: view.title === selectedTitle,
    onClick: () => onPick?.(view),
  }));
}

export const VARIABLES = [
  { id: 'report-month', label: 'Report Month' },
  { id: 'name', label: 'Name' },
  { id: 'team', label: 'Team' },
  { id: 'department', label: 'Department' },
  { id: 'region', label: 'Region' },
  { id: 'project', label: 'Project Name' },
];

export const FILTER_FIELDS = [
  'Industry',
  'Account Owner',
  'Account Type',
  'Lead Source',
  'Team',
];

export const CONDITIONS = [
  'Equal To',
  'Not Equal To',
  'Greater Than',
  'Less Than',
  'Greater Than Equal',
  'Less Than Equal',
  'Between',
  'Not Between',
  'Contains',
  'In',
  'Not In',
  'Is Empty',
  'Is Not Empty',
];

export const VALUE_MODES = ['Value', 'Column'];

export function emptyFilter() {
  return {
    field: FILTER_FIELDS[0],
    condition: 'Equal To',
    valueMode: 'Value',
    value: '',
    valueTo: '',
    join: 'AND',
  };
}

export const FORMATS = ['PDF', 'HTML'];
export const CADENCES = ['None', 'Daily', 'Weekly', 'Monthly', 'Yearly'];
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const ORDINALS = ['1st', '2nd', '3rd', '4th', 'Last'];
export const ORDINAL_DAYS = ['Day', ...WEEKDAYS];
export const TIMEZONES = ['Asia/Kolkata', 'UTC', 'America/New_York'];
export const INSERT_FIELDS = ['Dashboard Name', 'Report Month', 'Name', 'Team', 'Email'];

const TEAM_COLUMNS = [
  'Name', 'Email', 'Work Email', 'Alternate Email', 'Team',
  'Department', 'Region', 'Report Month', 'Project Name',
];

const TEAM_ROWS = [
  { Name: 'Ravi Kumar', Email: 'ravi.kumar@example.com', 'Work Email': 'ravi.kumar@example.com', 'Alternate Email': '', Team: 'Platform', Department: 'Engineering', Region: 'India', 'Report Month': 'Oct 2026', 'Project Name': 'Accounts' },
  { Name: 'Priya Shah', Email: 'priya.shah@example.com', 'Work Email': 'priya.shah@example.com', 'Alternate Email': 'priya.shah@example.com', Team: 'Frontend', Department: 'Engineering', Region: 'India', 'Report Month': 'Oct 2026', 'Project Name': 'Accounts' },
  { Name: 'Alex Chen', Email: '', 'Work Email': 'alex.chen@example.com', 'Alternate Email': '', Team: 'Integrations', Department: 'Engineering', Region: 'US', 'Report Month': 'Oct 2026', 'Project Name': 'CRM' },
  { Name: 'Jordan Lee', Email: 'jordan.lee@example.com', 'Work Email': '', 'Alternate Email': '', Team: 'Mobile', Department: 'Product', Region: 'US', 'Report Month': 'Oct 2026', 'Project Name': 'Accounts' },
  { Name: 'Sam Ortiz', Email: 'sam.ortiz@example.com', 'Work Email': 'sam.ortiz@example.com', 'Alternate Email': '', Team: 'Platform', Department: 'Engineering', Region: 'EU', 'Report Month': 'Oct 2026', 'Project Name': 'CRM' },
];

export const SOURCE_TABLES = {
  'Team Members': {
    columns: TEAM_COLUMNS,
    emailColumns: ['Email', 'Work Email', 'Alternate Email'],
    rows: TEAM_ROWS,
  },
  'Account Owners': {
    columns: ['Name', 'Email', 'Region', 'Team'],
    emailColumns: ['Email'],
    rows: [
      { Name: 'Mina Patel', Email: 'mina.patel@example.com', Region: 'India', Team: 'Sales' },
      { Name: 'Chris Nolan', Email: '', Region: 'US', Team: 'Sales' },
    ],
  },
};

export function recipientStats(tableName, emailColumn) {
  const table = SOURCE_TABLES[tableName];
  if (!table) return { total: 0, unique: 0, duplicate: 0, missing: 0, rows: [] };
  const emails = table.rows.map((row) => String(row[emailColumn] || '').trim());
  const counts = new Map();
  emails.forEach((email) => {
    if (!email) return;
    counts.set(email, (counts.get(email) || 0) + 1);
  });
  return {
    total: table.rows.length,
    unique: counts.size,
    duplicate: [...counts.values()].filter((n) => n > 1).length,
    missing: emails.filter((email) => !email).length,
    rows: table.rows,
  };
}

export function defaultDraft(dashboard) {
  return {
    id: '',
    dashboardId: dashboard.id,
    dashboardTitle: dashboard.title,
    name: `${dashboard.title} - Bursting schedule`,
    description: '',
    sourceTable: 'Team Members',
    emailColumn: 'Email',
    mappings: Object.fromEntries(VARIABLES.map((v) => {
      const match = TEAM_COLUMNS.includes(v.label) ? v.label : '';
      return [v.id, match];
    })),
    filters: [emptyFilter()],
    filterJoin: 'AND',
    subject: '{Dashboard Name} - {Report Month}',
    message: 'Hi {Name},\n\nHere is your personalized copy of {Dashboard Name} for {Report Month}.\n\nRegards,\nAnalytics',
    format: 'PDF',
    deliveryMode: 'attachment',
    scheduleEnabled: true,
    cadence: 'Weekly',
    interval: '1',
    weekdays: ['Monday'],
    dayOfMonth: '1',
    monthDays: ['1'],
    monthlyMode: 'dates',
    ordinal: '1st',
    ordinalDay: 'Day',
    yearMonths: ['Jan'],
    hour: '14',
    minute: '20',
    timezone: 'Asia/Kolkata',
    emailScheduleName: `Schedule-${dashboard.title}`,
  };
}

export function seedSchedule(dashboard) {
  const draft = defaultDraft(dashboard);
  const stats = recipientStats(draft.sourceTable, draft.emailColumn);
  return {
    ...draft,
    id: `seed-${dashboard.id}`,
    filters: [],
    name: 'Weekly team summary',
    description: 'Monday digest for each team member.',
    status: 'Active',
    lastRun: '14 Oct 2026, 14:20',
    lastResult: 'Success',
    nextRun: '12 Oct 2026, 14:20 IST',
    consumed: 312,
    enabled: true,
    recipientCount: 156,
    createdBy: 'Alex Morgan',
    modifiedBy: 'Alex Morgan',
    ownerEmail: 'judemartin@zohocorp.com',
  };
}

const TZ_SHORT = {
  'Asia/Kolkata': 'IST',
  UTC: 'UTC',
  'America/New_York': 'EST',
};

const MONTH_NAMES = {
  Jan: 'January',
  Feb: 'February',
  Mar: 'March',
  Apr: 'April',
  May: 'May',
  Jun: 'June',
  Jul: 'July',
  Aug: 'August',
  Sep: 'September',
  Oct: 'October',
  Nov: 'November',
  Dec: 'December',
};

function sentAt(draft) {
  const hour = String(draft.hour ?? '00');
  const minute = String(draft.minute ?? '00').padStart(2, '0');
  const h = hour === '00' ? '00' : String(Number(hour));
  const zone = TZ_SHORT[draft.timezone] || 'IST';
  return `at ${h}:${minute} ${zone}`;
}

export function scheduleSummary(draft) {
  if (!draft?.scheduleEnabled || draft.cadence === 'None') return 'Not scheduled';
  const at = sentAt(draft);
  if (draft.cadence === 'Daily') return `Email will be sent Daily ${at}`;
  if (draft.cadence === 'Weekly') {
    const days = (draft.weekdays || []).join(', ') || 'no day';
    return `Email will be sent Weekly on ${days}, ${at}`;
  }
  if (draft.cadence === 'Monthly') {
    if (draft.monthlyMode === 'ordinal') {
      return `Email will be sent Monthly on the ${draft.ordinal || '1st'} ${draft.ordinalDay || 'Day'}, ${at}`;
    }
    const days = (draft.monthDays || [draft.dayOfMonth]).filter(Boolean).join(', ') || 'no day';
    return `Email will be sent Monthly on day ${days}, ${at}`;
  }
  if (draft.cadence === 'Yearly') {
    const months = (draft.yearMonths || []).map((month) => MONTH_NAMES[month] || month);
    const monthText = months.join(', ') || 'no month';
    if ((draft.ordinalDay || 'Day') === 'Day') {
      return `Email will be sent Yearly on ${draft.ordinal || '1st'} of ${monthText}, ${at}`;
    }
    return `Email will be sent Yearly on the ${draft.ordinal} ${draft.ordinalDay} of ${monthText}, ${at}`;
  }
  return `Email will be sent ${at}`;
}
