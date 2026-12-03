/* Analytics Bursting side pane — Email as Excel shell, PM wizard inside. */

import { icon } from '../../icons.js';
import { button } from '../../components/button.js';
import { textField, selectField } from '../../components/input.js';
import { link } from '../../components/link.js';
import { note } from '../../components/note.js';
import { createDropdownMenu } from '../../components/popup-menu.js';
import { radio } from '../../components/radio.js';
import { createRightPane } from '../../components/right-pane.js';
import { showNotification } from '../../components/notification.js';
import { table, tableCellText, tableTh } from '../../components/table.js';
import { wizard, initWizard } from '../../components/wizard.js';
import {
  CADENCES,
  CONDITIONS,
  FILTER_FIELDS,
  FORMATS,
  VALUE_MODES,
  emptyFilter,
  INSERT_FIELDS,
  MONTHS,
  ORDINALS,
  ORDINAL_DAYS,
  SOURCE_TABLES,
  TIMEZONES,
  VARIABLES,
  WEEKDAYS,
  defaultDraft,
  recipientStats,
  scheduleSummary,
  workspaceViewMenuItems,
  workspaceViewOptions,
} from './mock-data.js';
import { allSchedules, ensureSeed, saveSchedule, schedulesFor } from './store.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

/** Manage Email Schedule — label : value rows with aligned colons */
function viewDetailKv(label, valueHtml) {
  return `
    <div class="ab-view-details__kv">
      <span class="ab-view-details__kv-label">${esc(label)}</span>
      <span class="ab-view-details__kv-sep" aria-hidden="true">:</span>
      <span class="ab-view-details__kv-value">${valueHtml}</span>
    </div>`;
}

const STEPS = [
  { id: 1, label: 'Views & Recipients' },
  { id: 2, label: 'Personalization' },
  { id: 3, label: 'Email & Schedule' },
  { id: 4, label: 'Review' },
];

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'));
const MONTH_DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1));
const INTERVALS = {
  Daily: Array.from({ length: 7 }, (_, i) => String(i + 1)),
  Weekly: Array.from({ length: 4 }, (_, i) => String(i + 1)),
  Monthly: Array.from({ length: 12 }, (_, i) => String(i + 1)),
  Yearly: Array.from({ length: 5 }, (_, i) => String(i + 1)),
};
const CADENCE_UNITS = {
  Daily: 'Days',
  Weekly: 'Weeks',
  Monthly: 'Months',
  Yearly: 'Years',
};
const TIMEZONE_LABELS = {
  'Asia/Kolkata': '( GMT 5:30 ) India Standard Time(Asia/Kolkata)',
  UTC: '( GMT 0:00 ) Coordinated Universal Time (UTC)',
  'America/New_York': '( GMT -5:00 ) Eastern Time (America/New_York)',
};

const OWNER_EMAIL = 'judemartin@zohocorp.com';

function lastScheduleLabel(item) {
  if (item.lastResult) return item.lastResult;
  if (item.lastRun && item.lastRun !== 'Not run yet') return 'Success';
  return 'Yet to start';
}

function includeReportLabel(item) {
  if (item.format === 'HTML') {
    return item.deliveryMode === 'inline' ? 'As Inline Message' : 'As Attachment';
  }
  if (item.format === 'PDF') return 'As Attachment';
  return String(item.format || '—');
}

function formatDisplay(item) {
  if (item.format === 'HTML') {
    const mode = item.deliveryMode === 'inline' ? 'Inline' : 'Attachment';
    return `HTML · ${mode}`;
  }
  return item.format || 'PDF';
}

function schedulesConsumed(item, stats) {
  if (item.consumed != null && item.consumed !== '') return item.consumed;
  const unique = item.recipientCount ?? stats.unique;
  const emptyRows = stats.rows.filter((row) => !row[item.emailColumn || 'Email']).length;
  return 2 * Math.max(0, unique - emptyRows);
}

function createdByLabel(item) {
  return item.createdBy || item.ownerEmail || OWNER_EMAIL;
}

function modifiedByLabel(item) {
  return item.modifiedBy || item.createdBy || item.ownerEmail || OWNER_EMAIL;
}

function schedulePeriodText(item) {
  const summary = scheduleSummary(item);
  if (summary === 'Not scheduled') return summary;
  return summary.startsWith('Email will be sent ')
    ? summary.slice('Email will be sent '.length)
    : summary;
}

function fieldLabel(text, { forId = '' } = {}) {
  const attr = forId ? ` for="${esc(forId)}"` : '';
  return `<label class="za-input-label"${attr}>${esc(text)}:</label>`;
}

function textareaField(id, label, value, rows = 4) {
  return `
    <div class="za-input-field za-input-field--large">
      <div class="za-input-field__control">
        <textarea class="ZATextInput" id="${esc(id)}" rows="${rows}" aria-label="${esc(label)}">${esc(value)}</textarea>
      </div>
    </div>`;
}

function selectControl(label, value) {
  return selectField({ label, value: value || '', cls: 'ab-select' });
}

function hoursOptions() { return HOURS; }

let controller = null;

export function openAnalyticsBursting(dashboard, restoreEl, opts) {
  if (!controller) controller = createController();
  controller.open(dashboard, restoreEl, opts);
}

