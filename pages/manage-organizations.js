/* ============================================================
   manage-organizations.js — Manage Organizations (standalone)
   Canonical URL: http://10.69.151.246:5173/#/manage-organizations
   Header chrome matches Figma Datasource listing (3053:22469):
   title + subtitle, then Create left · Search + Sort right.
   List + Card views · star = default · no Back · no Analytics topbar.
   ============================================================ */

import { icon } from '../js/icons.js';
import { searchField } from '../js/components/input.js';
import { createActionMenu } from '../js/components/popup-menu.js';
import { tableTh } from '../js/components/table.js';
import {
  initOrgDetailsDialog,
  orgDetailsDialogMarkup,
} from '../ai-design-components/js/org-details-dialog.js';
import {
  alertDialogMarkup,
  initAlertDialog,
} from '../ai-design-components/js/alert-dialog.js';
import { defaultRibbonBadge } from '../js/components/ribbon.js';
import { note } from '../js/components/note.js';

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const ORGANIZATIONS = [
  {
    id: 'sudhir',
    name: 'Sudhir Meenan',
    description: 'Personal analytics organization for reporting and dashboards.',
    ownedBy: 'sudhirmeenan.r@zohocorp.com',
    role: 'Account Admin',
    workspaces: 12,
    users: 86,
    subscription: 'Enterprise Plan',
    isDefault: false,
    tone: 'blue',
  },
  {
    id: 'gokul',
    name: 'Gokul Raj',
    description: 'Shared analytics workspace for product and growth teams.',
    ownedBy: 'gokul.raj@zohocorp.com',
    role: 'Workspace Admin',
    workspaces: 6,
    users: 24,
    subscription: 'Premium Plan',
    isDefault: false,
    tone: 'teal',
  },
  {
    id: 'priya',
    name: 'Priya Nair',
    description: 'Marketing and CRM analytics across regional workspaces.',
    ownedBy: 'priya.nair@zohocorp.com',
    role: 'Workspace Admin',
    workspaces: 8,
    users: 42,
    subscription: 'Premium Plan',
    isDefault: false,
    tone: 'green',
  },
  {
    id: 'arjun',
    name: 'Arjun Kumar',
    description: 'Sales pipeline and quota tracking for field teams.',
    ownedBy: 'arjun.kumar@zohocorp.com',
    role: 'User',
    workspaces: 4,
    users: 18,
    subscription: 'Standard Plan',
    isDefault: false,
    tone: 'orange',
  },
  {
    id: 'sneha',
    name: 'Sneha Rao',
    description: 'Support operations analytics and SLA dashboards.',
    ownedBy: 'sneha.rao@zohocorp.com',
    role: 'User',
    workspaces: 3,
    users: 11,
    subscription: 'Standard Plan',
    isDefault: false,
    tone: 'purple',
  },
  {
    id: 'daniel',
    name: 'Daniel Thomas',
    description: 'Enterprise finance and subscription analytics hub.',
    ownedBy: 'daniel.thomas@zohocorp.com',
    role: 'Workspace Admin',
    workspaces: 15,
    users: 64,
    subscription: 'Enterprise Plan',
    isDefault: false,
    tone: 'blue',
  },
  {
    id: 'sophia',
    name: 'Sophia Martin',
    description: 'People analytics for hiring and retention metrics.',
    ownedBy: 'sophia.martin@zohocorp.com',
    role: 'User',
    workspaces: 2,
    users: 7,
    subscription: 'Basic Plan',
    isDefault: false,
    tone: 'teal',
  },
  {
    id: 'ravi',
    name: 'Ravi Shankar',
    description: 'Inventory and logistics KPIs across warehouses.',
    ownedBy: 'ravi.shankar@zohocorp.com',
    role: 'Workspace Admin',
    workspaces: 9,
    users: 31,
    subscription: 'Premium Plan',
    isDefault: false,
    tone: 'green',
  },
  {
    id: 'meera',
    name: 'Meera Iyer',
    description: 'Campaign performance and attribution reporting.',
    ownedBy: 'meera.iyer@zohocorp.com',
    role: 'User',
    workspaces: 5,
    users: 19,
    subscription: 'Standard Plan',
    isDefault: false,
    tone: 'orange',
  },
  {
    id: 'kevin',
    name: 'Kevin Brooks',
    description: 'Customer success health scores and churn insights.',
    ownedBy: 'kevin.brooks@zohocorp.com',
    role: 'Workspace Admin',
    workspaces: 11,
    users: 47,
    subscription: 'Enterprise Plan',
    isDefault: false,
    tone: 'blue',
  },
  {
    id: 'ananya',
    name: 'Ananya Desai',
    description: 'Product usage analytics and feature adoption.',
    ownedBy: 'ananya.desai@zohocorp.com',
    role: 'User',
    workspaces: 7,
    users: 22,
    subscription: 'Premium Plan',
    isDefault: false,
    tone: 'purple',
  },
  {
    id: 'omar',
    name: 'Omar Hassan',
    description: 'Regional sales and partner channel dashboards.',
    ownedBy: 'omar.hassan@zohocorp.com',
    role: 'Workspace Admin',
    workspaces: 10,
    users: 38,
    subscription: 'Premium Plan',
    isDefault: false,
    tone: 'teal',
  },
  {
    id: 'lisa',
    name: 'Lisa Chen',
    description: 'Executive scorecards and board reporting pack.',
    ownedBy: 'lisa.chen@zohocorp.com',
    role: 'Workspace Admin',
    workspaces: 14,
    users: 72,
    subscription: 'Enterprise Plan',
    isDefault: false,
    tone: 'green',
  },
  {
    id: 'nathan',
    name: 'Nathan Cole',
    description: 'Web analytics sessions, sources, and conversions.',
    ownedBy: 'nathan.cole@zohocorp.com',
    role: 'User',
    workspaces: 3,
    users: 9,
    subscription: 'Basic Plan',
    isDefault: false,
    tone: 'orange',
  },
  {
    id: 'fatima',
    name: 'Fatima Zahra',
    description: 'Billing, invoices, and revenue recognition views.',
    ownedBy: 'fatima.zahra@zohocorp.com',
    role: 'Workspace Admin',
    workspaces: 8,
    users: 28,
    subscription: 'Standard Plan',
    isDefault: false,
    tone: 'purple',
  },
];

