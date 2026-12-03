/* ============================================================
   activities-data.js — Activities query table mock data
   ============================================================ */

export const QUERY_TABLE_VIEW = {
  title: 'Activities',
  description: 'All Activities table, which contains all tasks, events and calls record.',
};

const OWNERS = [
  { name: 'Tina Thomas', id: '1001' },
  { name: 'Thomas Mondrake', id: '1007' },
  { name: 'Sarah Chen', id: '1012' },
  { name: 'James Wilson', id: '1018' },
];

const SUBJECTS = [
  'demo for Martin 10 user (charen)',
  'Quarterly review with enterprise team',
  'Follow-up call for CRM migration',
  'Product walkthrough for new accounts',
  'Support escalation review meeting',
  'Partner onboarding session',
  'Renewal discussion with Acme Corp',
  'Training session for sales reps',
  'Integration planning workshop',
  'Customer success check-in',
  'Pipeline review for EMEA region',
  'Webinar prep with marketing',
  'Technical demo for finance module',
  'Executive briefing on analytics rollout',
  'Weekly sync with implementation team',
  'Discovery call for trial workspace',
  'Handoff meeting with support',
  'Roadmap feedback session',
  'Security review with IT admin',
  'Campaign performance debrief',
  'Annual contract negotiation prep',
];

/** @type {Array<{
 *   activity: string,
 *   activityId: string,
 *   activityOwner: string,
 *   activityOwnerId: string,
 *   subject: string,
 *   createdTime: string,
 *   modifiedTime: string,
 *   dueDate: string,
 *   status: string,
 * }>} */
export const ACTIVITY_ROWS = SUBJECTS.map((subject, index) => {
  const owner = OWNERS[index % OWNERS.length];
  const day = String((index % 28) + 1).padStart(2, '0');
  const month = String((index % 12) + 1).padStart(2, '0');
  const year = '2024';
  const date = `${day}-${month}-${year}`;
  return {
    activity: 'Events',
    activityId: String(2584200000034665 + index),
    activityOwner: owner.name,
    activityOwnerId: owner.id,
    subject,
    createdTime: date,
    modifiedTime: date,
    dueDate: date,
    status: 'Completed',
  };
});
