/* ============================================================
   choose-organization.js — Choose Organization dropdown
   Live-aligned panel: header · scrollable org list · sticky
   “Manage Organizations” footer (no “All Organizations”).
   Shares the same org catalog as Manage Organizations so
   topbar · choose-org · manage-orgs stay one selection flow.
   Staging: ai-design-components
   ============================================================ */

import { icon } from '../../js/icons.js';
import { searchField } from '../../js/components/input.js';
import { createActionMenu } from '../../js/components/popup-menu.js';
import { ORGANIZATIONS } from '../../pages/manage-organizations.js';
import { manageOrganizationsUrl } from '../../js/router.js';

/* Row hover / selected trail: role-based Edit·Delete / Unsubscribe + Info ·|· Star. */
const SHOW_ROW_ACTIONS = false;

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

/** Same catalog as Manage Organizations (live shared selection). */
export const ORGS = ORGANIZATIONS;

export function getOrgById(id) {
  return ORGS.find((o) => o.id === id) || null;
}

function isAccountAdmin(org) {
  return org.role === 'Account Admin';
}

/** Action span (not <button>) — rows are clickable divs; nested buttons are invalid. */
function orgAction(action, tip, iconName, opts = {}) {
  const hoverOnly = opts.hoverOnly ? ' choose-org__action--hover-only' : '';
  const cls = opts.cls ? ` ${opts.cls}` : '';
  return `<span class="choose-org__action${hoverOnly}${cls}"
           data-choose-org-action="${esc(action)}"
           data-tooltip="${esc(tip)}"
           aria-label="${esc(tip)}">
           ${icon(iconName, { size: 14, cls: opts.iconCls || '' })}
         </span>`;
}

function rowActionsHtml(org, selected, defaultId) {
  const admin = isAccountAdmin(org);
  const isDefault = org.id === defaultId;
  const iconsCls = selected
    ? 'choose-org__icons choose-org__icons--selected'
    : 'choose-org__icons';
  /* Live: #ZR-defaultFolder (filled star in circle). Omit on default org. */
  const starAndDivider = isDefault
    ? ''
    : `<span class="choose-org__icons-divider${selected && !admin ? ' choose-org__icons-divider--hover-only' : ''}" aria-hidden="true"></span>
         ${orgAction('star', 'Make as default', 'ZR-defaultFolder', {
           hoverOnly: selected && !admin,
           iconCls: 'choose-org__icon choose-org__icon--default',
         })}`;

  if (admin) {
    /* Account Admin — Edit · Delete · Info ·|· Star (star omitted if default).
       Idle (selected): Info [+ star]; hover: + Edit + Delete. */
    return `<span class="${iconsCls}">
         ${orgAction('edit', 'Edit Organization', 'ZR-edit', { hoverOnly: selected })}
         ${orgAction('delete', 'Delete Organization', 'ZR-trash', { hoverOnly: selected })}
         ${orgAction('info', 'Organization Summary', 'ZR-info')}
         ${starAndDivider}
       </span>`;
  }

  /* Other roles — Unsubscribe · Info ·|· Star (star omitted if default). */
  return `<span class="${iconsCls}">
         ${orgAction('unsubscribe', 'Unsubscribe Organization', 'ZR-unsubscribe', { hoverOnly: selected })}
         ${orgAction('info', 'Organization Summary', 'ZR-info')}
         ${starAndDivider}
       </span>`;
}

function rowHtml(org, selected, defaultId) {
  const role = isAccountAdmin(org)
    ? `<span class="choose-org__role">${esc(org.role)}</span>`
    : '';

  return `
    <li class="choose-org__item">
      <div class="choose-org__row${selected ? ' choose-org__row--selected' : ''}"
           data-choose-org-id="${esc(org.id)}" role="option" aria-selected="${selected}" tabindex="0">
        <span class="choose-org__row-body">
          <span class="choose-org__row-top">
            <span class="choose-org__name za-truncate">${esc(org.name)}</span>
            ${role}
          </span>
          <span class="choose-org__owned za-truncate">Owned by: ${esc(org.ownedBy)}</span>
        </span>
        ${SHOW_ROW_ACTIONS ? rowActionsHtml(org, selected, defaultId) : ''}
      </div>
    </li>`;
}

function listHtml(orgs, selectedId, defaultId) {
  const parts = [];
  orgs.forEach((org, i) => {
    if (i > 0) {
      parts.push('<li class="choose-org__divider" aria-hidden="true"></li>');
    }
    parts.push(rowHtml(org, org.id === selectedId, defaultId));
  });
  return parts.join('');
}

