/* ============================================================
   feedback.js — At Your Service (Feedback / Book a Demo)
   Right pane from the topbar Feedback control. Width 698px.
   ============================================================ */

import { textField, selectField } from './input.js';
import { tabs, initTabs } from './tabs.js';
import { button } from './button.js';
import { link } from './link.js';
import { createDropdownMenu } from './popup-menu.js';
import { rightPane, createRightPane } from './right-pane.js';

const TYPES = [
  {
    id: 'question',
    label: 'Ask a Question',
    title: 'Ask your Question',
    describe: 'Describe your Question',
  },
  {
    id: 'feature',
    label: 'Suggest a Feature',
    title: 'Suggest a Feature',
    describe: 'Describe your Feature',
  },
  {
    id: 'bug',
    label: 'Report a Bug',
    title: 'Report a Bug',
    describe: 'Describe the Bug',
  },
];

const PHONES = [
  { country: 'United States', tel: '+18889009646', display: '+1 (888) 900 9646' },
  { country: 'United Kingdom', tel: '+442035647890', display: '+44 (20) 35647890' },
  { country: 'Australia', tel: '+61280662898', display: '+61-2-80662898' },
  { country: 'India', tel: '+914469656060', display: '+91 44 6965 6060' },
];

const ICON_QUESTION = `
  <svg class="za-feedback__type-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M6.55 6.35c.2-2.05 1.85-3.45 4.05-3.45 2.25 0 4.05 1.4 4.05 3.5 0 1.7-.85 2.55-2.45 3.45-1.05.6-1.5 1.2-1.5 2.5"
          stroke="#EFA83B" stroke-width="1.85" stroke-linecap="round"/>
    <circle cx="10.2" cy="16.15" r="1.25" fill="#EFA83B"/>
  </svg>`;

const ICON_FEATURE = `
  <svg class="za-feedback__type-icon" viewBox="0 0 27 32" fill="none" aria-hidden="true">
    <path fill="#9A43F6" fill-rule="evenodd" d="M10.38 0L12.62 0L13.19.94L14.94 1.19L15 3.62L16 4.38L16.19 8.94L18.81 9.06L19.06 9.81L19.81 10.06L20.38 11L20.81 10.94L21.38 10L23.81 10.06L24.06 10.81L24.81 11.06L25.06 11.81L26 12.38L25.94 22.81L25.06 23.19L25 24.62L24.06 25.19L23.94 26.81L23.19 27.06L22.94 27.81L22.19 28.06L21.81 28.94L20.19 29.06L19.81 29.94L18.19 30.06L17.81 30.94L10.38 31L9.81 30.06L8.19 29.94L7.94 29.19L7.19 28.94L6.94 28.19L6.19 27.94L5.94 27.19L5.06 26.81L4.94 25.19L4.19 24.94L3.94 24.19L3.06 23.81L2.94 22.19L2.06 21.81L1.94 20.19L1.06 19.81L.94 18.19L0 17.62L.06 14.19L.81 13.94L1.19 13.06L2.81 12.94L3.19 12.06L3.81 12.06L4.19 12.94L5.81 13.06L6.06 13.81L6.81 14.06L7.19 14.94L7.94 14.81L8 2.38L8.94 1.81L9.19 1.06L9.94.81L10.19.06ZM11.62 2L11.19 2.06L10.94 2.81L10 3.38L9.94 20.81L8.19 20.94L7.94 20.19L7.06 19.81L6.94 18.19L6.06 17.81L5.94 16.19L5.19 15.94L4.81 15.06L2.38 15L2 15.38L2 16.62L2.94 17.19L3.06 18.81L3.94 19.19L4.06 20.81L4.94 21.19L5.06 22.81L5.94 23.19L6.06 24.81L6.81 25.06L7.06 25.81L7.81 26.06L8.06 26.81L8.81 27.06L9.19 27.94L10.81 28.06L11.38 29L16.62 29L17.19 28.06L18.81 27.94L19.19 27.06L20.81 26.94L21.06 26.19L21.81 25.94L22.06 25.19L22.94 24.81L23 22.38L24 21.62L24 13.38L23.06 12.81L22.81 12.06L22.19 12.06L21.94 12.81L21.06 13.19L21 14.62L20.62 15L19.06 14.81L18.94 12.19L18.19 11.94L17.62 11L16.06 11.19L15.94 12.81L15.19 13.06L14.81 13.94L14.19 13.94L13.94 13.19L13.06 12.81L13 2.38L12.81 2.06L11.88 2Z"/>
  </svg>`;

