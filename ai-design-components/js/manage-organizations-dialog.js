/* ============================================================
   manage-organizations-dialog.js — Organizations picker dialog
   Uses DS createDialog() · list-only · hover Access Organization
   Nested: org-details-dialog + alert-dialog
   Staging: ai-design-components
   ============================================================ */

import { searchField } from '../../js/components/input.js';
import { createDialog } from '../../js/components/dialog.js';
import { tableTh, tableSortIcon } from '../../js/components/table.js';
import {
  initOrgDetailsDialog,
  orgDetailsDialogMarkup,
} from './org-details-dialog.js';
import {
  alertDialogMarkup,
  initAlertDialog,
} from './alert-dialog.js';
import {
  ORGANIZATIONS,
  DELETE_ORG_NOTE,
  unsubscribeOrgAlertCopy,
  orgRowTrailHtml,
  setDefaultOrganization,
  removeOrganization,
  addOrganization,
  showOrgInfoTip,
  hideOrgInfoTip,
} from '../../pages/manage-organizations.js';

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

function rowHtml(org) {
  const nameId = `moOrgName-${esc(org.id)}`;

  return `
    <div class="za-table__row mo-org-picker__row"
         role="row"
         data-mo-org-row
         data-mo-row
         data-org-id="${esc(org.id)}">
      <div class="za-table__td mo-org-picker__col mo-org-picker__col--name" role="cell">
        <div class="za-table__cell-copy">
          <p class="za-table__title za-truncate" id="${nameId}"
             data-tooltip="${esc(org.name)}">${esc(org.name)}</p>
        </div>
      </div>
      <div class="za-table__td mo-org-picker__col mo-org-picker__col--owned" role="cell">
        <p class="za-table__title za-table__title--regular za-truncate"
           data-tooltip="${esc(org.ownedBy)}">${esc(org.ownedBy)}</p>
      </div>
      <div class="za-table__td mo-org-picker__col mo-org-picker__col--role" role="cell">
        <p class="za-table__title za-table__title--regular">${esc(org.role)}</p>
      </div>
      <div class="za-table__td mo-org-picker__col mo-org-picker__col--actions za-table__td--actions" role="cell">
        <div class="mo-org-picker__row-end">
          <button type="button" class="za-link mo-org-picker__access" data-mo-action="access">
            Access Organization
          </button>
          ${orgRowTrailHtml(org)}
        </div>
      </div>
    </div>`;
}

