/* Manage Bursting Schedules — same listing as Manage Email Schedules. */

import { icon } from '../../icons.js';
import { initSearchFields, searchField } from '../../components/input.js';
import { link } from '../../components/link.js';
import { note } from '../../components/note.js';
import { createAlertDialog } from '../../components/alert.js';
import { createDropdownMenu } from '../../components/popup-menu.js';
import { showNotification } from '../../components/notification.js';
import { table, tableCellControl, tableCellText, tableTh } from '../../components/table.js';
import { toggle } from '../../components/toggle.js';
import { allSchedules, deleteSchedule, schedulesFor, setScheduleEnabled } from './store.js';

const OWNER_EMAIL = 'judemartin@zohocorp.com';

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');
}

function lastResult(item) {
  if (item.lastResult) return item.lastResult;
  if (item.lastRun && item.lastRun !== 'Not run yet') return 'Success';
  return 'Yet to start';
}

function rowsFor(dashboard, { scope, query, result }) {
  const source = scope === 'all' ? allSchedules() : schedulesFor(dashboard.id);
  const q = query.trim().toLowerCase();
  return source.filter((item) => {
    if (result !== 'all' && lastResult(item) !== result) return false;
    if (!q) return true;
    return String(item.name || '').toLowerCase().includes(q);
  });
}