const ICON_BUG = `
  <svg class="za-feedback__type-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <g stroke="#DD0A0A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M7.2 3.2 8.6 5.4M12.8 3.2 11.4 5.4"/>
      <ellipse cx="10" cy="11.2" rx="3.85" ry="5.05"/>
      <path d="M10 6.15v10.1M6.15 11.2h7.7"/>
      <path d="M3.6 8.15 6.2 9.5M16.4 8.15 13.8 9.5M3.6 14.35 6.2 13M16.4 14.35 13.8 13"/>
    </g>
  </svg>`;

const ICONS = { question: ICON_QUESTION, feature: ICON_FEATURE, bug: ICON_BUG };

function toolIcon(file) {
  return `<img class="za-feedback__tool-icon" src="images/za-ds/feedback/${file}" alt="" width="16" height="16" draggable="false" />`;
}

const TOOL_ATTACH = toolIcon('tool-attach.png');
const TOOL_SHOT = toolIcon('tool-screenshot.png');
const TOOL_REC = toolIcon('tool-record.png');

const MONTH_CARET = `
  <svg class="za-feedback__month-caret" viewBox="0 0 8 5" aria-hidden="true">
    <path d="M0.4 0.4L4 4.4L7.6 0.4Z" fill="currentColor"/>
  </svg>`;

const CHEVRON_LEFT = `
  <svg width="6" height="10" viewBox="0 0 6 10" fill="none" aria-hidden="true">
    <path d="M4.5 1.5L1.5 5L4.5 8.5" stroke="currentColor" stroke-width="1.4"
          stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

const CHEVRON_RIGHT = `
  <svg width="6" height="10" viewBox="0 0 6 10" fill="none" aria-hidden="true">
    <path d="M1.5 1.5L4.5 5L1.5 8.5" stroke="currentColor" stroke-width="1.4"
          stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const TIMEZONES = [
  'Asia/Kolkata - IST (+05:30)',
  'America/New_York - EST (−05:00)',
  'America/Los_Angeles - PST (−08:00)',
  'Europe/London - GMT (+00:00)',
  'Australia/Sydney - AEST (+10:00)',
  'Asia/Singapore - SGT (+08:00)',
];

const MORNING_SLOTS = ['02:30 am', '03:00 am', '05:00 am', '07:00 am', '09:00 am'];

function isoDay(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(date, days) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  return next;
}

function weekDays(start) {
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(start, i);
    return {
      iso: isoDay(day),
      date: day.getDate(),
      weekday: WEEKDAYS[day.getDay()],
      month: day.getMonth(),
      year: day.getFullYear(),
    };
  });
}

function monthLabel(date) {
  return `${MONTHS[date.getMonth()]}, ${date.getFullYear()}`;
}

let uid = 0;

function typeButton(type, selected) {
  return `
    <button type="button"
            class="za-feedback__type${selected ? ' is-selected' : ''}"
            data-feedback-type="${type.id}"
            aria-pressed="${selected ? 'true' : 'false'}">
      ${ICONS[type.id]}
      <span>${type.label}</span>
    </button>`;
}