/** 0 = natural order, 1 = A→Z, -1 = Z→A */
let sortDir = 0;
/** @type {'list' | 'grid'} */
let viewMode = 'list';
let defaultOrgId = ORGANIZATIONS.find((o) => o.isDefault)?.id ?? null;
let activeOrgId = defaultOrgId ?? ORGANIZATIONS[0]?.id ?? null;
export const DEFAULT_ORG_NOTICE_TITLE = 'Default organization not set';
export const DEFAULT_ORG_NOTICE_TEXT =
  "You haven't selected a default organization yet. Set a default organization to access Zoho Analytics directly whenever you open the application, without being redirected to the organization listing page.";
export const DEFAULT_ORG_NOTICE_PLAIN = `${DEFAULT_ORG_NOTICE_TITLE} ${DEFAULT_ORG_NOTICE_TEXT}`;
/** @type {ReturnType<typeof createActionMenu> | null} */
let cardOverflowMenu = null;
/** @type {HTMLElement | null} */
let infoTipEl = null;
/** @type {AbortController | null} */
let pageAbort = null;
/** @type {ReturnType<typeof initOrgDetailsDialog> | null} */
let orgDialog = null;
/** @type {ReturnType<typeof initAlertDialog> | null} */
let deleteAlert = null;

export const DELETE_ORG_NOTE =
  'Note: This will permanently delete the organization and workspaces and the information contained. It cannot be recovered again.';

export function unsubscribeOrgAlertCopy(orgName) {
  return {
    title: 'Alert Message',
    description: `You will no longer be able to access the Reports, Dashboards and Tables shared from this organization (${orgName}).`,
    note: 'Are you sure you want to unsubscribe?',
    cancelLabel: 'No',
    confirmLabel: 'Yes',
  };
}

