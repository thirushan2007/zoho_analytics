import { seedSchedule } from './mock-data.js';

const KEY = 'za-analytics-bursting';

function readAll() {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(items) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent('za:bursting-schedules-changed'));
}

export function ensureSeed(dashboard) {
  const items = readAll();
  if (dashboard.id !== 'chat-overview') return items;
  const seed = items.find((item) => item.id === `seed-${dashboard.id}`);
  if (seed) {
    let changed = false;
    const proto = {
      lastResult: 'Success',
      nextRun: '12 Oct 2026, 14:20 IST',
      consumed: 312,
      recipientCount: 156,
      createdBy: 'Alex Morgan',
      modifiedBy: 'Alex Morgan',
      enabled: true,
    };
    Object.entries(proto).forEach(([key, value]) => {
      if (seed[key] !== value) {
        seed[key] = value;
        changed = true;
      }
    });
    if (changed) writeAll(items);
    return items;
  }
  if (items.some((item) => item.dashboardId === dashboard.id)) return items;
  const next = [seedSchedule(dashboard), ...items];
  writeAll(next);
  return next;
}

export function schedulesFor(dashboardId) {
  return readAll().filter((item) => item.dashboardId === dashboardId);
}

export function allSchedules() {
  return readAll();
}

export function setScheduleEnabled(id, enabled) {
  const items = readAll();
  const item = items.find((entry) => entry.id === id);
  if (!item || Boolean(item.enabled) === enabled) return;
  item.enabled = enabled;
  writeAll(items);
}

export function deleteSchedule(id) {
  if (!id) return;
  const items = readAll().filter((item) => item.id !== id);
  writeAll(items);
}

export function saveSchedule(schedule) {
  const items = readAll();
  const id = schedule.id || `ab-${Date.now()}`;
  const next = { ...schedule, id };
  const index = items.findIndex((item) => item.id === id);
  if (index >= 0) items[index] = next;
  else items.unshift(next);
  writeAll(items);
  return next;
}