function feedbackForm(typeId, prefix) {
  const type = TYPES.find((t) => t.id === typeId) || TYPES[0];
  const titleId = `${prefix}-title`;
  const bodyId = `${prefix}-body`;
  return `
    <div class="za-feedback__types" role="group" aria-label="Feedback type">
      ${TYPES.map((t) => typeButton(t, t.id === type.id)).join('')}
    </div>

    <div class="za-feedback__field">
      <label class="za-input-label" for="${titleId}">
        <span data-feedback-title-label>${type.title}</span>
        <span class="za-feedback__req" aria-hidden="true">*</span>
      </label>
      ${textField({
        id: titleId,
        name: 'feedbackTitle',
        cls: 'za-feedback__title',
      })}
    </div>

    <div class="za-feedback__field">
      <label class="za-input-label" for="${bodyId}" data-feedback-desc-label>
        ${type.describe}
      </label>
      <div class="za-input-field za-input-field--large za-feedback__compose">
        <div class="za-input-field__control">
          <textarea class="ZATextInput" id="${bodyId}" name="feedbackBody"
                    data-feedback-body rows="3"></textarea>
          <div class="za-feedback__tools">
            <button type="button" class="za-feedback__tool" aria-label="Attach file">${TOOL_ATTACH}</button>
            <button type="button" class="za-feedback__tool" aria-label="Capture screenshot">${TOOL_SHOT}</button>
            <button type="button" class="za-feedback__tool" aria-label="Record screen">${TOOL_REC}</button>
          </div>
        </div>
      </div>
    </div>

    <div class="za-feedback__actions">
      ${button({ label: 'Close', primary: false, cls: 'za-feedback__close' })}
      ${button({ label: 'Send', primary: true, cls: 'za-feedback__send' })}
    </div>`;
}

function dayButton(day, selectedIso) {
  const on = day.iso === selectedIso;
  return `
    <button type="button"
            class="za-feedback__day${on ? ' is-selected' : ''}"
            data-demo-day="${day.iso}"
            aria-pressed="${on ? 'true' : 'false'}">
      <span class="za-feedback__day-num">${day.date}</span>
      <span class="za-feedback__day-name">${day.weekday}</span>
    </button>`;
}

function feedbackDemo(prefix, { start, selectedIso, timezone } = {}) {
  const weekStart = start || new Date(2026, 7, 10);
  const selected = selectedIso || '2026-08-12';
  const tz = timezone || TIMEZONES[0];
  const days = weekDays(weekStart);
  return `
    <div class="za-feedback__demo" data-demo-start="${isoDay(weekStart)}" data-demo-selected="${selected}">
      ${selectField({
        id: `${prefix}-tz`,
        name: 'demoTimezone',
        label: 'Timezone',
        value: tz,
        cls: 'za-feedback__tz',
      })}

      <div class="za-feedback__month-wrap">
        <button type="button" class="za-feedback__month" aria-haspopup="menu" aria-expanded="false">
          <span data-demo-month>${monthLabel(weekStart)}</span>
          ${MONTH_CARET}
        </button>
      </div>

      <div class="za-feedback__dates">
        <button type="button" class="za-feedback__dates-nav" data-demo-shift="-7" aria-label="Previous days">
          ${CHEVRON_LEFT}
        </button>
        <div class="za-feedback__dates-track" data-demo-track>
          ${days.map((day) => dayButton(day, selected)).join('')}
        </div>
        <button type="button" class="za-feedback__dates-nav" data-demo-shift="7" aria-label="Next days">
          ${CHEVRON_RIGHT}
        </button>
      </div>

      <div class="za-feedback__period">Morning</div>
      <div class="za-feedback__slots" role="group" aria-label="Morning time slots">
        ${MORNING_SLOTS.map((slot) => `
          <button type="button" class="za-feedback__slot" data-demo-slot="${slot}">${slot}</button>
        `).join('')}
      </div>
    </div>`;
}

