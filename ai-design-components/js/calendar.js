/* ============================================================
   calendar.js — Month status calendar markup + init
   Staging: ai-design-components/css/calendar.css
   ============================================================ */

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const NAV_PREV = `
  <svg viewBox="0 0 6 11" fill="none" aria-hidden="true">
    <path d="M5.08579 0.5L0.792894 4.79289C0.402369 5.18342 0.402369 5.81658 0.792893 6.20711L5.08579 10.5" stroke="currentColor" stroke-linecap="round"/>
  </svg>`;

const NAV_NEXT = `
  <svg viewBox="0 0 6 11" fill="none" aria-hidden="true">
    <path d="M0.914214 0.5L5.20711 4.79289C5.59763 5.18342 5.59763 5.81658 5.20711 6.20711L0.914213 10.5" stroke="currentColor" stroke-linecap="round"/>
  </svg>`;

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/** @param {number} year @param {number} month 0-based */
export function padDateKey(year, month, day) {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

/**
 * @param {string} iso YYYY-MM-DD
 * @returns {{ year: number, month: number, day: number }|null}
 */
export function parseDateKey(iso) {
  const match = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]) - 1,
    day: Number(match[3]),
  };
}

export function formatMonthLabel(year, month) {
  return `${MONTH_NAMES[month] || ''} ${year}`;
}

/**
 * @param {string} iso YYYY-MM-DD
 * @param {Intl.DateTimeFormatOptions} [opts]
 */
export function formatLongDate(iso, opts = {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
}) {
  const parts = parseDateKey(iso);
  if (!parts) return iso || '';
  const date = new Date(parts.year, parts.month, parts.day);
  return date.toLocaleDateString('en-US', opts);
}

/**
 * @param {object} opts
 * @param {number} [opts.year]
 * @param {number} [opts.month] 0-based
 * @param {Record<string, 'success'|'failed'>} [opts.dayStatuses]
 * @param {string|null} [opts.selectedDate] YYYY-MM-DD
 * @param {string} [opts.subtitle]
 * @param {string} [opts.cls]
 * @param {string} [opts.id]
 */
export function calendarMarkup({
  year = new Date().getFullYear(),
  month = new Date().getMonth(),
  dayStatuses = {},
  selectedDate = null,
  subtitle = 'Data Synchronization history for the last 45 days',
  cls = '',
  id = '',
} = {}) {
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < firstDow; i += 1) {
    cells.push(`<span class="za-calendar__day za-calendar__day--empty" aria-hidden="true"></span>`);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const key = padDateKey(year, month, day);
    const status = dayStatuses[key];
    const statusCls = status === 'success'
      ? ' za-calendar__day--success'
      : status === 'failed'
        ? ' za-calendar__day--failed'
        : '';
    const selected = selectedDate === key;
    const label = formatLongDate(key, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    const statusHint = status === 'success' ? ', success' : status === 'failed' ? ', failed' : '';
    cells.push(`
      <button type="button"
              class="za-calendar__day${statusCls}${selected ? ' is-selected' : ''}"
              data-za-calendar-day="${esc(key)}"
              aria-label="${esc(label)}${esc(statusHint)}"
              ${selected ? 'aria-current="date"' : ''}>
        ${String(day).padStart(2, '0')}
      </button>`);
  }

  const trailing = (7 - ((firstDow + daysInMonth) % 7)) % 7;
  for (let i = 0; i < trailing; i += 1) {
    cells.push(`<span class="za-calendar__day za-calendar__day--empty" aria-hidden="true"></span>`);
  }

  const weekdays = WEEKDAYS.map((d) =>
    `<div class="za-calendar__weekday" aria-hidden="true">${d}</div>`,
  ).join('');

  const extra = cls ? ` ${cls}` : '';
  const idAttr = id ? ` id="${esc(id)}"` : '';

  return `
    <div class="za-calendar${extra}"${idAttr}
         role="group"
         aria-label="Activity calendar"
         data-za-calendar
         data-za-calendar-year="${year}"
         data-za-calendar-month="${month}">
      <div class="za-calendar__header">
        <div class="za-calendar__nav">
          <button type="button" class="za-calendar__nav-btn" data-za-calendar-prev aria-label="Previous month">
            ${NAV_PREV}
          </button>
          <h3 class="za-calendar__month" data-za-calendar-label>${esc(formatMonthLabel(year, month))}</h3>
          <button type="button" class="za-calendar__nav-btn" data-za-calendar-next aria-label="Next month">
            ${NAV_NEXT}
          </button>
        </div>
        ${subtitle ? `<p class="za-calendar__subtitle">${esc(subtitle)}</p>` : ''}
      </div>
      <div class="za-calendar__grid" data-za-calendar-grid role="grid">
        ${weekdays}
        ${cells.join('')}
      </div>
    </div>`;
}