const TONE_CYCLE = ['blue', 'teal', 'green', 'orange', 'purple'];

function slugId(name) {
  const base = String(name || 'org')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  let id = base || 'org';
  let n = 1;
  while (ORGANIZATIONS.some((o) => o.id === id)) {
    id = `${base || 'org'}-${n++}`;
  }
  return id;
}

export function addOrganization({ name, description = '' } = {}) {
  const org = {
    id: slugId(name),
    name,
    description,
    ownedBy: 'sudhirmeenan.r@zohocorp.com',
    role: 'Account Admin',
    workspaces: 0,
    users: 1,
    subscription: 'Standard Plan',
    isDefault: false,
    tone: TONE_CYCLE[ORGANIZATIONS.length % TONE_CYCLE.length],
  };
  ORGANIZATIONS.push(org);
  return org;
}

function initial(name) {
  return (name || '?').trim().charAt(0).toUpperCase();
}

function padStat(n) {
  return String(n);
}

function listTh(label, { className = '', hidden = false, sortable = false, sortDir = 0 } = {}) {
  if (hidden) {
    return `
    <div class="za-table__th${className ? ` ${className}` : ''}" role="columnheader">
      <span class="za-visually-hidden">${esc(label)}</span>
    </div>`;
  }
  if (sortable) {
    return tableTh(label, {
      help: false,
      sortable: true,
      sortDir,
      sortAttrs: 'data-mo-sort',
      sortTooltip: 'Sort by Name',
      className,
    });
  }
  return tableTh(label, { help: false, className });
}

function actionBtn(action, tip, iconName, extraCls = '', { richTip = false } = {}) {
  /* richTip: skip data-tooltip so truncate-tooltip.js does not steal hover */
  const tipAttr = richTip ? '' : ` data-tooltip="${esc(tip)}"`;
  return `<button type="button" class="mo-list__action${extraCls ? ` ${extraCls}` : ''}"
            data-mo-action="${esc(action)}"${tipAttr}
            aria-label="${esc(tip)}">
            ${icon(iconName, { size: 16 })}
          </button>`;
}

function isAccountAdmin(org) {
  return org.role === 'Account Admin';
}

function rowActionsHtml(org, isDefault) {
  const admin = isAccountAdmin(org);
  /* Default org: no star / divider — change default only by starring another org. */
  const starTrail = isDefault
    ? ''
    : `<span class="mo-list__actions-divider" aria-hidden="true"></span>
            ${actionBtn('star', 'Make as default', 'ZR-defaultFolder')}`;

  if (admin) {
    /* Account Admin — Edit · Delete · Info ·|· Star */
    return `
            ${actionBtn('edit', 'Edit Organization', 'ZR-edit')}
            ${actionBtn('delete', 'Delete Organization', 'ZR-trash')}
            ${actionBtn('info', 'Organization Summary', 'ZR-info', '', { richTip: true })}
            ${starTrail}`;
  }

  /* Other roles — Unsubscribe · Info ·|· Star */
  return `
            ${actionBtn('unsubscribe', 'Unsubscribe Organization', 'ZR-unsubscribe')}
            ${actionBtn('info', 'Organization Summary', 'ZR-info', '', { richTip: true })}
            ${starTrail}`;
}

/** List-row trail used by standalone page + home-v2 Organizations picker. */
export function orgRowTrailHtml(org) {
  const isDefault = org.id === defaultOrgId;
  const defaultBadge = isDefault
    ? defaultRibbonBadge({ inline: true, ariaLabel: 'Default organization' })
    : '';

  return `
    <div class="mo-list__trail">
      <span class="mo-list__actions">
        ${rowActionsHtml(org, isDefault)}
      </span>
      <span class="mo-list__badge">${defaultBadge}</span>
    </div>`;
}

export function getDefaultOrgId() {
  return defaultOrgId;
}

export function setDefaultOrganization(id) {
  setDefaultOrg(id);
}

export function removeOrganization(id) {
  deleteOrganization(id);
}

export function showOrgInfoTip(anchor, org) {
  showInfoTip(anchor, org);
}