function feedbackContact() {
  return `
    <div class="za-feedback__contact">
      <div class="za-feedback__or">(Or)</div>
      <p class="za-feedback__hours">Call us anytime between Monday-Friday</p>
      <div class="za-feedback__phones">
        ${PHONES.map((p) => `
          <div class="za-feedback__phone">
            <p class="za-feedback__country">${p.country}</p>
            ${link({ label: p.display, href: `tel:${p.tel}`, cls: 'za-feedback__tel' })}
          </div>`).join('')}
      </div>
    </div>`;
}

export function feedbackBody({ idPrefix } = {}) {
  const prefix = idPrefix || `za-feedback-${++uid}`;
  return `
    <div class="za-feedback" data-feedback-id="${prefix}">
      ${tabs({
        tier: 'primary',
        labels: ['Feedback', 'Book a Demo'],
        selected: 0,
        bottomLine: true,
        name: `${prefix}-tabs`,
        cls: 'za-feedback__tabs',
      })}
      <div class="za-feedback__panel" data-feedback-panel="0">
        ${feedbackForm('question', prefix)}
      </div>
      <div class="za-feedback__panel" data-feedback-panel="1" hidden>
        ${feedbackDemo(prefix)}
      </div>
      ${feedbackContact()}
    </div>`;
}

export function feedbackPaneMarkup(opts = {}) {
  return rightPane({
    title: 'At Your Service',
    showDescription: false,
    size: 'm',
    cls: 'za-feedback-pane',
    actions: [],
    body: feedbackBody({ idPrefix: opts.idPrefix || 'za-feedback-showcase' }),
  });
}

/** @deprecated use feedbackPaneMarkup */
export function feedbackDialogMarkup(opts = {}) {
  return feedbackPaneMarkup(opts);
}

function showFeedbackTab(root, index) {
  const key = String(index);
  root.querySelectorAll('.za-feedback__tabs .za-tabs__tab').forEach((el) => {
    const on = el.dataset.tabsIndex === key;
    el.classList.toggle('is-selected', on);
    el.setAttribute('aria-selected', String(on));
  });
  root.querySelectorAll('[data-feedback-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.feedbackPanel !== key;
  });
}