/**
 * Mount Choose Organization menu under a trigger button.
 * Returns { toggle, close, el }.
 *
 * opts.onManageOrganizations — if set, Manage Organizations calls it
 * instead of navigating to #/manage-organizations (new-tab).
 * opts.homeHash — hash after selecting an org (default #/home).
 */
export function createChooseOrganizationMenu(opts = {}) {
  let selectedId = opts.selectedId || 'sudhir';
  let defaultId = opts.defaultId || selectedId;
  const onSelect = opts.onSelect || (() => {});
  const onManageOrganizations = opts.onManageOrganizations || null;
  const homeHash = opts.homeHash || '#/home';

  const el = document.createElement('div');
  el.className = SHOW_ROW_ACTIONS
    ? 'choose-org'
    : 'choose-org choose-org--hide-row-actions';
  el.setAttribute('role', 'listbox');
  el.setAttribute('aria-label', 'Choose Organization');
  el.hidden = true;

  el.innerHTML = `
    <div class="choose-org__header" data-choose-org-header>
      <span class="choose-org__title" data-choose-org-title>Choose Organization</span>
      <div class="choose-org__search-wrap" data-choose-org-search-wrap hidden>
        ${searchField({
          placeholder: 'Search Organizations',
          label: 'Search Organizations',
          cls: 'choose-org__search-field',
        })}
      </div>
      <div class="choose-org__header-actions">
        <button type="button" class="choose-org__icon-btn" data-choose-org-search-btn
                data-tooltip="Search" aria-label="Search" aria-pressed="false">
          ${icon('ZR-search', { size: 14 })}
        </button>
        <button type="button" class="choose-org__icon-btn" data-choose-org-sort
                data-tooltip="Sort" aria-label="Sort" aria-haspopup="menu" aria-expanded="false">
          ${icon('ZR-sort', { size: 14 })}
        </button>
      </div>
    </div>
    <ul class="choose-org__list" data-choose-org-body></ul>
    <div class="choose-org__footer">
      <a href="#/manage-organizations" class="choose-org__manage za-link"
         data-choose-org-manage rel="noopener noreferrer">
        Manage Organizations
      </a>
    </div>`;

  document.body.appendChild(el);

  const manageLink = el.querySelector('[data-choose-org-manage]');
  if (manageLink) {
    manageLink.href = manageOrganizationsUrl();
  }

  const headerEl = el.querySelector('[data-choose-org-header]');
  const bodyEl = el.querySelector('[data-choose-org-body]');
  const searchWrap = el.querySelector('[data-choose-org-search-wrap]');
  const searchBtn = el.querySelector('[data-choose-org-search-btn]');
  const sortBtn = el.querySelector('[data-choose-org-sort]');
  const searchInput = el.querySelector('.choose-org__search-field .ZATextInput');

  let open = false;
  let anchor = null;
  let query = '';
  let sortDir = 0; /* 0 = natural, 1 = Ascending, -1 = Descending */
  let searching = false;

  function isManageDialogRoute() {
    /* #/home opens Organizations picker dialog; #/home-v2 → standalone page */
    const path = (location.hash || '').replace(/^#/, '').split('?')[0];
    return document.body.dataset.homeManageDialog === '1' || path === '/home';
  }

  function syncManageLinkMode() {
    if (!manageLink) return;
    if (isManageDialogRoute() || onManageOrganizations) {
      manageLink.removeAttribute('target');
      manageLink.setAttribute('role', 'button');
      manageLink.href = '#';
    } else {
      manageLink.removeAttribute('role');
      manageLink.target = '_blank';
      manageLink.href = manageOrganizationsUrl();
    }
  }

  const sortMenu = createActionMenu(
    [
      {
        label: 'Ascending',
        onClick: () => {
          sortDir = 1;
          sortBtn?.setAttribute('aria-pressed', 'true');
          renderList();
        },
      },
      {
        label: 'Descending',
        onClick: () => {
          sortDir = -1;
          sortBtn?.setAttribute('aria-pressed', 'true');
          renderList();
        },
      },
    ],
    { inset: true, compact: true, align: 'end' },
  );
  sortMenu.el.classList.add('choose-org__sort-menu');
  sortMenu.el.style.zIndex = '1200';

  function filteredOrgs() {
    const q = query.trim().toLowerCase();
    let list = ORGS.slice();
    if (q) {
      list = list.filter(
        (o) =>
          o.name.toLowerCase().includes(q) ||
          String(o.ownedBy).toLowerCase().includes(q),
      );
    }
    if (sortDir !== 0) {
      list.sort((a, b) => {
        const cmp = a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
        return sortDir * cmp;
      });
    }
    return list;
  }

  function renderList() {
    bodyEl.innerHTML = listHtml(filteredOrgs(), selectedId, defaultId);
  }

  function setSearching(on) {
    searching = on;
    searchBtn?.setAttribute('aria-pressed', String(on));
    searchBtn?.toggleAttribute('hidden', on);
    if (searchWrap) searchWrap.hidden = !on;
    headerEl?.classList.toggle('is-searching', on);
    el.classList.toggle('is-searching', on);
    if (!on) {
      query = '';
      if (searchInput) searchInput.value = '';
      renderList();
    } else {
      searchInput?.focus();
    }
  }

  function position() {
    if (!anchor) return;
    const r = anchor.getBoundingClientRect();
    el.style.top = `${Math.round(r.bottom + 4)}px`;
    el.style.left = `${Math.round(r.left)}px`;
  }

  function close() {
    open = false;
    el.hidden = true;
    el.classList.remove('is-open');
    anchor?.setAttribute('aria-expanded', 'false');
    sortMenu.close();
    sortBtn?.setAttribute('aria-expanded', 'false');
    setSearching(false);
  }

  /** Keep highlight in sync with topbar / Manage Orgs selection. */
  function setSelectedId(id) {
    if (!id || !ORGS.some((o) => o.id === id)) return;
    selectedId = id;
    if (anchor) anchor.dataset.orgId = id;
    renderList();
  }

  function getSelectedId() {
    return selectedId;
  }

  function syncSelectedFromAnchor(btn) {
    const fromBtn = btn?.dataset?.orgId;
    if (fromBtn && ORGS.some((o) => o.id === fromBtn)) {
      selectedId = fromBtn;
    }
  }

  function toggle(btn) {
    anchor = btn;
    if (open) {
      close();
      return;
    }
    open = true;
    el.hidden = false;
    el.classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');
    syncManageLinkMode();
    syncSelectedFromAnchor(btn);
    renderList();
    position();
  }

  syncManageLinkMode();
  renderList();

  searchBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    setSearching(!searching);
  });

  sortBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const willOpen = !sortMenu.el.classList.contains('is-open');
    sortMenu.toggle(sortBtn);
    sortBtn.setAttribute('aria-expanded', String(willOpen));
  });

  searchInput?.addEventListener('input', () => {
    query = searchInput.value || '';
    renderList();
  });

  searchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      setSearching(false);
    }
  });

  manageLink?.addEventListener('click', (e) => {
    close();
    const dialogRoute = isManageDialogRoute();
    if (dialogRoute) {
      e.preventDefault();
      e.stopPropagation();
      window.dispatchEvent(
        new CustomEvent('za:open-manage-orgs', { detail: { anchor: manageLink } }),
      );
      return;
    }
    if (onManageOrganizations) {
      e.preventDefault();
      e.stopPropagation();
      onManageOrganizations({ anchor: manageLink });
      return;
    }
    e.preventDefault();
    window.open(manageOrganizationsUrl(), '_blank', 'noopener,noreferrer');
  });

  function selectRow(row) {
    if (!row) return;
    selectedId = row.dataset.chooseOrgId;
    onSelect(selectedId);
    close();
    const hash =
      typeof homeHash === 'function' ? homeHash() : homeHash;
    location.hash = hash || '#/home';
  }

  /* Info selects the org (live). Other actions are lightweight / stubs. */
  const SWALLOW_ACTIONS = new Set(['edit', 'delete', 'unsubscribe', 'star']);

  bodyEl?.addEventListener('click', (e) => {
    const actionEl = e.target.closest('[data-choose-org-action]');
    if (actionEl) {
      const action = actionEl.dataset.chooseOrgAction;
      if (action === 'info') {
        selectRow(actionEl.closest('[data-choose-org-id]'));
        return;
      }
      if (SWALLOW_ACTIONS.has(action)) {
        e.preventDefault();
        e.stopPropagation();
        if (action === 'star') {
          const row = actionEl.closest('[data-choose-org-id]');
          const id = row?.dataset.chooseOrgId;
          /* Make-as-default only — star is omitted on the default row. */
          if (id && id !== defaultId) {
            defaultId = id;
            renderList();
          }
        }
        return;
      }
    }
    selectRow(e.target.closest('[data-choose-org-id]'));
  });

  bodyEl?.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const row = e.target.closest('[data-choose-org-id]');
    if (!row) return;
    e.preventDefault();
    selectRow(row);
  });

  document.addEventListener('click', (e) => {
    if (!open) return;
    if (
      el.contains(e.target) ||
      anchor?.contains(e.target) ||
      sortMenu.el.contains(e.target)
    ) {
      return;
    }
    close();
  });

  window.addEventListener('resize', () => { if (open) position(); });

  return { el, toggle, close, setSelectedId, getSelectedId };
}