function createController() {
  const menus = [];
  const pane = createRightPane({
    size: 'm',
    title: 'Analytics Bursting',
    showDescription: false,
    cls: 'ab-pane',
    actions: [],
    closeOnBackdrop: false,
    exitMs: 300,
  });

  const titleEl = pane.paneEl.querySelector('.za-right-pane__title');
  const titleRow = pane.paneEl.querySelector('.za-right-pane__title-row');
  const descEl = document.createElement('p');
  descEl.className = 'za-right-pane__desc';
  descEl.id = titleEl?.id ? `${titleEl.id}-desc` : 'ab-pane-desc';
  descEl.hidden = true;
  titleRow?.after(descEl);

  const stepperEl = document.createElement('div');
  stepperEl.className = 'ab-pane__stepper';
  stepperEl.hidden = true;
  pane.paneEl.querySelector('.za-right-pane__header')?.after(stepperEl);
  const bodyEl = pane.paneEl.querySelector('.za-right-pane__body');
  const footerEl = pane.paneEl.querySelector('.za-right-pane__footer');
  const closeBtn = pane.paneEl.querySelector('[data-pane-close]');
  pane.el.classList.add('ab-pane-backdrop');
  if (closeBtn) closeBtn.innerHTML = icon('ZR-close', { size: 16 });

  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'za-right-pane__back';
  backBtn.setAttribute('aria-label', 'Back');
  backBtn.hidden = true;
  backBtn.innerHTML = icon('ZR-backIcon', { size: 16 });
  titleRow?.prepend(backBtn);

  const helpBtn = document.createElement('button');
  helpBtn.type = 'button';
  helpBtn.className = 'ab-pane__help';
  helpBtn.setAttribute('aria-label', 'Help');
  helpBtn.setAttribute('aria-haspopup', 'menu');
  helpBtn.setAttribute('aria-expanded', 'false');
  helpBtn.innerHTML = icon('ZR-help', { size: 18 });
  closeBtn?.before(helpBtn);

  const helpMenu = createDropdownMenu([
    { label: 'About Analytics Bursting', onClick: () => {
      showNotification({
        variant: 'default',
        text: 'Send each recipient a dashboard tailored to them.',
      });
    } },
  ], { width: 240, align: 'end' });
  helpMenu.el.classList.add('ab-pane-menu');
  helpBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    helpMenu.toggle(helpBtn);
    helpBtn.setAttribute('aria-expanded', String(helpMenu.el.classList.contains('is-open')));
  });

  const ui = {
    dashboard: null,
    mode: 'home',
    step: 1,
    reached: 1,
    draft: null,
    baseline: '',
    selectedId: '',
    errors: {},
    confirmDiscard: false,
    showDescription: false,
    expressionEditing: false,
    recipientQuery: '',
    editing: false,
    restoreEl: null,
    scheduleOpen: true,
  };

  function track(menu) {
    menu.el.classList.add('ab-pane-menu');
    menus.push(menu);
    return menu;
  }

  function clearMenus() {
    menus.forEach((menu) => menu.el?.remove());
    menus.length = 0;
  }

  function snapshot() {
    return JSON.stringify(ui.draft);
  }

  function isDirty() {
    return ui.mode === 'wizard' && snapshot() !== ui.baseline;
  }

  function readForm() {
    if (!ui.draft || !bodyEl) return;
    const name = bodyEl.querySelector('#ab-name');
    const desc = bodyEl.querySelector('#ab-desc');
    const subject = bodyEl.querySelector('#ab-subject');
    const message = bodyEl.querySelector('#ab-message');
    if (name) ui.draft.name = name.value;
    if (desc) ui.draft.description = desc.value;
    if (subject) ui.draft.subject = subject.value;
    if (message) ui.draft.message = message.value;
    bodyEl.querySelectorAll('[data-ab-filter]').forEach((row) => {
      const index = Number(row.dataset.abFilter);
      const filter = ui.draft.filters[index];
      if (!filter) return;
      const literal = row.querySelector('[data-ab-literal]');
      const literalTo = row.querySelector('[data-ab-literal-to]');
      if (literal) filter.value = literal.value;
      if (literalTo) filter.valueTo = literalTo.value;
    });
    const expression = bodyEl.querySelector('#ab-expression');
    if (expression && ui.expressionEditing) ui.draft.filterExpression = expression.value;
  }

  function conditionExpression(filters) {
    if (!filters.length) return '';
    if (filters.length === 1) return '( 1 )';
    const body = filters.map((filter, index) => {
      const num = String(index + 1);
      if (index === filters.length - 1) return num;
      return `${num} ${filter.join === 'OR' ? 'OR' : 'AND'}`;
    }).join(' ');
    return `( ${body} )`;
  }

  function isRangeCondition(condition) {
    return condition === 'Between' || condition === 'Not Between';
  }

  function isEmptyOperator(condition) {
    return condition === 'Is Empty' || condition === 'Is Not Empty';
  }

  function meaningfulFilters(filters) {
    return (filters || []).filter((filter) => {
      if (isEmptyOperator(filter.condition)) return true;
      return String(filter.value || '').trim() || String(filter.valueTo || '').trim();
    });
  }

  function isFilterComplete(filter) {
    if (isEmptyOperator(filter.condition)) return true;
    if (isRangeCondition(filter.condition)) {
      return Boolean(String(filter.value || '').trim() && String(filter.valueTo || '').trim());
    }
    return Boolean(String(filter.value || '').trim());
  }

  function markFilterValueError(index) {
    const row = bodyEl.querySelector(`[data-ab-filter="${index}"]`);
    const filter = ui.draft.filters[index];
    if (!row || !filter) return;
    const from = row.querySelector('[data-ab-literal]');
    const to = row.querySelector('[data-ab-literal-to]');
    const field = isRangeCondition(filter.condition) && String(filter.value || '').trim() ? to : (from || to);
    if (!field) return;
    field.classList.add('ZAErrorField');
    field.setAttribute('aria-invalid', 'true');
    field.closest('.za-input-field')?.classList.add('za-input-field--error');
    field.focus();
  }

  function bindSelect(root, label, value, options, onPick, menuOpts = {}) {
    const host = document.createElement('div');
    host.innerHTML = selectControl(label, value);
    const field = host.firstElementChild;
    root.appendChild(field);
    const input = field.querySelector('input');
    const items = Array.isArray(options) && options.length && typeof options[0] === 'object'
      ? options
      : options.map((opt, i) => ({
        label: opt,
        selected: opt === value,
        onClick: () => {
          menu.setSelected?.(i);
          if (input) input.value = opt;
          onPick(opt);
        },
      }));
    const menu = track(createDropdownMenu(items, {
      width: 280,
      showSearch: options.length > 8,
      searchPlaceholder: 'Search',
      inset: true,
      align: 'start',
      ...menuOpts,
    }));
    field.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      menu.el.style.width = `${Math.max(field.offsetWidth, 280)}px`;
      menu.toggle(field);
      if (menu.el.classList.contains('is-open')) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => placeBoundMenu(menu, field));
        });
      }
    });
    return field;
  }

  /** Product zdropdown: open below; flip above when the pane footer would clip it. */
  function placeBoundMenu(menu, field) {
    const r = field.getBoundingClientRect();
    const mh = menu.el.offsetHeight || 0;
    const footer = pane.paneEl?.querySelector('.za-right-pane__footer');
    const floor = footer?.getBoundingClientRect().top ?? window.innerHeight;
    const gap = 2;
    const below = r.bottom + gap;
    const top = below + mh > floor - 4 ? r.top - mh - gap : below;
    menu.el.style.top = `${Math.max(8, top)}px`;
    menu.el.style.left = `${r.left}px`;
  }

  function setFooter(actions) {
    footerEl.innerHTML = actions.map((action) => button({
      label: action.label,
      primary: !!action.primary,
      disabled: !!action.disabled,
    })).join('');
    footerEl.querySelectorAll('.za-btn').forEach((btn, i) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        actions[i].onClick?.();
      });
    });
  }

  function setChrome({ title, showBack, description = '' }) {
    if (titleEl) titleEl.textContent = title;
    backBtn.hidden = !showBack;
    descEl.hidden = !description;
    descEl.textContent = description;
    if (description) pane.paneEl.setAttribute('aria-describedby', descEl.id);
    else pane.paneEl.removeAttribute('aria-describedby');
  }

  function goHome() {
    ui.mode = 'home';
    ui.editing = false;
    ui.confirmDiscard = false;
    ui.step = 1;
    ui.reached = 1;
    const list = schedulesFor(ui.dashboard.id);
    if (!ui.selectedId || !list.some((item) => item.id === ui.selectedId)) {
      ui.selectedId = list[0]?.id || '';
    }
    render();
  }

  function startWizard(existing) {
    ui.mode = 'wizard';
    ui.step = 1;
    ui.reached = 1;
    ui.errors = {};
    ui.confirmDiscard = false;
    ui.editing = Boolean(existing);
    ui.showDescription = Boolean(existing?.description);
    ui.draft = existing
      ? JSON.parse(JSON.stringify(existing))
      : defaultDraft(ui.dashboard);
    if (!Array.isArray(ui.draft.filters) || !ui.draft.filters.length) {
      ui.draft.filters = [emptyFilter()];
    } else {
      ui.draft.filters = ui.draft.filters.map((filter) => ({ ...emptyFilter(), ...filter }));
    }
    ui.baseline = snapshot();
    render();
  }

  function validateStep(step) {
    readForm();
    const errors = {};
    if (step === 1 && !String(ui.draft.name || '').trim()) {
      errors.name = 'Enter a bursting schedule name.';
    }
    if (step === 1 && !ui.draft.emailColumn) {
      errors.email = 'Choose an email column.';
    }
    if (step === 3 && ui.draft.scheduleEnabled && ui.draft.cadence === 'Weekly' && !(ui.draft.weekdays || []).length) {
      errors.days = 'Select at least one day.';
    }
    if (step === 3 && ui.draft.scheduleEnabled && ui.draft.cadence === 'Monthly'
      && ui.draft.monthlyMode !== 'ordinal' && !(ui.draft.monthDays || []).length) {
      errors.days = 'Select at least one day of the month.';
    }
    if (step === 3 && ui.draft.scheduleEnabled && ui.draft.cadence === 'Yearly' && !(ui.draft.yearMonths || []).length) {
      errors.days = 'Select at least one month.';
    }
    if (step === 3 && !String(ui.draft.subject || '').trim()) {
      errors.subject = 'Enter a subject.';
    }
    ui.errors = errors;
    return Object.keys(errors).length === 0;
  }

  function nextStep() {
    if (!validateStep(ui.step)) {
      render();
      return;
    }
    ui.step = Math.min(4, ui.step + 1);
    ui.reached = Math.max(ui.reached, ui.step);
    render();
  }

  function prevStep() {
    goToStep(ui.step - 1);
  }

  function goToStep(step) {
    const next = Math.max(1, Math.min(4, Number(step) || 1));
    if (next === ui.step || next > ui.reached) return;
    readForm();
    ui.errors = {};
    ui.step = next;
    render();
  }

  function requestClose() {
    readForm();
    if (isDirty()) {
      ui.confirmDiscard = true;
      render();
      return;
    }
    pane.close();
    ui.restoreEl?.focus?.();
  }

  function save() {
    if (!validateStep(3) || !validateStep(1)) {
      ui.step = ui.errors.subject || ui.errors.days ? 3 : 1;
      render();
      return;
    }
    const stats = recipientStats(ui.draft.sourceTable, ui.draft.emailColumn);
    try {
      const saved = saveSchedule({
        ...ui.draft,
        filters: meaningfulFilters(ui.draft.filters),
        status: ui.draft.status || 'Active',
        lastRun: ui.draft.lastRun || 'Not run yet',
        lastResult: ui.draft.lastResult || 'Yet to start',
        nextRun: ui.draft.nextRun || '—',
        consumed: ui.draft.consumed ?? 0,
        enabled: ui.draft.enabled !== false,
        recipientCount: stats.unique,
      });
      ui.selectedId = saved.id;
      ui.baseline = snapshot();
      ui.confirmDiscard = false;
      ui.mode = 'home';
      pane.close();
      ui.restoreEl?.focus?.();
      showNotification({
        variant: 'success',
        text: 'Bursting schedule saved successfully.',
      });
    } catch {
      return;
    }
  }

  function renderSteps() {
    return wizard({
      labels: STEPS.map((step) => step.label),
      active: ui.step,
      reached: ui.reached,
      cls: 'ab-wizard',
    });
  }

  function scheduleForView() {
    if (ui.selectedId) {
      const picked = allSchedules().find((item) => item.id === ui.selectedId);
      if (picked) return picked;
    }
    const list = schedulesFor(ui.dashboard.id);
    return list.find((item) => item.id === ui.selectedId) || list[0];
  }

  function renderRecipients(current) {
    const stats = recipientStats(current.sourceTable, current.emailColumn);
    const emailCol = current.emailColumn || 'Email';
    const recipientCount = current.recipientCount ?? stats.unique;
    const query = ui.recipientQuery.trim().toLowerCase();
    const emails = stats.rows
      .map((row) => row[emailCol])
      .filter(Boolean);
    const filtered = emails.filter((email) => !query || String(email).toLowerCase().includes(query));
    const tableHtml = filtered.length
      ? table({
        html: `
          <div class="za-table__head">
            <div class="za-table__row" role="row">
              ${tableTh(emailCol, { help: false })}
            </div>
          </div>
          <div class="za-table__body">
            ${filtered.map((email) => `
              <div class="za-table__row" role="row">
                ${tableCellText({ title: email })}
              </div>`).join('')}
          </div>`,
      })
      : note({
        state: 'default',
        heading: false,
        text: query ? 'No matching recipients found.' : 'This table has no recipient rows.',
      });

    return `
      <div class="ab-stack ab-recipients-view">
        <p class="ab-view-details__recipients-meta">${esc(String(recipientCount))} unique recipients</p>
        <div class="ab-search" data-ab-search></div>
        ${tableHtml}
      </div>`;
  }

  function renderHome() {
    const current = scheduleForView();
    if (!current) {
      return `
        <div class="ab-stack">
          ${note({
            state: 'default',
            heading: false,
            text: 'No bursting schedule for this dashboard yet. Create one to send each recipient their own copy.',
          })}
        </div>`;
    }
    const stats = recipientStats(current.sourceTable, current.emailColumn);
    const emailCol = current.emailColumn || 'Email';
    const sourceTable = current.sourceTable || 'Team Members';
    const recipientCount = current.recipientCount ?? stats.unique;
    const consumed = schedulesConsumed(current, stats);
    const lastSchedule = lastScheduleLabel(current);
    const lastClass = lastSchedule === 'Success'
      ? ' ab-view-details__value--success'
      : lastSchedule === 'Yet to start'
        ? ' ab-view-details__value--muted'
        : '';
    const statusLabel = current.enabled === false ? 'Paused' : (current.status || 'Active');
    const periodText = schedulePeriodText(current).replace(/,\s*at\s/, ' at ');

    const dashboardTitle = esc(current.dashboardTitle || ui.dashboard.title);
    const recipientsValue = `
      ${esc(String(recipientCount))} unique recipients
      ${link({ label: 'View Details', cls: 'ab-view-details__recipients-link' })}`;

    return `
      <div class="ab-view-details">
        <section class="ab-view-details__section">
          <h3 class="ab-view-details__heading">Views Name :</h3>
          <div class="ab-view-details__panel">
            <span class="ab-view-details__view-line">
              <span class="ab-view-details__view-icon" aria-hidden="true">${icon('ZR-dashboard24', { size: 24 })}</span>
              <span class="ab-view-details__view-name za-truncate">${dashboardTitle}</span>
            </span>
          </div>
        </section>
        <section class="ab-view-details__section">
          <h3 class="ab-view-details__heading">Email :</h3>
          <div class="ab-view-details__panel ab-view-details__panel--stack">
            ${viewDetailKv('Recipients', recipientsValue)}
            ${viewDetailKv('Recipient source table', esc(sourceTable))}
            ${viewDetailKv('Email Column', esc(emailCol))}
          </div>
          <div class="ab-view-details__split ab-view-details__split--inline">
            ${viewDetailKv('Schedules Consumed', esc(String(consumed)))}
            ${viewDetailKv('Format', esc(formatDisplay(current)))}
          </div>
        </section>
        <section class="ab-view-details__section">
          <h3 class="ab-view-details__heading">Schedule Status :</h3>
          <div class="ab-view-details__panel ab-view-details__panel--stack">
            ${viewDetailKv('Last Schedule', `<span class="ab-view-details__value${lastClass}">${esc(lastSchedule)}</span>`)}
            ${viewDetailKv('Next Schedule', esc(current.nextRun || '—'))}
            ${viewDetailKv('Status', esc(statusLabel))}
          </div>
        </section>
        <section class="ab-view-details__section">
          <h3 class="ab-view-details__heading">Schedule :</h3>
          <div class="ab-view-details__kv-rail">
            ${viewDetailKv('Schedule period', esc(periodText))}
          </div>
          <div class="ab-view-details__split ab-view-details__split--inline">
            ${viewDetailKv('Created by', `<span class="za-truncate">${esc(createdByLabel(current))}</span>`)}
            ${viewDetailKv('Modified by', `<span class="za-truncate">${esc(modifiedByLabel(current))}</span>`)}
          </div>
        </section>
      </div>`;
  }

  function renderManage() {
    const list = schedulesFor(ui.dashboard.id);
    if (!list.length) {
      return note({
        state: 'default',
        heading: false,
        text: 'No bursting schedules for this dashboard.',
      });
    }
    return `
      <div class="ab-stack">
        <p class="ab-meta">Select a bursting schedule to view or edit.</p>
        <ul class="ab-manage">
          ${list.map((item) => `
            <li>
              <button type="button" class="ab-manage__item" data-ab-open="${esc(item.id)}">
                <span class="ab-manage__name za-truncate">${esc(item.name)}</span>
                <span class="ab-meta">${esc(item.recipientCount ?? 0)} recipients</span>
              </button>
            </li>`).join('')}
        </ul>
        <div>${link({ label: '+ Create bursting schedule', cls: 'ab-create-link' })}</div>
      </div>`;
  }

  function renderStep1() {
    const stats = recipientStats(ui.draft.sourceTable, ui.draft.emailColumn);
    return `
      <section class="ab-stack">
        <h3 class="ab-title">Bursting schedule details</h3>
        <div class="ab-field ab-compact">
          ${fieldLabel('Bursting schedule name', { forId: 'ab-name' })}
          ${textField({
            id: 'ab-name',
            label: 'Bursting schedule name',
            value: ui.draft.name,
            error: Boolean(ui.errors.name),
            errorText: ui.errors.name || '',
          })}
        </div>
        ${ui.showDescription
          ? `<div class="ab-field ab-compact">
              ${fieldLabel('Description', { forId: 'ab-desc' })}
              ${textareaField('ab-desc', 'Description', ui.draft.description, 3)}
            </div>`
          : `<div>${link({ label: 'Add a description', cls: 'ab-desc-link' })}</div>`}
        <div class="ab-field ab-compact">
          <div data-ab-slot="view"></div>
        </div>
        <div class="ab-recipients">
          <h3 class="ab-title">Recipients</h3>
          <div class="ab-row">
            <div class="ab-field" data-ab-slot="source"></div>
            <div class="ab-field" data-ab-slot="email"></div>
          </div>
          ${ui.errors.email ? `<p class="ZAErrormsg" role="alert">${esc(ui.errors.email)}</p>` : ''}
          <div class="ab-recipient-panel" role="group" aria-label="Recipient summary">
            <div class="ab-recipient-panel__item">
              <p class="ab-recipient-panel__label">total rows in the selected table</p>
              <p class="ab-recipient-panel__value">${esc(String(stats.total))}</p>
            </div>
            <div class="ab-recipient-panel__item">
              <p class="ab-recipient-panel__label">unique users found</p>
              <p class="ab-recipient-panel__value">${esc(String(stats.unique))}</p>
            </div>
            <div class="ab-recipient-panel__item">
              <p class="ab-recipient-panel__label">email addresses found in more than one row</p>
              <p class="ab-recipient-panel__value">${esc(String(stats.duplicate))}</p>
            </div>
            <div class="ab-recipient-panel__item">
              <p class="ab-recipient-panel__label">rows with no email addresses</p>
              <p class="ab-recipient-panel__value">${esc(String(stats.missing))}</p>
            </div>
          </div>
        </div>
      </section>`;
  }

  function renderStep2() {
    const columns = ['', ...(SOURCE_TABLES[ui.draft.sourceTable]?.columns || [])];
    return `
      <section class="ab-stack">
        <div>
          <h3 class="ab-title">Filter dashboard for each recipient</h3>
          <p class="ab-meta">Each recipient’s dashboard is filtered by the conditions below.</p>
        </div>
        <div class="ab-conditions${ui.draft.filters.length > 1 ? ' is-multi' : ''}">
          <div class="ab-conditions__head">
            <span></span>
            <span>Column Name</span>
            <span>Operator</span>
            <span>Column Value</span>
          </div>
          <div data-ab-filters></div>
          <div class="ab-conditions__add">
            <div class="ab-conditions__add-link">
              ${link({ label: '+ Add Condition', cls: 'ab-add-filter' })}
            </div>
            ${ui.draft.filters.length > 1 ? `
              <div class="ab-expression">
                <span class="ab-expression__label">Condition Expression:</span>
                ${textField({
                  id: 'ab-expression',
                  label: 'Condition Expression',
                  value: ui.draft.filterExpression || conditionExpression(ui.draft.filters),
                  disabled: !ui.expressionEditing,
                  cls: 'ab-expression__field',
                })}
                ${link({ label: ui.expressionEditing ? 'Done' : 'Edit', cls: 'ab-expression-edit' })}
              </div>` : ''}
          </div>
        </div>
        <div>
          <h3 class="ab-title">Map dashboard variables</h3>
          <p class="ab-meta">Map each dashboard variable to a column in the recipient table.</p>
        </div>
        <div class="ab-map" data-ab-slot="maps" data-ab-columns="${esc(columns.join('|'))}"></div>
      </section>`;
  }

  function renderStep3() {
    const scheduled = ui.draft.scheduleEnabled && ui.draft.cadence !== 'None';
    const scheduleContentId = 'ab-schedule-content';
    const choiceButtons = (items, selected, { group, label, dayRow = false }) => `
      <div class="${dayRow ? 'ab-schedule__days' : 'ab-schedule__grid'}" data-ab-choice="${group}"
           ${dayRow ? '' : `style="--ab-cols:${group === 'year-month' ? 4 : 7}"`}
           role="group" aria-label="${esc(label)}">
        ${items.map((item) => {
          const value = String(item);
          const on = selected.map(String).includes(value);
          const text = dayRow && value.length > 3 ? value.slice(0, 3).toUpperCase() : value;
          return button({
            primary: on,
            label: text,
            cls: dayRow ? 'ab-schedule__day' : 'ab-schedule__cell',
            ariaPressed: on,
            ariaLabel: value,
          });
        }).join('')}
      </div>`;
    return `
      <section class="ab-stack">
        <div class="ab-field">
          <div class="ab-field__head">
            ${fieldLabel('Subject', { forId: 'ab-subject' })}
            <button type="button" class="za-link ab-insert" data-ab-insert="subject">Insert field</button>
          </div>
          ${textField({
            id: 'ab-subject',
            label: 'Subject',
            value: ui.draft.subject,
            error: Boolean(ui.errors.subject),
            errorText: ui.errors.subject || '',
          })}
        </div>
        <div class="ab-field">
          <div class="ab-field__head">
            ${fieldLabel('Message', { forId: 'ab-message' })}
            <button type="button" class="za-link ab-insert" data-ab-insert="message">Insert field</button>
          </div>
          ${textareaField('ab-message', 'Message', ui.draft.message, 5)}
        </div>
        <div class="ab-field" data-ab-slot="format"></div>
        ${ui.draft.format === 'HTML' ? `
          <div class="ab-delivery-mode">
            ${fieldLabel('Mode')}
            <div class="ab-delivery-mode__options" role="radiogroup" aria-label="Mode">
              ${radio({
                name: 'ab-delivery-mode',
                value: 'attachment',
                label: 'As Attachment',
                checked: ui.draft.deliveryMode !== 'inline',
              })}
              ${radio({
                name: 'ab-delivery-mode',
                value: 'inline',
                label: 'As Inline Message',
                checked: ui.draft.deliveryMode === 'inline',
              })}
            </div>
          </div>` : ''}
        <section class="ab-schedule">
          <button type="button" class="ab-schedule__toggle"
                  aria-expanded="${ui.scheduleOpen}" aria-controls="${scheduleContentId}">
            <svg class="ab-schedule__chevron" viewBox="0 0 8 8" fill="none" aria-hidden="true">
              <path d="M1.5 2.5L4 5.5L6.5 2.5" stroke="currentColor" stroke-width="1.2"
                    stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Schedule Email</span>
          </button>
          <div class="ab-schedule__content" id="${scheduleContentId}"${ui.scheduleOpen ? '' : ' hidden'}>
            <div class="ab-schedule__panel">
              <div class="ab-schedule__row">
                <span class="ab-schedule__label">Schedule</span>
                <div class="ab-schedule__controls">
                  <div class="ab-field ab-schedule__cadence" data-ab-slot="cadence"></div>
                  ${scheduled ? `
                    <span class="ab-schedule__label">Every:</span>
                    <div class="ab-field ab-schedule__interval" data-ab-slot="interval"></div>
                    <span class="ab-schedule__unit">${esc(CADENCE_UNITS[ui.draft.cadence])}</span>
                  ` : ''}
                </div>
              </div>
              ${scheduled ? `
                ${ui.draft.cadence === 'Weekly' ? `
                  <div class="ab-schedule__indent">
                    ${choiceButtons(WEEKDAYS, ui.draft.weekdays || [], { group: 'weekday', label: 'Days of week', dayRow: true })}
                  </div>` : ''}
                ${ui.draft.cadence === 'Monthly' ? `
                  <div class="ab-schedule__indent">
                    <div class="ab-schedule__mode" role="radiogroup" aria-label="Monthly schedule type">
                      ${radio({
                        name: 'ab-monthly-mode',
                        value: 'dates',
                        label: 'Days of the Month',
                        checked: ui.draft.monthlyMode !== 'ordinal',
                      })}
                      ${radio({
                        name: 'ab-monthly-mode',
                        value: 'ordinal',
                        label: 'On The',
                        checked: ui.draft.monthlyMode === 'ordinal',
                      })}
                    </div>
                    ${ui.draft.monthlyMode === 'ordinal'
                      ? `<div class="ab-schedule__ordinal">
                          <div class="ab-field" data-ab-slot="ordinal"></div>
                          <div class="ab-field ab-schedule__ordinal-day" data-ab-slot="ordinal-day"></div>
                        </div>`
                      : choiceButtons(MONTH_DAYS, ui.draft.monthDays || [ui.draft.dayOfMonth], { group: 'month-day', label: 'Days of the month' })}
                  </div>` : ''}
                ${ui.draft.cadence === 'Yearly' ? `
                  <div class="ab-schedule__indent">
                    ${choiceButtons(MONTHS, ui.draft.yearMonths || [], { group: 'year-month', label: 'Months of the year' })}
                    <div class="ab-schedule__on-the">
                      <span class="ab-schedule__on-label">On The:</span>
                      <div class="ab-field" data-ab-slot="ordinal"></div>
                      <div class="ab-field ab-schedule__ordinal-day" data-ab-slot="ordinal-day"></div>
                    </div>
                  </div>` : ''}
                <div class="ab-schedule__row">
                  <span class="ab-schedule__label">Time:</span>
                  <div class="ab-schedule__controls ab-time">
                    <div class="ab-field" data-ab-slot="hour"></div>
                    <span class="ab-schedule__unit">Hrs</span>
                    <div class="ab-field" data-ab-slot="minute"></div>
                    <span class="ab-schedule__unit">Mins</span>
                  </div>
                </div>
                <div class="ab-schedule__timezone">
                  <span>Time Zone:</span>
                  <span class="ab-schedule__timezone-value">${esc(TIMEZONE_LABELS[ui.draft.timezone] || ui.draft.timezone)}</span>
                  ${link({ label: 'Change', cls: 'ab-timezone-change' })}
                </div>
                <p class="ab-schedule__note">${esc(scheduleSummary(ui.draft))}</p>` : ''}
              ${ui.errors.days ? `<p class="ZAErrormsg" id="ab-days-error" role="alert">${esc(ui.errors.days)}</p>` : ''}
            </div>
          </div>
        </section>
      </section>`;
  }

  function renderStep4() {
    const stats = recipientStats(ui.draft.sourceTable, ui.draft.emailColumn);
    const names = stats.rows
      .map((row) => row.Name)
      .filter(Boolean);
    const filterCount = meaningfulFilters(ui.draft.filters).length;
    const mapped = VARIABLES.filter((variable) => ui.draft.mappings?.[variable.id]).length;
    const reviewRows = (rows) => rows.map(([label, value]) => `
      <div class="ab-review__row">
        <span class="ab-review__label">${esc(label)}</span>
        <span class="ab-review__colon" aria-hidden="true">:</span>
        <span class="ab-review__value">${esc(value)}</span>
      </div>`).join('');
    const reviewSection = (title, rows) => `
      <section class="ab-review__section">
        <div class="ab-review__head">
          <h3 class="ab-review__heading">${esc(title)}</h3>
        </div>
        <div class="ab-review__rows">${reviewRows(rows)}</div>
      </section>`;
    const emailRows = [
      ['Format', ui.draft.format],
    ];
    if (ui.draft.format === 'HTML') {
      emailRows.push(['Mode', ui.draft.deliveryMode === 'inline' ? 'As Inline Message' : 'As Attachment']);
    }
    emailRows.push(['Schedule', scheduleSummary(ui.draft)]);
    return `
      <section class="ab-review">
        <div class="ab-review__summary">
          <h3 class="ab-review__title">Bursting Summary</h3>
          <p class="ab-review__name">Schedule Name: ${esc(ui.draft.name || 'Bursting schedule')}</p>
          <p class="ab-review__desc">Review views, recipients, filters, and schedule before you create this bursting schedule.</p>
        </div>
        <div class="ab-review__sections">
          ${reviewSection('Views & Recipients', [
            ['Dashboard', ui.draft.dashboardTitle || '—'],
            ['Recipients', String(stats.unique)],
            ['Source table', ui.draft.sourceTable || '—'],
            ['Email column', ui.draft.emailColumn || '—'],
          ])}
          ${reviewSection('Personalization', [
            ['Mapped variables', String(mapped)],
            ['Filters', filterCount ? `${filterCount} condition${filterCount === 1 ? '' : 's'}` : 'None'],
          ])}
          ${reviewSection('Email & Schedule', emailRows)}
          <section class="ab-review__section">
            <div class="ab-review__head">
              <h3 class="ab-review__heading">Send test mail</h3>
            </div>
            <p class="ab-review__desc">The test email is sent to you, using the selected recipient's data.</p>
            <div class="ab-test-row">
              <div class="ab-field" data-ab-slot="test" data-ab-names="${esc(names.join('|'))}"></div>
              ${button({ primary: true, label: 'Send', id: 'ab-test-mail' })}
            </div>
          </section>
        </div>
      </section>`;
  }

  function renderDiscard() {
    return note({
      state: 'error',
      heading: false,
      text: 'Discard unsaved changes to this bursting schedule?',
    });
  }

  function mountDynamic(root) {
    const draft = ui.draft;
    if (!draft) return;

    const viewSlot = root.querySelector('[data-ab-slot="view"]');
    if (viewSlot) {
      viewSlot.insertAdjacentHTML('beforeend', fieldLabel('Select a view for bursting'));
      const viewItems = workspaceViewMenuItems(ui.dashboard, {
        selectedTitle: draft.dashboardTitle,
        onPick: (picked) => {
          if (!picked) return;
          readForm();
          draft.dashboardId = picked.id;
          draft.dashboardTitle = picked.title;
          render();
        },
      });
      bindSelect(viewSlot, 'Select a view for bursting', draft.dashboardTitle, viewItems, () => {}, {
        showSearch: viewItems.length > 10,
        searchPlaceholder: 'Search views',
      });
    }

    const sourceSlot = root.querySelector('[data-ab-slot="source"]');
    if (sourceSlot) {
      sourceSlot.insertAdjacentHTML('beforeend', fieldLabel('Source table for recipients'));
      bindSelect(sourceSlot, 'Source table', draft.sourceTable, Object.keys(SOURCE_TABLES), (value) => {
        readForm();
        draft.sourceTable = value;
        const table = SOURCE_TABLES[value];
        if (!table.emailColumns.includes(draft.emailColumn)) draft.emailColumn = table.emailColumns[0];
        render();
      });
    }

    const emailSlot = root.querySelector('[data-ab-slot="email"]');
    if (emailSlot) {
      const cols = SOURCE_TABLES[draft.sourceTable]?.emailColumns || [];
      emailSlot.insertAdjacentHTML('beforeend', fieldLabel('Email column'));
      bindSelect(emailSlot, 'Email column', draft.emailColumn, cols, (value) => {
        readForm();
        draft.emailColumn = value;
        render();
      });
    }

    const mapHost = root.querySelector('[data-ab-slot="maps"]');
    if (mapHost) {
      const columns = (mapHost.dataset.abColumns || '').split('|');
      VARIABLES.forEach((variable) => {
        const row = document.createElement('div');
        row.className = 'ab-map__row';
        row.innerHTML = `<span class="ab-map__label">${esc(variable.label)}</span>`;
        mapHost.appendChild(row);
        bindSelect(row, `Map ${variable.label}`, draft.mappings[variable.id] || 'Choose a column', columns.map((col) => col || 'Choose a column'), (value) => {
          draft.mappings[variable.id] = value === 'Choose a column' ? '' : value;
        });
      });
    }

    const filtersHost = root.querySelector('[data-ab-filters]');
    if (filtersHost) {
      const sourceColumns = SOURCE_TABLES[draft.sourceTable]?.columns || FILTER_FIELDS;
      const multi = draft.filters.length > 1;
      draft.filters.forEach((filter, index) => {
        const row = document.createElement('div');
        row.className = 'ab-filter';
        row.dataset.abFilter = String(index);
        const number = document.createElement('span');
        number.className = 'ab-conditions__num';
        number.textContent = String(index + 1);
        row.appendChild(number);
        filtersHost.appendChild(row);
        bindSelect(row, 'Column Name', filter.field, FILTER_FIELDS, (value) => { filter.field = value; }, { showSearch: false });
        bindSelect(row, 'Operator', filter.condition, CONDITIONS, (value) => {
          readForm();
          filter.condition = value;
          draft.filterExpression = '';
          render();
        }, { showSearch: false });
        const based = document.createElement('div');
        based.className = 'ab-filter__based';
        if (isRangeCondition(filter.condition)) based.classList.add('ab-filter__based--range');
        if (isEmptyOperator(filter.condition)) based.classList.add('is-empty');
        row.appendChild(based);
        if (!isEmptyOperator(filter.condition) && !isRangeCondition(filter.condition)) {
          bindSelect(based, 'Column Value type', filter.valueMode || 'Value', VALUE_MODES, (value) => {
            readForm();
            filter.valueMode = value;
            filter.value = value === 'Column' ? (sourceColumns[0] || '') : '';
            filter.valueTo = '';
            render();
          }, { showSearch: false });
        }
        if (!isEmptyOperator(filter.condition)) {
          const values = document.createElement('div');
          values.className = 'ab-filter__values';
          based.appendChild(values);
          const range = isRangeCondition(filter.condition);
          const columnMode = !range && (filter.valueMode || 'Value') === 'Column';
          if (columnMode) {
            bindSelect(values, 'Column Value', filter.value || sourceColumns[0] || '', sourceColumns, (value) => {
              filter.value = value;
            }, { showSearch: sourceColumns.length > 8 });
          } else {
            values.innerHTML = textField({
              label: range ? 'From' : 'Column Value',
              value: filter.value || '',
              placeholder: range ? 'From' : 'Enter a value',
              cls: 'ab-literal',
            });
            values.querySelector('input')?.setAttribute('data-ab-literal', '');
            if (range) {
              values.insertAdjacentHTML('beforeend', textField({
                label: 'To',
                value: filter.valueTo || '',
                placeholder: 'To',
                cls: 'ab-literal',
              }));
              values.querySelectorAll('input')[1]?.setAttribute('data-ab-literal-to', '');
            }
            values.querySelectorAll('input').forEach((input) => {
              input.addEventListener('input', () => {
                input.classList.remove('ZAErrorField');
                input.removeAttribute('aria-invalid');
                input.closest('.za-input-field')?.classList.remove('za-input-field--error');
              });
            });
          }
        }
        if (multi && index < draft.filters.length - 1) {
          const joinHost = document.createElement('div');
          joinHost.innerHTML = link({ label: filter.join === 'OR' ? 'OR' : 'AND', cls: 'ab-conditions__join' });
          const join = joinHost.firstElementChild;
          join.addEventListener('click', () => {
            readForm();
            filter.join = filter.join === 'OR' ? 'AND' : 'OR';
            draft.filterExpression = '';
            render();
          });
          row.appendChild(join);
        } else if (multi) {
          row.insertAdjacentHTML('beforeend', '<span class="ab-conditions__join"></span>');
        }
        if (multi) {
          const remove = document.createElement('button');
          remove.type = 'button';
          remove.className = 'ab-filter__remove';
          remove.setAttribute('aria-label', `Remove condition ${index + 1}`);
          remove.innerHTML = icon('ZR-close', { size: 10 });
          remove.addEventListener('click', () => {
            readForm();
            draft.filters.splice(index, 1);
            if (!draft.filters.length) draft.filters.push(emptyFilter());
            draft.filterExpression = '';
            render();
          });
          row.appendChild(remove);
        }
      });
    }

    const formatSlot = root.querySelector('[data-ab-slot="format"]');
    if (formatSlot) {
      formatSlot.insertAdjacentHTML('beforeend', fieldLabel('Delivery format'));
      bindSelect(formatSlot, 'Format', draft.format, FORMATS, (value) => {
        readForm();
        draft.format = value;
        if (value === 'HTML') draft.deliveryMode = draft.deliveryMode || 'attachment';
        render();
      });
    }
    const cadenceSlot = root.querySelector('[data-ab-slot="cadence"]');
    if (cadenceSlot) {
      bindSelect(cadenceSlot, 'Schedule', draft.cadence, CADENCES, (value) => {
        readForm();
        draft.cadence = value;
        draft.scheduleEnabled = value !== 'None';
        draft.interval = '1';
        if (value === 'Weekly' && !(draft.weekdays || []).length) draft.weekdays = ['Monday'];
        if (value === 'Monthly') {
          draft.monthlyMode = draft.monthlyMode || 'dates';
          if (!(draft.monthDays || []).length) draft.monthDays = [draft.dayOfMonth || '1'];
        }
        if (value === 'Yearly' && !(draft.yearMonths || []).length) draft.yearMonths = ['Jan'];
        draft.ordinal = draft.ordinal || '1st';
        draft.ordinalDay = draft.ordinalDay || 'Day';
        render();
      });
    }
    const intervalSlot = root.querySelector('[data-ab-slot="interval"]');
    if (intervalSlot) {
      bindSelect(intervalSlot, 'Every', draft.interval, INTERVALS[draft.cadence] || ['1'], (value) => {
        readForm();
        draft.interval = value;
        render();
      });
    }
    const ordinalSlot = root.querySelector('[data-ab-slot="ordinal"]');
    if (ordinalSlot) {
      bindSelect(ordinalSlot, 'Occurrence', draft.ordinal || '1st', ORDINALS, (value) => {
        readForm();
        draft.ordinal = value;
        render();
      });
    }
    const ordinalDaySlot = root.querySelector('[data-ab-slot="ordinal-day"]');
    if (ordinalDaySlot) {
      bindSelect(ordinalDaySlot, 'Day', draft.ordinalDay || 'Day', ORDINAL_DAYS, (value) => {
        readForm();
        draft.ordinalDay = value;
        render();
      });
    }
    const hourSlot = root.querySelector('[data-ab-slot="hour"]');
    if (hourSlot) {
      bindSelect(hourSlot, 'Hour', draft.hour, hoursOptions(), (value) => {
        readForm();
        draft.hour = value;
        render();
      });
    }
    const minuteSlot = root.querySelector('[data-ab-slot="minute"]');
    if (minuteSlot) {
      bindSelect(minuteSlot, 'Minute', draft.minute, MINUTES, (value) => {
        readForm();
        draft.minute = value;
        render();
      });
    }
    const timezoneBtn = root.querySelector('.ab-timezone-change');
    if (timezoneBtn) {
      const timezoneMenu = track(createDropdownMenu(
        TIMEZONES.map((zone) => ({
          label: TIMEZONE_LABELS[zone] || zone,
          selected: zone === draft.timezone,
          onClick: () => {
            draft.timezone = zone;
            render();
          },
        })),
        { width: 360, inset: true, align: 'start' },
      ));
      timezoneBtn.setAttribute('aria-haspopup', 'menu');
      timezoneBtn.setAttribute('aria-expanded', 'false');
      timezoneBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        timezoneMenu.toggle(timezoneBtn);
        timezoneBtn.setAttribute('aria-expanded', String(timezoneMenu.el.classList.contains('is-open')));
      });
    }
    const testSlot = root.querySelector('[data-ab-slot="test"]');
    if (testSlot) {
      const names = (testSlot.dataset.abNames || '').split('|').filter(Boolean);
      testSlot.insertAdjacentHTML('beforeend', fieldLabel('Recipient'));
      bindSelect(testSlot, 'Recipient', names[0] || 'No recipients', names.length ? names : ['No recipients'], (value) => {
        ui.testRecipient = value;
      });
      ui.testRecipient = ui.testRecipient || names[0] || '';
    }
  }

  function bindBody(root) {
    root.querySelector('.ab-desc-link')?.addEventListener('click', () => {
      readForm();
      ui.showDescription = true;
      render();
    });
    root.querySelector('.ab-expression-edit')?.addEventListener('click', () => {
      readForm();
      if (ui.expressionEditing) {
        const computed = conditionExpression(ui.draft.filters);
        if ((ui.draft.filterExpression || '').trim() === computed) ui.draft.filterExpression = '';
        ui.expressionEditing = false;
      } else {
        ui.expressionEditing = true;
      }
      render();
      if (ui.expressionEditing) bodyEl.querySelector('#ab-expression')?.focus();
    });
    root.querySelector('.ab-add-filter')?.addEventListener('click', () => {
      readForm();
      const invalid = ui.draft.filters.findIndex((filter) => !isFilterComplete(filter));
      if (invalid >= 0) {
        markFilterValueError(invalid);
        return;
      }
      ui.draft.filters.push(emptyFilter());
      ui.draft.filterExpression = '';
      render();
    });
    root.querySelector('.ab-view-details__recipients-link')?.addEventListener('click', () => {
      ui.mode = 'recipients';
      ui.recipientQuery = '';
      render();
    });
    root.querySelector('.ab-manage-link')?.addEventListener('click', () => {
      ui.mode = 'manage';
      render();
    });
    root.querySelector('.ab-create-link')?.addEventListener('click', () => startWizard(null));
    root.querySelectorAll('[data-ab-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.selectedId = btn.dataset.abOpen;
        ui.mode = 'home';
        render();
      });
    });
    root.querySelectorAll('[data-ab-choice]').forEach((group) => {
      group.querySelectorAll('.ab-schedule__day, .ab-schedule__cell').forEach((btn) => {
        btn.addEventListener('click', () => {
          readForm();
          const value = btn.getAttribute('aria-label');
          const kind = group.dataset.abChoice;
          const toggle = (list, order) => {
            const next = new Set(list || []);
            if (next.has(value)) next.delete(value);
            else next.add(value);
            return order.filter((item) => next.has(item));
          };
          if (kind === 'weekday') ui.draft.weekdays = toggle(ui.draft.weekdays, WEEKDAYS);
          if (kind === 'month-day') {
            ui.draft.monthDays = toggle(ui.draft.monthDays, MONTH_DAYS);
            ui.draft.dayOfMonth = ui.draft.monthDays[0] || '1';
          }
          if (kind === 'year-month') ui.draft.yearMonths = toggle(ui.draft.yearMonths, MONTHS);
          render();
        });
      });
    });
    root.querySelectorAll('input[name="ab-delivery-mode"]').forEach((input) => {
      input.addEventListener('change', () => {
        ui.draft.deliveryMode = input.value;
      });
    });
    root.querySelectorAll('input[name="ab-monthly-mode"]').forEach((input) => {
      input.addEventListener('change', () => {
        readForm();
        ui.draft.monthlyMode = input.value;
        render();
      });
    });
    root.querySelector('.ab-schedule__toggle')?.addEventListener('click', (event) => {
      const buttonEl = event.currentTarget;
      ui.scheduleOpen = !ui.scheduleOpen;
      buttonEl.setAttribute('aria-expanded', String(ui.scheduleOpen));
      const content = root.querySelector(`#${buttonEl.getAttribute('aria-controls')}`);
      if (content) content.hidden = !ui.scheduleOpen;
    });
    root.querySelectorAll('[data-ab-insert]').forEach((btn) => {
      const targetId = btn.dataset.abInsert === 'subject' ? 'ab-subject' : 'ab-message';
      const menu = track(createDropdownMenu(
        INSERT_FIELDS.map((field) => ({
          label: field,
          onClick: () => {
            const el = root.querySelector(`#${targetId}`);
            if (!el) return;
            const token = `{${field}}`;
            const start = el.selectionStart ?? el.value.length;
            const end = el.selectionEnd ?? el.value.length;
            el.value = `${el.value.slice(0, start)}${token}${el.value.slice(end)}`;
            readForm();
            el.focus();
          },
        })),
        { width: 200, showSearch: false, inset: true },
      ));
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        menu.toggle(btn);
      });
    });
    root.querySelector('#ab-test-mail')?.addEventListener('click', () => {
      const who = ui.testRecipient || 'the selected recipient';
      showNotification({
        variant: 'success',
        text: `Test mail queued for you, using ${who}'s data. No email was sent.`,
      });
    });
    const searchHost = root.querySelector('[data-ab-search]');
    if (searchHost) {
      searchHost.innerHTML = textField({
        id: 'ab-recipient-search',
        label: 'Search recipients',
        placeholder: 'Search recipients',
        value: ui.recipientQuery,
      });
      searchHost.querySelector('input')?.addEventListener('input', (e) => {
        ui.recipientQuery = e.target.value;
        render();
        const again = bodyEl.querySelector('#ab-recipient-search');
        again?.focus();
        const len = again?.value.length ?? 0;
        again?.setSelectionRange?.(len, len);
      });
    }
    mountDynamic(root);
  }

  function setStepper(html) {
    stepperEl.hidden = !html;
    stepperEl.innerHTML = html || '';
  }

  function render() {
    clearMenus();
    setStepper('');
    const dashboard = ui.dashboard;
    if (!dashboard) return;

    if (ui.confirmDiscard) {
      setChrome({ title: 'Analytics Bursting', showBack: false });
      bodyEl.innerHTML = `<div class="ab-stack">${renderDiscard()}</div>`;
      setFooter([
        { label: 'Keep editing', onClick: () => { ui.confirmDiscard = false; render(); } },
        { label: 'Discard', primary: true, onClick: () => { ui.confirmDiscard = false; pane.close(); ui.restoreEl?.focus?.(); } },
      ]);
      return;
    }

    if (ui.mode === 'recipients') {
      const current = scheduleForView();
      setChrome({
        title: 'Recipients',
        description: current ? `${current.recipientCount ?? recipientStats(current.sourceTable, current.emailColumn).unique} unique recipients` : '',
        showBack: true,
      });
      stepperEl.hidden = true;
      bodyEl.innerHTML = current ? renderRecipients(current) : renderHome();
      bindBody(bodyEl);
      setFooter([{
        label: 'Close',
        onClick: () => {
          ui.mode = 'home';
          ui.recipientQuery = '';
          render();
        },
      }]);
      return;
    }

    if (ui.mode === 'home') {
      const list = schedulesFor(dashboard.id);
      const current = scheduleForView();
      const viewTitle = current
        ? `Bursting schedule: ${current.name || 'Bursting schedule'}`
        : 'Analytics Bursting';
      setChrome({ title: viewTitle, showBack: false, description: '' });
      stepperEl.hidden = true;
      bodyEl.innerHTML = renderHome();
      bindBody(bodyEl);
      if (!list.length && !current) {
        setFooter([
          { label: 'Cancel', onClick: requestClose },
          { label: 'Create', primary: true, onClick: () => startWizard(null) },
        ]);
      } else {
        setFooter([
          { label: 'Close', onClick: requestClose },
          { label: 'Edit', primary: true, onClick: () => {
            const item = scheduleForView();
            if (item) startWizard(item);
          } },
        ]);
      }
      return;
    }

    if (ui.mode === 'manage') {
      setChrome({ title: 'Bursting schedules', showBack: true });
      bodyEl.innerHTML = renderManage();
      bindBody(bodyEl);
      setFooter([{ label: 'Close', onClick: requestClose }]);
      return;
    }

    setChrome({
      title: ui.editing ? 'Edit bursting schedule' : 'Create bursting schedule',
      description: 'Send each recipient a dashboard or report tailored to them.',
      showBack: false,
    });
    const stepHtml = ui.step === 1 ? renderStep1()
      : ui.step === 2 ? renderStep2()
      : ui.step === 3 ? renderStep3()
      : renderStep4();
    setStepper(renderSteps());
    initWizard(stepperEl, { onSelect: goToStep });
    bodyEl.innerHTML = `<div class="ab-stack">${stepHtml}</div>`;
    bindBody(bodyEl);

    const actions = [{ label: 'Cancel', onClick: requestClose }];
    if (ui.step > 1) actions.push({ label: 'Previous', onClick: prevStep });
    if (ui.step < 4) actions.push({ label: 'Next', primary: true, onClick: nextStep });
    else actions.push({ label: ui.editing ? 'Save' : 'Create bursting schedule', primary: true, onClick: save });
    setFooter(actions);
  }

  backBtn.addEventListener('click', () => {
    if (ui.mode === 'recipients') {
      ui.mode = 'home';
      ui.recipientQuery = '';
      render();
      return;
    }
    if (ui.mode === 'manage') goHome();
  });

  window.addEventListener('hashchange', () => {
    ui.confirmDiscard = false;
    if (pane.isOpen) pane.close();
  });

  const originalClose = pane.close.bind(pane);
  pane.paneEl.querySelector('[data-pane-close]')?.addEventListener('click', (e) => {
    if (isDirty() && !ui.confirmDiscard) {
      e.stopImmediatePropagation();
      requestClose();
    }
  }, true);

  return {
    open(dashboard, restoreEl, { create = false, viewId = '', edit = false } = {}) {
      ui.dashboard = dashboard;
      ui.restoreEl = restoreEl || null;
      ui.recipientQuery = '';
      ui.confirmDiscard = false;
      ensureSeed(dashboard);
      const list = schedulesFor(dashboard.id);
      const picked = viewId ? allSchedules().find((item) => item.id === viewId) : null;
      if (picked?.dashboardId) {
        ui.dashboard = {
          id: picked.dashboardId,
          title: picked.dashboardTitle || dashboard.title,
        };
      }
      if (viewId && edit && picked) {
        ui.selectedId = picked.id;
        startWizard(picked);
        pane.open();
        render();
        return;
      }
      if (viewId) {
        ui.selectedId = list.some((item) => item.id === viewId) ? viewId : (picked?.id || list[0]?.id || '');
        ui.mode = 'home';
        ui.editing = false;
        ui.step = 1;
        ui.reached = 1;
        pane.open();
        render();
        return;
      }
      ui.selectedId = list[0]?.id || '';
      startWizard(create || !list[0] ? null : list[0]);
      pane.open();
      render();
    },
    close: originalClose,
  };
}