export function initFeedback(root, { onClose } = {}) {
  if (!root) return;
  initTabs(root);

  root.querySelector('.za-feedback__tabs')?.addEventListener('click', (event) => {
    const tab = event.target.closest('.za-tabs__tab');
    if (!tab) return;
    showFeedbackTab(root, tab.dataset.tabsIndex);
  });

  root.addEventListener('click', (event) => {
    const typeBtn = event.target.closest('[data-feedback-type]');
    if (typeBtn && root.contains(typeBtn)) {
      const next = TYPES.find((t) => t.id === typeBtn.dataset.feedbackType);
      if (!next) return;
      root.querySelectorAll('[data-feedback-type]').forEach((el) => {
        const on = el === typeBtn;
        el.classList.toggle('is-selected', on);
        el.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      const titleLabel = root.querySelector('[data-feedback-title-label]');
      const descLabel = root.querySelector('[data-feedback-desc-label]');
      const titleInput = root.querySelector('.za-feedback__title .ZATextInput');
      const bodyInput = root.querySelector('[data-feedback-body]');
      if (titleLabel) titleLabel.textContent = next.title;
      if (descLabel) descLabel.textContent = next.describe;
      if (titleInput) titleInput.setAttribute('aria-label', next.title);
      if (bodyInput) bodyInput.setAttribute('aria-label', next.describe);
      return;
    }

    if (event.target.closest('.za-feedback__close')) {
      onClose?.();
      return;
    }

    if (event.target.closest('.za-feedback__send')) {
      onClose?.();
    }
  });

  initDemo(root);
}

function parseIso(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function initDemo(root) {
  const demo = root.querySelector('.za-feedback__demo');
  if (!demo || demo.dataset.demoReady === 'true') return;
  demo.dataset.demoReady = 'true';

  const tzField = demo.querySelector('.za-feedback__tz');
  const tzInput = tzField?.querySelector('.ZATextInput');
  const monthBtn = demo.querySelector('.za-feedback__month');
  const monthLabelEl = demo.querySelector('[data-demo-month]');
  const track = demo.querySelector('[data-demo-track]');

  const tzMenu = createDropdownMenu(
    TIMEZONES.map((label) => ({
      label,
      selected: label === tzInput?.value,
      onClick: () => {
        if (tzInput) tzInput.value = label;
      },
    })),
    { width: 280, showSearch: true, searchPlaceholder: 'Search timezone', inset: true },
  );

  tzField?.addEventListener('click', (event) => {
    event.stopPropagation();
    tzMenu.toggle(tzField);
  });

  const monthMenu = createDropdownMenu(
    MONTHS.map((label, month) => ({
      label: `${label}, 2026`,
      selected: month === 7,
      onClick: () => {
        const start = new Date(2026, month, 1);
        demo.dataset.demoStart = isoDay(start);
        if (monthLabelEl) monthLabelEl.textContent = monthLabel(start);
        const selected = demo.dataset.demoSelected;
        if (track) track.innerHTML = weekDays(start).map((day) => dayButton(day, selected)).join('');
      },
    })),
    { width: 200, inset: true },
  );

  monthBtn?.addEventListener('click', (event) => {
    event.stopPropagation();
    monthMenu.toggle(monthBtn);
  });

  demo.addEventListener('click', (event) => {
    const shiftBtn = event.target.closest('[data-demo-shift]');
    if (shiftBtn) {
      const start = addDays(parseIso(demo.dataset.demoStart), Number(shiftBtn.dataset.demoShift));
      demo.dataset.demoStart = isoDay(start);
      if (monthLabelEl) monthLabelEl.textContent = monthLabel(start);
      const selected = demo.dataset.demoSelected;
      if (track) track.innerHTML = weekDays(start).map((day) => dayButton(day, selected)).join('');
      return;
    }

    const dayBtn = event.target.closest('[data-demo-day]');
    if (dayBtn) {
      demo.dataset.demoSelected = dayBtn.dataset.demoDay;
      demo.querySelectorAll('[data-demo-day]').forEach((el) => {
        const on = el === dayBtn;
        el.classList.toggle('is-selected', on);
        el.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      return;
    }

    const slotBtn = event.target.closest('[data-demo-slot]');
    if (slotBtn) {
      demo.querySelectorAll('[data-demo-slot]').forEach((el) => {
        el.classList.toggle('is-selected', el === slotBtn);
      });
    }
  });
}

export function createFeedbackPane(opts = {}) {
  const { onOpenChange, ...rest } = opts;
  const api = createRightPane({
    title: 'At Your Service',
    showDescription: false,
    size: 'm',
    cls: 'za-feedback-pane',
    actions: [],
    body: feedbackBody({ idPrefix: `za-feedback-${++uid}` }),
    closeOnBackdrop: true,
    onOpenChange,
    ...rest,
  });

  initFeedback(api.el, { onClose: () => api.close() });

  const origOpen = api.open;
  api.open = () => {
    origOpen();
    requestAnimationFrame(() => {
      api.el.querySelector('.za-feedback__title .ZATextInput')?.focus();
    });
  };

  return api;
}

/** @deprecated use createFeedbackPane */
export function createFeedbackDialog(opts = {}) {
  return createFeedbackPane(opts);
}

export function mountFeedback(trigger) {
  const btn = trigger || document.getElementById('topbarFeedbackBtn');
  if (!btn) return null;

  btn.setAttribute('aria-haspopup', 'dialog');
  btn.setAttribute('aria-expanded', 'false');

  const paneApi = createFeedbackPane({
    onOpenChange: (open) => btn.setAttribute('aria-expanded', String(open)),
  });

  btn.addEventListener('click', (event) => {
    event.stopPropagation();
    paneApi.open();
  });

  return paneApi;
}