function filteredOrgs(query, sortDir) {
  const q = query.trim().toLowerCase();
  let items = ORGANIZATIONS.slice();
  if (q) {
    items = items.filter((o) => {
      const hay = `${o.name} ${o.ownedBy || ''} ${o.role || ''} ${o.subscription || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }
  if (sortDir !== 0) {
    items.sort((a, b) => {
      const cmp = a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
      return sortDir * cmp;
    });
  }
  return items;
}

function pickerBodyHtml() {
  return `
    <div class="mo-org-picker__toolbar" role="toolbar" aria-label="Organization actions">
      <div class="mo-org-picker__toolbar-left">
        <button type="button" class="za-btn za-btn--primary" data-mo-picker-create>
          <span class="za-btn__label">Create New</span>
        </button>
      </div>
      <div class="mo-org-picker__toolbar-right">
        ${searchField({
          name: 'mo-picker-search',
          id: 'moPickerSearch',
          placeholder: 'Search',
          label: 'Search organizations',
          cls: 'mo-org-picker__search',
        })}
      </div>
    </div>

    <div class="za-table mo-org-picker__table" role="table" aria-label="Organizations">
      <div class="za-table__head">
        <div class="za-table__row" role="row">
          ${tableTh('Name', {
            help: false,
            sortable: true,
            sortTooltip: 'Sort by Name',
            sortAttrs: 'data-mo-picker-sort',
            className: 'mo-org-picker__col mo-org-picker__col--name',
          })}
          ${tableTh('Owned By', { help: false, className: 'mo-org-picker__col mo-org-picker__col--owned' })}
          ${tableTh('My Role', { help: false, className: 'mo-org-picker__col mo-org-picker__col--role' })}
          ${tableTh('', { help: false, showText: false, className: 'mo-org-picker__col mo-org-picker__col--actions' })}
        </div>
      </div>
      <div class="za-table__body mo-org-picker__tbody" role="rowgroup" data-mo-org-list></div>
    </div>`;
}

/**
 * @param {{ onSwitchOrg?: (id: string, org?: object) => void }} [opts]
 * @returns {{ open: Function, close: Function, el: HTMLElement }}
 */
export function createManageOrganizationsDialog(opts = {}) {
  const host = document.createElement('div');
  host.className = 'mo-manage-dialog-host';
  document.body.appendChild(host);

  /** Current organization (for scroll-into-view). Access Organization applies immediately. */
  let currentId = ORGANIZATIONS.find((o) => o.isDefault)?.id || ORGANIZATIONS[0]?.id;
  /** 0 = natural, 1 = A→Z, -1 = Z→A */
  let sortDir = 0;

  const nestedOpen = () =>
    Boolean(
      host.querySelector('[data-mo-org-backdrop]:not([hidden])') ||
        host.querySelector('[data-za-alert-backdrop]:not([hidden])'),
    );

  let orgDialog;
  let deleteAlert;
  let listEl;
  let searchInput;
  let sortBtn;

  function cleanupNested() {
    hideOrgInfoTip();
    orgDialog?.close();
    deleteAlert?.close();
  }

  function closePicker() {
    cleanupNested();
    dlg.close({ force: true });
  }

  function accessOrganization(id) {
    if (!id) return;
    const org = ORGANIZATIONS.find((o) => o.id === id) || null;
    if (!org) return;
    opts.onSwitchOrg?.(org.id, org);
    closePicker();
    location.reload();
  }

  const dlg = createDialog({
    title: 'Organizations',
    description:
      'Switch between organizations you belong to, set a default, or create a new one.',
    titleId: 'moManageDialogTitle',
    descId: 'moManageDialogDesc',
    width: '1000px',
    height: '760px',
    cls: 'mo-manage-dialog mo-org-picker',
    bodyCls: 'mo-org-picker__body',
    body: pickerBodyHtml(),
    closeOnBackdrop: true,
    canClose: () => !nestedOpen(),
    onOpenChange: (isOpen) => {
      if (!isOpen) cleanupNested();
    },
    actions: [],
  });

  dlg.el.dataset.moManageBackdrop = '';
  dlg.el.classList.add('mo-manage-dialog-backdrop');
  host.appendChild(dlg.el);
  host.insertAdjacentHTML('beforeend', orgDetailsDialogMarkup());
  host.insertAdjacentHTML(
    'beforeend',
    alertDialogMarkup({ backdropClass: 'za-dialog-backdrop' }),
  );

  listEl = host.querySelector('[data-mo-org-list]');
  searchInput = host.querySelector('#moPickerSearch');
  sortBtn = host.querySelector('[data-mo-picker-sort]');

  orgDialog = initOrgDetailsDialog(host, {
    onSave: ({ mode, orgId, name, description }) => {
      if (mode === 'edit' && orgId) {
        const org = ORGANIZATIONS.find((o) => o.id === orgId);
        if (org) {
          org.name = name;
          org.description = description;
        }
      } else {
        const created = addOrganization({ name, description });
        currentId = created.id;
      }
      renderList();
    },
  });

  deleteAlert = initAlertDialog(host);

  function updateSortUi() {
    if (!sortBtn) return;
    const glyph = sortBtn.querySelector('.za-table__sort-icon');
    if (glyph) {
      glyph.outerHTML = tableSortIcon(sortDir);
    }
    sortBtn.setAttribute('aria-pressed', String(sortDir !== 0));
    sortBtn.closest('[role="columnheader"]')?.setAttribute(
      'aria-sort',
      sortDir > 0 ? 'ascending' : sortDir < 0 ? 'descending' : 'none',
    );
  }

  /** Live Variables: click toggles asc ↔ desc (no Asc/Desc menu). */
  function toggleSort() {
    sortDir = sortDir === 1 ? -1 : 1;
    updateSortUi();
    renderList();
  }

  function renderList() {
    if (!listEl) return;
    if (!ORGANIZATIONS.some((o) => o.id === currentId)) {
      currentId = ORGANIZATIONS[0]?.id || null;
    }
    const items = filteredOrgs(searchInput?.value || '', sortDir);
    if (!items.length) {
      listEl.innerHTML = `<p class="mo-org-picker__empty">No organizations match your search.</p>`;
      return;
    }
    listEl.innerHTML = items.map((org) => rowHtml(org)).join('');
  }

  function open({ anchor, selectedId, selectedLabel } = {}) {
    if (dlg.isOpen) return;

    const byId =
      selectedId && ORGANIZATIONS.some((o) => o.id === selectedId)
        ? selectedId
        : null;
    const label = String(selectedLabel || '').trim().toLowerCase();
    const byLabel = label
      ? ORGANIZATIONS.find((o) => {
          const name = String(o.name || '').trim().toLowerCase();
          const owned = String(o.ownedBy || '').trim().toLowerCase();
          return (
            name === label ||
            owned === label ||
            name.startsWith(label) ||
            label.startsWith(name.split(' ')[0] || '') ||
            owned.startsWith(label)
          );
        })?.id
      : null;

    currentId =
      byId ||
      byLabel ||
      ORGANIZATIONS.find((o) => o.isDefault)?.id ||
      ORGANIZATIONS[0]?.id;

    if (searchInput) {
      searchInput.value = '';
      searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
    sortDir = 0;
    updateSortUi();
    renderList();
    dlg.open(anchor);
    const currentRow = currentId
      ? listEl?.querySelector(`[data-org-id="${CSS.escape(currentId)}"]`)
      : null;
    currentRow?.scrollIntoView?.({ block: 'nearest' });
  }

  searchInput?.addEventListener('input', () => renderList());

  host.querySelector('[data-mo-picker-create]')?.addEventListener('click', (e) => {
    orgDialog?.open({ mode: 'create', anchor: e.currentTarget });
  });

  sortBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleSort();
  });

  listEl?.addEventListener('click', (e) => {
    const actionEl = e.target.closest('[data-mo-action]');
    if (actionEl) {
      e.preventDefault();
      e.stopPropagation();
      const row = actionEl.closest('[data-mo-org-row]');
      const id = row?.dataset.orgId;
      const action = actionEl.dataset.moAction;

      if (action === 'access' && id) {
        accessOrganization(id);
        return;
      }
      if (action === 'star' && id) {
        setDefaultOrganization(id);
        renderList();
        return;
      }
      if (action === 'info') return;
      if (action === 'edit' && id) {
        const org = ORGANIZATIONS.find((o) => o.id === id);
        if (org) orgDialog?.open({ mode: 'edit', org, anchor: actionEl });
        return;
      }
      if (action === 'delete' && id) {
        const org = ORGANIZATIONS.find((o) => o.id === id);
        if (!org) return;
        deleteAlert?.open({
          title: 'Alert Message',
          description: `Are you sure you want to delete '${org.name}' Organization?`,
          note: DELETE_ORG_NOTE,
          cancelLabel: 'No',
          confirmLabel: 'Yes',
          anchor: actionEl,
          onConfirm: () => {
            removeOrganization(id);
            renderList();
          },
        });
        return;
      }
      if (action === 'unsubscribe' && id) {
        const org = ORGANIZATIONS.find((o) => o.id === id);
        if (!org) return;
        deleteAlert?.open({
          ...unsubscribeOrgAlertCopy(org.name),
          anchor: actionEl,
          onConfirm: () => {
            removeOrganization(id);
            renderList();
          },
        });
        return;
      }
      return;
    }
  });

  listEl?.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const accessBtn = e.target.closest('[data-mo-action="access"]');
    if (!accessBtn) return;
    const row = accessBtn.closest('[data-mo-org-row]');
    if (!row) return;
    e.preventDefault();
    accessOrganization(row.dataset.orgId);
  });

  listEl?.addEventListener('mouseover', (e) => {
    const infoBtn = e.target.closest('[data-mo-action="info"]');
    if (!infoBtn) return;
    const row = infoBtn.closest('[data-mo-org-row]');
    const org = ORGANIZATIONS.find((o) => o.id === row?.dataset.orgId);
    if (org) showOrgInfoTip(infoBtn, org);
  });

  listEl?.addEventListener('mouseout', (e) => {
    const fromInfo = e.target.closest('[data-mo-action="info"]');
    if (!fromInfo) return;
    const toInfo = e.relatedTarget?.closest?.('[data-mo-action="info"]');
    if (toInfo === fromInfo) return;
    hideOrgInfoTip();
  });

  listEl?.addEventListener('focusin', (e) => {
    const infoBtn = e.target.closest('[data-mo-action="info"]');
    if (!infoBtn) return;
    const row = infoBtn.closest('[data-mo-org-row]');
    const org = ORGANIZATIONS.find((o) => o.id === row?.dataset.orgId);
    if (org) showOrgInfoTip(infoBtn, org);
  });

  listEl?.addEventListener('focusout', (e) => {
    if (!e.target.closest('[data-mo-action="info"]')) return;
    hideOrgInfoTip();
  });

  return { el: host, open, close: closePicker };
}