export function openManageBursting(root, dashboard, { onView, onEdit, onClose } = {}) {
  const main = root.querySelector('.db-editor__main');
  const toolbar = main?.querySelector('.db-editor__toolbar');
  const canvas = main?.querySelector('.db-editor__canvas');
  if (!main || !toolbar || !canvas) return { close() {}, refresh() {} };

  toolbar.classList.add('is-replaced');
  canvas.classList.add('is-replaced');

  const page = document.createElement('section');
  page.className = 'ab-manage-page';
  page.setAttribute('aria-label', 'Manage bursting schedules');
  main.appendChild(page);

  const state = { scope: 'dashboard', query: '', result: 'all' };
  let filterMenu = null;

  function close() {
    if (!page.isConnected) return;
    filterMenu?.close();
    filterMenu?.el?.remove();
    filterMenu = null;
    page.remove();
    toolbar.classList.remove('is-replaced');
    canvas.classList.remove('is-replaced');
    onClose?.();
  }

  function render() {
    filterMenu?.close();
    filterMenu?.el?.remove();
    filterMenu = null;
    const rows = rowsFor(dashboard, state);
    const title = state.scope === 'all'
      ? 'Manage All Bursting Schedules'
      : `Manage Bursting Schedules - ${dashboard.title}`;
    const tableHtml = rows.length
      ? table({
        html: `
          <div class="za-table__head">
            <div class="za-table__row" role="row">
              ${tableTh('Schedule Name', { help: false })}
              ${tableTh('Last Schedule', { help: false })}
              ${tableTh('Next Schedule', { help: false })}
              ${tableTh('Status', { help: false })}
              ${tableTh('Schedules Consumed', {
                help: false,
                className: 'ab-manage-page__th-consumed',
              }).replace('</p>', `</p>
                <span class="ab-manage-page__info" aria-hidden="true">${icon('ZR-info', { size: 14 })}</span>`)}
              <div class="za-table__th ab-manage-page__th-actions" aria-hidden="true"></div>
            </div>
          </div>
          <div class="za-table__body">
            ${rows.map((item) => {
              const result = lastResult(item);
              const scheduleName = item.name || 'Bursting schedule';
              return `
                <div
                  class="za-table__row ab-manage-page__row"
                  role="row"
                  data-ab-view="${esc(item.id)}"
                  tabindex="0"
                  aria-label="View ${esc(scheduleName)}"
                >
                  <div class="za-table__td" role="cell">
                    <div class="za-table__cell-copy">
                      <p class="za-table__title"><span class="za-link ab-manage-page__name">${esc(scheduleName)}</span></p>
                      <p class="za-table__desc">${esc(item.ownerEmail || OWNER_EMAIL)}</p>
                    </div>
                  </div>
                  ${tableCellText({
                    title: result,
                    titleClass: result === 'Success' ? 'ab-manage-page__result--success' : '',
                  })}
                  ${tableCellText({ title: item.nextRun || '—' })}
                  ${tableCellControl(toggle({
                    checked: item.enabled !== false,
                    ariaLabel: `Status for ${item.name || 'schedule'}`,
                    cls: 'ab-manage-page__status',
                  }), {
                    className: 'ab-manage-page__status-cell',
                  })}
                  ${tableCellText({
                    title: String(item.consumed ?? item.recipientCount ?? 0),
                    className: 'ab-manage-page__consumed-cell',
                  })}
                  <div class="za-table__td ab-manage-page__actions-cell" role="cell">
                    <div class="za-table__row-trail ab-manage-page__row-actions">
                      <button type="button" class="ab-manage-page__row-action" data-ab-edit="${esc(item.id)}"
                        aria-label="Edit ${esc(scheduleName)}">
                        ${icon('ZR-edit', { size: 16 })}
                      </button>
                      <button type="button" class="ab-manage-page__row-action" data-ab-delete="${esc(item.id)}"
                        aria-label="Delete ${esc(scheduleName)}">
                        ${icon('ZR-trash', { size: 16 })}
                      </button>
                    </div>
                  </div>
                </div>`;
            }).join('')}
          </div>`,
      })
      : note({
        state: 'default',
        heading: false,
        text: state.query || state.result !== 'all'
          ? 'No schedules match this search.'
          : 'No bursting schedules for this dashboard.',
      });

    page.innerHTML = `
      <header class="ab-manage-page__header">
        <button type="button" class="ab-manage-page__back" data-ab-manage-back aria-label="Back">
          ${icon('ZR-navigation', { width: 25, height: 29 })}
        </button>
        <h1 class="ab-manage-page__title">${esc(title)}</h1>
        <button type="button" class="ab-manage-page__refresh" data-ab-manage-refresh aria-label="Refresh">
          ${icon('ZR-refresh', { size: 16 })}
        </button>
      </header>
      <div class="ab-manage-page__toolbar">
        <div class="za-list-view__tools ab-manage-page__tools">
          ${searchField({
            label: 'Search by Name',
            placeholder: 'Search by Name',
            value: state.query,
            name: 'abManageSearch',
            cls: 'za-list-view__search ab-manage-page__search',
          })}
          <button
            type="button"
            class="za-list-view__filter-btn ab-manage-page__filter${state.result !== 'all' ? ' has-filters' : ''}"
            aria-label="Filter"
            aria-haspopup="menu"
            aria-expanded="false"
          >${icon('ZA-filter', { size: 16 })}</button>
        </div>
      </div>
      <div class="ab-manage-page__table">${tableHtml}</div>
      ${state.scope === 'dashboard' ? `<div class="ab-manage-page__footer">${link({ label: 'Manage All Bursting Schedules', cls: 'ab-manage-page__all' })}</div>` : ''}
    `;

    page.querySelector('[data-ab-manage-back]')?.addEventListener('click', close);
    page.querySelector('[data-ab-manage-refresh]')?.addEventListener('click', render);
    const searchInput = page.querySelector('.ab-manage-page__search .ZATextInput');
    searchInput?.addEventListener('input', (event) => {
      state.query = event.target.value;
      render();
      const input = page.querySelector('.ab-manage-page__search .ZATextInput');
      input?.focus();
      const len = input?.value.length ?? 0;
      input?.setSelectionRange?.(len, len);
    });
    initSearchFields(page);
    page.querySelector('.ab-manage-page__all')?.addEventListener('click', () => {
      state.scope = 'all';
      state.query = '';
      state.result = 'all';
      render();
    });

    const filterBtn = page.querySelector('.ab-manage-page__filter');
    filterMenu = createDropdownMenu([
      { label: 'All', selected: state.result === 'all', onClick: () => { state.result = 'all'; render(); } },
      { label: 'Yet to start', selected: state.result === 'Yet to start', onClick: () => { state.result = 'Yet to start'; render(); } },
      { label: 'Success', selected: state.result === 'Success', onClick: () => { state.result = 'Success'; render(); } },
    ], { width: 180, inset: true, align: 'end' });
    filterBtn?.addEventListener('click', (event) => {
      event.stopPropagation();
      filterMenu.toggle(filterBtn);
      filterBtn.setAttribute('aria-expanded', String(filterMenu.el.classList.contains('is-open')));
    });

    const openScheduleView = (id, restoreEl) => {
      if (!id || !onView) return;
      onView(id, restoreEl);
    };

    page.querySelectorAll('.ab-manage-page__status').forEach((statusEl) => {
      statusEl.addEventListener('click', (event) => event.stopPropagation());
    });

    page.querySelectorAll('.ab-manage-page__status input').forEach((input) => {
      input.addEventListener('change', () => {
        input.setAttribute('aria-checked', String(input.checked));
        const id = input.closest('[data-ab-view]')?.dataset.abView;
        if (id) setScheduleEnabled(id, input.checked);
      });
    });

    const openScheduleEdit = (id, restoreEl) => {
      if (!id || !onEdit) return;
      onEdit(id, restoreEl);
    };

    page.querySelectorAll('[data-ab-edit]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        openScheduleEdit(btn.dataset.abEdit, btn);
      });
    });

    page.querySelectorAll('[data-ab-delete]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        const id = btn.dataset.abDelete;
        const item = rows.find((row) => row.id === id);
        const name = item?.name || 'bursting schedule';
        const dlg = createAlertDialog({
          title: 'Delete bursting schedule',
          description: `Are you sure you want to delete '${name}'?`,
          actions: [
            { label: 'Cancel', id: 'cancel' },
            {
              label: 'Delete',
              id: 'delete',
              danger: true,
              onClick: ({ close: closeDlg }) => {
                closeDlg();
                deleteSchedule(id);
                showNotification({
                  variant: 'default',
                  text: 'Bursting schedule deleted successfully.',
                });
                render();
              },
            },
          ],
          onOpenChange: (open) => {
            if (!open) window.setTimeout(() => dlg.el.remove(), 200);
          },
        });
        dlg.open();
      });
    });

    page.querySelectorAll('.ab-manage-page__row[data-ab-view]').forEach((row) => {
      row.addEventListener('click', (event) => {
        if (event.target.closest('.ab-manage-page__row-actions, .ab-manage-page__status')) return;
        openScheduleView(row.dataset.abView, row);
      });
      row.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        if (event.target.closest('.ab-manage-page__status, .ab-manage-page__row-actions')) return;
        event.preventDefault();
        openScheduleView(row.dataset.abView, row);
      });
    });
  }

  render();

  return {
    close,
    refresh() {
      if (!page.isConnected) return;
      render();
    },
  };
}