export function hideOrgInfoTip() {
  hideInfoTip();
}

export { ORGANIZATIONS };

function rowHtml(org) {
  const isDefault = org.id === defaultOrgId;

  return `
    <div class="za-table__row mo-list__row${isDefault ? ' mo-list__row--default' : ''}"
         role="row"
         data-mo-row
         data-org-id="${esc(org.id)}">
      <div class="za-table__td mo-list__col mo-list__col--name" role="cell">
        <div class="za-table__cell-copy">
          <p class="za-table__title za-truncate" data-tooltip="${esc(org.name)}">${esc(org.name)}</p>
        </div>
      </div>
      <div class="za-table__td mo-list__col mo-list__col--owned" role="cell">
        <p class="za-table__title za-table__title--regular za-truncate" data-tooltip="${esc(org.ownedBy)}">${esc(org.ownedBy)}</p>
      </div>
      <div class="za-table__td mo-list__col mo-list__col--role" role="cell">
        <p class="za-table__title za-table__title--regular">${esc(org.role)}</p>
      </div>
      <div class="za-table__td mo-list__col mo-list__col--actions za-table__td--actions" role="cell">
        <div class="mo-org-picker__row-end">
          <button type="button" class="za-link mo-org-picker__access" data-mo-action="access">
            Access Organization
          </button>
          ${orgRowTrailHtml(org)}
        </div>
      </div>
    </div>`;
}