/**
 * @param {ParentNode|Element|null} root
 * @param {object} [opts]
 * @param {Record<string, 'success'|'failed'>} [opts.dayStatuses]
 * @param {string|null} [opts.selectedDate]
 * @param {(iso: string) => void} [opts.onSelect]
 * @param {string} [opts.subtitle]
 * @returns {{ el: Element|null, setSelected: Function, setMonth: Function, getSelected: Function, destroy: Function }}
 */
export function initCalendar(root, {
  dayStatuses = {},
  selectedDate = null,
  onSelect,
  subtitle = 'Data Synchronization history for the last 45 days',
} = {}) {
  const host = typeof root === 'string' ? document.querySelector(root) : root;
  const el = host?.matches?.('[data-za-calendar]')
    ? host
    : host?.querySelector?.('[data-za-calendar]');
  if (!el) {
    return {
      el: null,
      setSelected() {},
      setMonth() {},
      getSelected: () => null,
      destroy() {},
    };
  }

  let year = Number(el.dataset.zaCalendarYear);
  let month = Number(el.dataset.zaCalendarMonth);
  let selected = selectedDate;
  let statuses = { ...dayStatuses };

  const render = () => {
    const markup = calendarMarkup({
      year,
      month,
      dayStatuses: statuses,
      selectedDate: selected,
      subtitle,
      cls: [...current.classList].filter((c) => c !== 'za-calendar').join(' '),
      id: current.id || undefined,
    });
    const wrap = document.createElement('div');
    wrap.innerHTML = markup.trim();
    const next = wrap.firstElementChild;
    current.replaceWith(next);
    bind(next);
    return next;
  };

  let current = el;

  const onClick = (event) => {
    const prev = event.target.closest('[data-za-calendar-prev]');
    if (prev) {
      event.preventDefault();
      month -= 1;
      if (month < 0) {
        month = 11;
        year -= 1;
      }
      current = render();
      return;
    }
    const nextBtn = event.target.closest('[data-za-calendar-next]');
    if (nextBtn) {
      event.preventDefault();
      month += 1;
      if (month > 11) {
        month = 0;
        year += 1;
      }
      current = render();
      return;
    }
    const dayBtn = event.target.closest('[data-za-calendar-day]');
    if (dayBtn) {
      event.preventDefault();
      selected = dayBtn.dataset.zaCalendarDay;
      current = render();
      onSelect?.(selected);
    }
  };

  function bind(node) {
    current = node;
    node.addEventListener('click', onClick);
  }

  bind(el);

  return {
    get el() { return current; },
    getSelected: () => selected,
    setSelected(iso) {
      selected = iso;
      const parts = parseDateKey(iso);
      if (parts) {
        year = parts.year;
        month = parts.month;
      }
      current = render();
    },
    setMonth(nextYear, nextMonth) {
      year = nextYear;
      month = nextMonth;
      current = render();
    },
    setDayStatuses(next) {
      statuses = { ...next };
      current = render();
    },
    destroy() {
      current?.removeEventListener?.('click', onClick);
    },
  };
}