function sortedFiltered(query) {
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

function cardStatRow(label, value) {
  return `
    <div class="mo-card__stat">
      <span class="mo-card__stat-label">${esc(label)}</span>
      <span class="mo-card__stat-value">${esc(value)}</span>
    </div>`;
}

function cardHtml(org) {
  const isDefault = org.id === defaultOrgId;
  const defaultBadge = isDefault ? defaultRibbonBadge({ ariaLabel: 'Default organization' }) : '';

  return `
    <article class="mo-card${isDefault ? ' mo-card--default' : ''}"
             role="button"
             tabindex="0"
             data-mo-row
             data-mo-card
             data-org-id="${esc(org.id)}"
             aria-label="Switch to ${esc(org.name)}">
      ${defaultBadge}
      <div class="mo-card__top">
        <div class="mo-card__identity">
          <span class="mo-card__avatar mo-card__avatar--${esc(org.tone)}" aria-hidden="true">${esc(initial(org.name))}</span>
          <div class="mo-card__meta">
            <p class="mo-card__name za-truncate" data-tooltip="${esc(org.name)}">${esc(org.name)}</p>
            <p class="mo-card__owned za-truncate" data-tooltip="${esc(org.ownedBy)}">Owned by: ${esc(org.ownedBy)}</p>
          </div>
        </div>
        <button type="button" class="mo-card__more" data-mo-card-more aria-label="More options" aria-haspopup="menu">
          ${icon('ZR-more', { size: 14 })}
        </button>
      </div>
      <div class="mo-card__divider" aria-hidden="true"></div>
      <div class="mo-card__stats">
        ${cardStatRow('Workspaces', padStat(org.workspaces))}
        ${cardStatRow('Users', padStat(org.users))}
        ${cardStatRow('My Role', org.role)}
        ${cardStatRow('Subscription', org.subscription)}
      </div>
    </article>`;
}

function listTableHtml(items) {
  return `
    <div class="za-table mo-list-table" role="table" aria-label="Organizations">
      <div class="za-table__head">
        <div class="za-table__row" role="row">
          ${listTh('Name', {
            className: 'mo-list__col mo-list__col--name',
            sortable: true,
            sortDir,
          })}
          ${listTh('Owned By', { className: 'mo-list__col mo-list__col--owned' })}
          ${listTh('My Role', { className: 'mo-list__col mo-list__col--role' })}
          ${listTh('Actions', { className: 'mo-list__col mo-list__col--actions', hidden: true })}
        </div>
      </div>
      <div class="za-table__body" role="rowgroup">
        ${items.map(rowHtml).join('')}
      </div>
    </div>`;
}

function gridHtml(items) {
  return `<div class="mo__grid" role="list">${items.map(cardHtml).join('')}</div>`;
}

function buildCardMenuItems(org, root, anchor) {
  const isDefault = org.id === defaultOrgId;
  const admin = isAccountAdmin(org);
  const items = [];

  if (admin) {
    items.push({
      label: 'Edit Organization',
      onClick: () => {
        cardOverflowMenu?.close();
        orgDialog?.open({ mode: 'edit', org, anchor });
      },
    });
    items.push({
      label: 'Delete Organization',
      onClick: () => {
        cardOverflowMenu?.close();
        deleteAlert?.open({
          title: 'Alert Message',
          description: `Are you sure you want to delete '${org.name}' Organization?`,
          note: DELETE_ORG_NOTE,
          cancelLabel: 'No',
          confirmLabel: 'Yes',
          anchor,
          onConfirm: () => {
            deleteOrganization(org.id);
            renderOrgs(root);
          },
        });
      },
    });
  } else {
    items.push({
      label: 'Unsubscribe Organization',
      onClick: () => {
        cardOverflowMenu?.close();
        deleteAlert?.open({
          ...unsubscribeOrgAlertCopy(org.name),
          anchor,
          onConfirm: () => {
            deleteOrganization(org.id);
            renderOrgs(root);
          },
        });
      },
    });
  }

  items.push({
    label: 'Organization Summary',
    onClick: () => {
      cardOverflowMenu?.close();
      showInfoTip(anchor, org);
    },
  });

  if (!isDefault) {
    items.push('divider');
    items.push({
      label: 'Make as default',
      onClick: () => {
        cardOverflowMenu?.close();
        setDefaultOrg(org.id);
        renderOrgs(root);
      },
    });
  }

  return items;
}

function openCardOverflowMenu(anchor, org, root) {
  cardOverflowMenu?.close();
  cardOverflowMenu?.el?.remove();
  cardOverflowMenu = createActionMenu(buildCardMenuItems(org, root, anchor), {
    inset: true,
    compact: true,
    align: 'end',
  });
  cardOverflowMenu.el.dataset.moCardMenu = 'true';
  cardOverflowMenu.el.style.zIndex = '1200';
  cardOverflowMenu.toggle(anchor);
}

function renderOrgs(root) {
  const list = root.querySelector('[data-mo-list]');
  const searchInput =
    root.querySelector('#moSearchDialog') || root.querySelector('#moSearch');
  const query = searchInput?.value || '';
  const items = sortedFiltered(query);
  /* Standalone (#/manage-organizations): always list — no card/grid */
  const mode = 'list';
  if (!items.length) {
    list.classList.remove('mo__list--grid');
    list.innerHTML = `<p class="mo-empty">No organizations match your search.</p>`;
    return;
  }
  list.classList.remove('mo__list--grid');
  list.innerHTML = listTableHtml(items);
}

const TIP_GAP = 8;
const TIP_EDGE = 8;

function ensureInfoTip() {
  if (infoTipEl) return infoTipEl;
  infoTipEl = document.createElement('div');
  infoTipEl.className = 'za-tooltip za-tooltip--top za-tooltip--end is-floating';
  infoTipEl.setAttribute('role', 'tooltip');
  infoTipEl.hidden = true;
  document.body.appendChild(infoTipEl);
  return infoTipEl;
}

function hideInfoTip() {
  if (!infoTipEl) return;
  infoTipEl.classList.remove('is-visible');
  infoTipEl.hidden = true;
  infoTipEl.style.removeProperty('--za-tooltip-arrow-x');
}

function showInfoTip(anchor, org) {
  const tip = ensureInfoTip();
  tip.innerHTML = `
    <div class="za-tooltip__rows">
      <div class="za-tooltip__row"><span class="za-tooltip__label">Workspaces:</span><span class="za-tooltip__value">${esc(padStat(org.workspaces))}</span></div>
      <div class="za-tooltip__row"><span class="za-tooltip__label">Users:</span><span class="za-tooltip__value">${esc(padStat(org.users))}</span></div>
      <div class="za-tooltip__row"><span class="za-tooltip__label">Subscription:</span><span class="za-tooltip__value">${esc(org.subscription)}</span></div>
    </div>`;
  tip.hidden = false;
  tip.style.removeProperty('--za-tooltip-arrow-x');

  /* Aim at the info glyph, not the Access Organization link / full action cell. */
  const iconEl = anchor.querySelector?.('.za-icon') || anchor;
  const rect = iconEl.getBoundingClientRect();
  const tipW = tip.offsetWidth || 200;
  const tipH = tip.offsetHeight || 80;
  const spaceBelow = window.innerHeight - rect.bottom - TIP_EDGE;
  /* Tip below → caret on top (--top). Tip above → caret on bottom (--bottom). */
  const placeBelow = tipH + TIP_GAP <= spaceBelow;
  const arrow = placeBelow ? 'top' : 'bottom';

  const aimX = rect.left + rect.width / 2;
  let left = aimX - tipW / 2;
  left = Math.max(TIP_EDGE, Math.min(left, window.innerWidth - tipW - TIP_EDGE));

  let top = placeBelow ? rect.bottom + TIP_GAP : rect.top - tipH - TIP_GAP;
  top = Math.max(TIP_EDGE, Math.min(top, window.innerHeight - tipH - TIP_EDGE));

  const arrowX = Math.max(12, Math.min(aimX - left, tipW - 12));
  tip.className = `za-tooltip za-tooltip--${arrow} za-tooltip--center is-floating`;
  tip.style.left = `${Math.round(left)}px`;
  tip.style.top = `${Math.round(top)}px`;
  tip.style.setProperty('--za-tooltip-arrow-x', `${Math.round(arrowX)}px`);
  tip.classList.add('is-visible');
}

/** @type {((id: string) => void) | null} */
let onSwitchOrg = null;

function persistActiveOrg(id, name) {
  if (!id) return;
  try {
    sessionStorage.setItem('za-active-org', JSON.stringify({ id, name: name || '' }));
  } catch {
    /* ignore quota / private mode */
  }
}

function switchToOrg(id) {
  if (!id) return;
  activeOrgId = id;
  const org = ORGANIZATIONS.find((o) => o.id === id) || null;
  if (onSwitchOrg) {
    onSwitchOrg(id, org);
    return;
  }
  persistActiveOrg(id, org?.name);
  const btn = document.getElementById('topbarOrgBtn');
  if (btn && id) btn.dataset.orgId = id;
  const label = btn?.querySelector('span');
  if (label && org?.name) label.textContent = org.name;
  btn?._zaChooseOrgMenu?.setSelectedId?.(id);
  window.dispatchEvent(
    new CustomEvent('za:org-selected', { detail: { id, org, source: 'manage-orgs-page' } }),
  );
  location.hash = '#/home';
  location.reload();
}

function setDefaultOrg(id) {
  if (!id) return;
  /* Make-as-default only — no remove-as-default; star is omitted on the default row. */
  defaultOrgId = id;
  ORGANIZATIONS.forEach((o) => {
    o.isDefault = o.id === id;
  });
}

function syncDefaultOrgNotice(root, embedded) {
  const wrap = root.querySelector('[data-mo-default-notice]');
  if (!wrap) return;
  const show = !embedded && !defaultOrgId;
  wrap.hidden = !show;
}

function deleteOrganization(id) {
  if (!id) return;
  const idx = ORGANIZATIONS.findIndex((o) => o.id === id);
  if (idx < 0) return;
  ORGANIZATIONS.splice(idx, 1);
  if (defaultOrgId === id) {
    defaultOrgId = ORGANIZATIONS[0]?.id || null;
  }
  if (activeOrgId === id) {
    activeOrgId = defaultOrgId;
  }
}

/**
 * Manage Organizations panel markup (standalone page or dialog body).
 * Standalone (#/manage-organizations): list only — no card/grid view toggle.
 * @param {{ embedded?: boolean, rootId?: string }} [opts]
 */
export function panelMarkup({ embedded = false, rootId = 'manageOrgsPage' } = {}) {
  const cls = embedded ? 'mo mo--embedded' : 'mo';

  return `
    <div class="${cls}" id="${esc(rootId)}" data-mo-embedded="${embedded ? '1' : '0'}">
      <div class="mo__container">
        <header class="mo__intro"${embedded ? ' hidden' : ''}>
          <h1 class="mo__title">Organizations</h1>
          <p class="mo__desc">Switch between organizations you belong to, set a default, or create a new one.</p>
        </header>

        ${embedded ? '' : `
        <div class="mo__notice" data-mo-default-notice hidden>
          ${note({
            state: 'error',
            heading: false,
            text: DEFAULT_ORG_NOTICE_PLAIN,
          })}
        </div>`}

        <div class="mo__toolbar" role="toolbar" aria-label="Organization actions">
          <div class="mo__toolbar-left">
            <button type="button" class="za-btn za-btn--primary" data-mo-create>
              <span class="za-btn__label">Create New</span>
            </button>
          </div>
          <div class="mo__toolbar-right">
            ${searchField({
              name: 'mo-search',
              id: embedded ? 'moSearchDialog' : 'moSearch',
              placeholder: 'Search',
              label: 'Search organizations',
              cls: 'mo__search',
            })}
          </div>
        </div>

        <div class="mo__list" data-mo-list aria-label="Organizations"></div>
      </div>

      ${orgDetailsDialogMarkup()}
      ${alertDialogMarkup()}
    </div>`;
}

export function render() {
  return panelMarkup({ embedded: false });
}

/**
 * @param {HTMLElement} root
 * @param {{ onSwitchOrg?: (id: string) => void }} [opts]
 */
export function initPanel(root, opts = {}) {
  if (!root) return;

  /* Idempotent — HMR / re-enter must not stack menus or tips */
  destroy();
  pageAbort = new AbortController();
  const { signal } = pageAbort;
  onSwitchOrg = typeof opts.onSwitchOrg === 'function' ? opts.onSwitchOrg : null;

  const embedded = root.dataset.moEmbedded === '1';
  if (!embedded) document.body.classList.add('mo-route');

  /* List only — card/grid view toggle removed from this page */
  viewMode = 'list';
  renderOrgs(root);
  syncDefaultOrgNotice(root, embedded);

  deleteAlert = initAlertDialog(root, { signal });

  orgDialog = initOrgDetailsDialog(root, {
    signal,
    onSave: ({ mode, orgId, name, description }) => {
      if (mode === 'edit' && orgId) {
        const org = ORGANIZATIONS.find((o) => o.id === orgId);
        if (org) {
          org.name = name;
          org.description = description;
        }
      } else {
        addOrganization({ name, description });
      }
      renderOrgs(root);
    },
  });

  /* Live Variables: click Name toggles asc ↔ desc (no Asc/Desc menu). */
  const searchInput =
    root.querySelector('#moSearchDialog') || root.querySelector('#moSearch');
  searchInput?.addEventListener('input', () => renderOrgs(root), { signal });

  root.querySelectorAll('[data-mo-view]').forEach((btn) => {
    btn.addEventListener(
      'click',
      () => {
        viewMode = btn.dataset.moView === 'grid' ? 'grid' : 'list';
        root.querySelectorAll('[data-mo-view]').forEach((b) => {
          const on = b.dataset.moView === viewMode;
          b.classList.toggle('mo__view-btn--active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        cardOverflowMenu?.close();
        renderOrgs(root);
      },
      { signal },
    );
  });

  root.addEventListener(
    'click',
    (e) => {
      const sortBtn = e.target.closest('[data-mo-sort]');
      if (!sortBtn || !root.contains(sortBtn)) return;
      e.stopPropagation();
      sortDir = sortDir === 1 ? -1 : 1;
      renderOrgs(root);
    },
    { signal },
  );

  root.querySelector('[data-mo-create]')?.addEventListener(
    'click',
    (e) => {
      orgDialog?.open({ mode: 'create', anchor: e.currentTarget });
    },
    { signal },
  );

  root.addEventListener(
    'click',
    (e) => {
      const moreBtn = e.target.closest('[data-mo-card-more]');
      if (moreBtn) {
        e.preventDefault();
        e.stopPropagation();
        const card = moreBtn.closest('[data-mo-row]');
        const org = ORGANIZATIONS.find((o) => o.id === card?.dataset.orgId);
        if (org) openCardOverflowMenu(moreBtn, org, root);
        return;
      }

      const actionEl = e.target.closest('[data-mo-action]');
      if (actionEl) {
        e.preventDefault();
        e.stopPropagation();
        const row = actionEl.closest('[data-mo-row]');
        const id = row?.dataset.orgId;
        const action = actionEl.dataset.moAction;

        if (action === 'access' && id) {
          switchToOrg(id);
          return;
        }
        if (action === 'star' && id) {
          setDefaultOrg(id);
          renderOrgs(root);
          syncDefaultOrgNotice(root, embedded);
          return;
        }
        if (action === 'info') {
          /* Hover/focus shows ZA tooltip — click only blocks row switch. */
          return;
        }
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
              deleteOrganization(id);
              renderOrgs(root);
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
              deleteOrganization(id);
              renderOrgs(root);
            },
          });
          return;
        }
        return;
      }
    },
    { signal },
  );

  root.addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const accessBtn = e.target.closest('[data-mo-action="access"]');
      if (!accessBtn) return;
      const row = accessBtn.closest('[data-mo-row]');
      if (!row) return;
      e.preventDefault();
      switchToOrg(row.dataset.orgId);
    },
    { signal },
  );

  root.addEventListener(
    'mouseover',
    (e) => {
      const infoBtn = e.target.closest('[data-mo-action="info"]');
      if (!infoBtn) return;
      const row = infoBtn.closest('[data-mo-row]');
      const org = ORGANIZATIONS.find((o) => o.id === row?.dataset.orgId);
      if (org) showInfoTip(infoBtn, org);
    },
    { signal },
  );

  root.addEventListener(
    'mouseout',
    (e) => {
      const fromInfo = e.target.closest('[data-mo-action="info"]');
      if (!fromInfo) return;
      const toInfo = e.relatedTarget?.closest?.('[data-mo-action="info"]');
      if (toInfo === fromInfo) return;
      hideInfoTip();
    },
    { signal },
  );

  root.addEventListener(
    'focusin',
    (e) => {
      const infoBtn = e.target.closest('[data-mo-action="info"]');
      if (!infoBtn) return;
      const row = infoBtn.closest('[data-mo-row]');
      const org = ORGANIZATIONS.find((o) => o.id === row?.dataset.orgId);
      if (org) showInfoTip(infoBtn, org);
    },
    { signal },
  );

  root.addEventListener(
    'focusout',
    (e) => {
      if (!e.target.closest('[data-mo-action="info"]')) return;
      hideInfoTip();
    },
    { signal },
  );

  document.addEventListener(
    'click',
    (e) => {
      if (cardOverflowMenu?.el.classList.contains('is-open')) {
        if (
          !cardOverflowMenu.el.contains(e.target) &&
          !e.target.closest('[data-mo-card-more]')
        ) {
          cardOverflowMenu.close();
        }
      }
    },
    { signal },
  );
}

export function init() {
  const root = document.getElementById('manageOrgsPage');
  initPanel(root);
}

export function destroy() {
  deleteAlert?.close();
  deleteAlert = null;
  orgDialog?.close();
  orgDialog = null;
  pageAbort?.abort();
  pageAbort = null;
  onSwitchOrg = null;
  document.body.classList.remove('mo-route');
  cardOverflowMenu?.close();
  cardOverflowMenu?.el?.remove();
  cardOverflowMenu = null;
  document.querySelectorAll('[data-mo-card-menu]').forEach((el) => el.remove());
  document.querySelectorAll('.za-tooltip.is-floating').forEach((el) => {
    if (el.querySelector('.za-tooltip__rows')) el.remove();
  });
  hideInfoTip();
  infoTipEl = null;
}
