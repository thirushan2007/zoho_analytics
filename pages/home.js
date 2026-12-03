/* ============================================================
   home.js — Home / Workspaces landing
   Visual reference: product Workspaces home screenshot
   DS: tabs, searchField, za-btn, za-card, za-link
   Choose Org → Manage Organizations opens in-page dialog
   (not a new tab). #/home-v2 navigates to #/manage-organizations.
   ============================================================ */


   
import { icon } from '../js/icons.js';

import { searchField, CHEVRON } from '../js/components/input.js';
import { tabs, initTabs } from '../js/components/tabs.js';
import { createActionMenu } from '../js/components/popup-menu.js';
import { defaultRibbonBadge } from '../js/components/ribbon.js';
import { card } from '../js/components/card.js';
import { tableTh } from '../js/components/table.js';
import { getOrgById } from '../ai-design-components/js/choose-organization.js';
import { createManageOrganizationsDialog } from '../ai-design-components/js/manage-organizations-dialog.js';
import { writeActiveOrg } from '../js/components/topbar.js';
import { enterWorkspace, openTopbarTab } from '../js/components/topbar-tabs.js';

/** @type {ReturnType<typeof createManageOrganizationsDialog> | null} */
let manageDialog = null;

function isHomeManageDialogRoute() {
  const path = (location.hash || '').replace(/^#/, '').split('?')[0];
  return path === '/home';
}

function setTopbarOrgLabel(name) {
  const label = document.querySelector('#topbarOrgBtn span');
  if (label && name) label.textContent = name;
}

function setTopbarOrgId(id) {
  const btn = document.getElementById('topbarOrgBtn');
  if (btn && id) btn.dataset.orgId = id;
}

function getTopbarOrgId() {
  return document.getElementById('topbarOrgBtn')?.dataset.orgId || null;
}

function getTopbarOrgLabel() {
  return (document.querySelector('#topbarOrgBtn span')?.textContent || '').trim();
}

function openManageDialog(anchor) {
  const btn = document.getElementById('topbarOrgBtn');
  manageDialog?.open({
    anchor: anchor || btn,
    selectedId: getTopbarOrgId() || undefined,
    selectedLabel: getTopbarOrgLabel(),
  });
}

function onOpenManageOrgs(e) {
  openManageDialog(e?.detail?.anchor);
}

/** Capture-phase: block new-tab navigation even if choose-org bind is stale. */
function onManageLinkCapture(e) {
  const link = e.target?.closest?.('[data-choose-org-manage]');
  if (!link) return;
  e.preventDefault();
  e.stopPropagation();
  document.querySelectorAll('.choose-org.is-open').forEach((el) => {
    el.hidden = true;
    el.classList.remove('is-open');
  });
  document.getElementById('topbarOrgBtn')?.setAttribute('aria-expanded', 'false');
  openManageDialog(link);
}

function initManageOrganizationsDialog() {
  if (!isHomeManageDialogRoute()) return;

  document.body.dataset.homeManageDialog = '1';

  const btn = document.getElementById('topbarOrgBtn');
  if (btn && !btn.dataset.orgId) {
    btn.dataset.orgId = 'sudhir';
  }

  manageDialog?.el?.remove();
  manageDialog = createManageOrganizationsDialog({
    onSwitchOrg: (id, org) => {
      setTopbarOrgId(id);
      if (org?.name) setTopbarOrgLabel(org.name);
      else {
        const chooseOrg = getOrgById(id);
        if (chooseOrg) setTopbarOrgLabel(chooseOrg.name);
      }
      writeActiveOrg(id, org?.name || getOrgById(id)?.name);
      const orgBtn = document.getElementById('topbarOrgBtn');
      orgBtn?._zaChooseOrgMenu?.setSelectedId?.(id);
      window.dispatchEvent(
        new CustomEvent('za:org-selected', { detail: { id, org, source: 'manage-orgs' } }),
      );
    },
  });

  window.addEventListener('za:open-manage-orgs', onOpenManageOrgs);
  document.addEventListener('click', onManageLinkCapture, true);
}

function destroyManageOrganizationsDialog() {
  window.removeEventListener('za:open-manage-orgs', onOpenManageOrgs);
  document.removeEventListener('click', onManageLinkCapture, true);
  document.body.removeAttribute('data-home-manage-dialog');
  manageDialog?.close();
  manageDialog?.el?.remove();
  manageDialog = null;
}

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

/* Mini dashboard preview SVGs — match product card thumbnails */
const THUMBS = {
  bars: `
    <svg class="home-thumb__svg" viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="220" height="120" fill="#fff"/>
      <rect x="12" y="14" width="58" height="8" rx="2" fill="#E8EEF5"/>
      <rect x="12" y="28" width="36" height="6" rx="2" fill="#D5DEE8"/>
      <rect x="12" y="48" width="14" height="56" rx="2" fill="#5B8DEF"/>
      <rect x="32" y="62" width="14" height="42" rx="2" fill="#7DB3F5"/>
      <rect x="52" y="40" width="14" height="64" rx="2" fill="#3D7CE8"/>
      <rect x="72" y="54" width="14" height="50" rx="2" fill="#A8C8F7"/>
      <polyline points="100,78 120,58 140,68 160,42 180,50 200,30" fill="none" stroke="#2BB673" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="200" cy="30" r="3" fill="#2BB673"/>
      <rect x="100" y="88" width="96" height="18" rx="2" fill="#F0F4F8"/>
    </svg>`,
  line: `
    <svg class="home-thumb__svg" viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="220" height="120" fill="#fff"/>
      <rect x="14" y="12" width="70" height="8" rx="2" fill="#E8EEF5"/>
      <polyline points="20,90 48,70 76,78 104,48 132,58 160,36 188,44 208,28" fill="none" stroke="#2C66DD" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="20,96 48,84 76,88 104,66 132,72 160,54 188,60 208,48" fill="none" stroke="#80A3EB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="20" y1="100" x2="208" y2="100" stroke="#E0E6ED" stroke-width="1"/>
    </svg>`,
  pie: `
    <svg class="home-thumb__svg" viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="220" height="120" fill="#fff"/>
      <circle cx="70" cy="62" r="38" fill="#EAF0FC"/>
      <path d="M70 62 L70 24 A38 38 0 0 1 104 82 Z" fill="#2C66DD"/>
      <path d="M70 62 L104 82 A38 38 0 0 1 42 90 Z" fill="#5B8DEF"/>
      <path d="M70 62 L42 90 A38 38 0 0 1 70 24 Z" fill="#A8C8F7"/>
      <rect x="128" y="30" width="70" height="8" rx="2" fill="#E8EEF5"/>
      <rect x="128" y="48" width="54" height="6" rx="2" fill="#D5DEE8"/>
      <rect x="128" y="64" width="62" height="6" rx="2" fill="#D5DEE8"/>
      <rect x="128" y="80" width="46" height="6" rx="2" fill="#D5DEE8"/>
    </svg>`,
  dark: `
    <svg class="home-thumb__svg" viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="220" height="120" fill="#1E2A3A"/>
      <rect x="12" y="12" width="50" height="6" rx="2" fill="#3A4A5C"/>
      <rect x="12" y="28" width="40" height="28" rx="3" fill="#2A3A4C"/>
      <rect x="58" y="28" width="40" height="28" rx="3" fill="#2A3A4C"/>
      <rect x="104" y="28" width="40" height="28" rx="3" fill="#2A3A4C"/>
      <rect x="150" y="28" width="56" height="28" rx="3" fill="#2A3A4C"/>
      <polyline points="16,100 40,86 64,90 88,70 112,76 136,58 160,64 184,48 204,54" fill="none" stroke="#5B9CFF" stroke-width="2" stroke-linecap="round"/>
      <rect x="12" y="66" width="194" height="8" rx="2" fill="#2A3A4C"/>
    </svg>`,
  kpi: `
    <svg class="home-thumb__svg" viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="220" height="120" fill="#fff"/>
      <rect x="10" y="12" width="60" height="42" rx="4" fill="#F5F7F9" stroke="#E0E6ED"/>
      <rect x="80" y="12" width="60" height="42" rx="4" fill="#F5F7F9" stroke="#E0E6ED"/>
      <rect x="150" y="12" width="60" height="42" rx="4" fill="#F5F7F9" stroke="#E0E6ED"/>
      <text x="20" y="30" font-size="8" fill="#8A9199" font-family="sans-serif">Sales</text>
      <text x="20" y="46" font-size="14" font-weight="700" fill="#0C0E11" font-family="sans-serif">$42k</text>
      <text x="90" y="30" font-size="8" fill="#8A9199" font-family="sans-serif">Orders</text>
      <text x="90" y="46" font-size="14" font-weight="700" fill="#0C0E11" font-family="sans-serif">1,284</text>
      <text x="160" y="30" font-size="8" fill="#8A9199" font-family="sans-serif">Users</text>
      <text x="160" y="46" font-size="14" font-weight="700" fill="#0C0E11" font-family="sans-serif">896</text>
      <rect x="10" y="64" width="14" height="40" rx="2" fill="#5B8DEF"/>
      <rect x="30" y="74" width="14" height="30" rx="2" fill="#7DB3F5"/>
      <rect x="50" y="58" width="14" height="46" rx="2" fill="#3D7CE8"/>
      <rect x="70" y="68" width="14" height="36" rx="2" fill="#A8C8F7"/>
      <rect x="90" y="52" width="14" height="52" rx="2" fill="#2C66DD"/>
      <rect x="110" y="70" width="14" height="34" rx="2" fill="#80A3EB"/>
      <rect x="130" y="60" width="14" height="44" rx="2" fill="#5B8DEF"/>
      <rect x="150" y="78" width="14" height="26" rx="2" fill="#C0D1F5"/>
      <rect x="170" y="66" width="14" height="38" rx="2" fill="#7DB3F5"/>
      <rect x="190" y="72" width="14" height="32" rx="2" fill="#A8C8F7"/>
    </svg>`,
  db: `
    <svg class="home-thumb__svg home-thumb__svg--db" viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="220" height="120" fill="#F5F7F9"/>
      <ellipse cx="110" cy="42" rx="36" ry="12" fill="#C5D0DC"/>
      <rect x="74" y="42" width="72" height="36" fill="#D5DEE8"/>
      <ellipse cx="110" cy="78" rx="36" ry="12" fill="#B8C4D0"/>
      <ellipse cx="110" cy="54" rx="36" ry="12" fill="none" stroke="#A8B4C0" stroke-width="2"/>
      <ellipse cx="110" cy="66" rx="36" ry="12" fill="none" stroke="#A8B4C0" stroke-width="2"/>
    </svg>`,
  mixed: `
    <svg class="home-thumb__svg" viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="220" height="120" fill="#fff"/>
      <rect x="10" y="10" width="96" height="54" rx="3" fill="#F5F7F9" stroke="#E0E6ED"/>
      <polyline points="18,50 34,40 50,44 66,28 86,34 98,22" fill="none" stroke="#E85D4C" stroke-width="2" stroke-linecap="round"/>
      <rect x="114" y="10" width="96" height="54" rx="3" fill="#F5F7F9" stroke="#E0E6ED"/>
      <circle cx="148" cy="37" r="18" fill="#EAF0FC"/>
      <path d="M148 37 L148 19 A18 18 0 0 1 164 45 Z" fill="#2C66DD"/>
      <path d="M148 37 L164 45 A18 18 0 0 1 136 51 Z" fill="#5B8DEF"/>
      <rect x="10" y="72" width="200" height="38" rx="3" fill="#F5F7F9" stroke="#E0E6ED"/>
      <rect x="20" y="84" width="40" height="6" rx="2" fill="#D5DEE8"/>
      <rect x="20" y="96" width="160" height="4" rx="2" fill="#E8EEF5"/>
    </svg>`,
};

/* List-view copy matches product screenshot (name / description / created) */
const WORKSPACES = [
  {
    id: 'crm',
    title: 'Zoho CRM Sample Workspace 29 Sept',
    description: 'Zoho CRM Sales Analytics reporting database providing insightful reports and dashboards for sales teams',
    created: 'Created on: 20 days ago',
    createdOn: '20 days ago',
    isDefault: true,
    thumb: 'bars',
  },
  {
    id: 'stripe',
    title: 'Stripe Advanced Analytics (Sample)-Copy',
    description: 'Stripe Analytics reporting database providing insightful reports and dashboards',
    created: 'Created on: 03 Jul 2026',
    createdOn: '03 Jul 2026',
    thumb: 'line',
  },
  {
    id: 'recurly',
    title: 'Recurly Sample Workspace New1-Copy',
    description: 'Recurly Analytics workspace providing insightful reports and dashboards',
    created: 'Created on: 02 Jul 2026',
    createdOn: '02 Jul 2026',
    thumb: 'kpi',
  },
  {
    id: 'finance',
    title: 'Zoho Finance Advanced Analytics-Copy_1',
    description: 'Zoho Finance Analytics reporting database providing insightful reports',
    created: 'Created on: 02 Jul 2026',
    createdOn: '02 Jul 2026',
    thumb: 'mixed',
  },
  {
    id: 'hubspot-crm',
    title: 'HubSpot CRM Advanced Analytics (Sample)-Copy',
    description: 'HubSpot CRM Advanced Analytics reporting database providing insights',
    created: 'Created on: 30 Jun 2026',
    createdOn: '30 Jun 2026',
    thumb: 'bars',
  },
  {
    id: 'salesforce',
    title: 'Salesforce Sample Workspace_3',
    description: 'Salesforce CRM Analytics reporting database providing insightful reports and',
    created: 'Created on: 27 Jun 2026',
    createdOn: '27 Jun 2026',
    thumb: 'line',
  },
  {
    id: 'hubspot-mkt',
    title: 'HubSpot Marketing Sample Workspace',
    description: '-',
    created: 'Created on: 20 Jun 2026',
    createdOn: '20 Jun 2026',
    thumb: 'pie',
  },
  {
    id: 'zendesk',
    title: 'Zendesk Sell Sample Workspace_3',
    description: 'Zendesk Sell Analytics reporting database providing insightful reports',
    created: 'Created on: 17 Oct 2025',
    createdOn: '17 Oct 2025',
    thumb: 'db',
  },
  {
    id: 'shopify',
    title: 'Shopify Advanced Analytics (Sample)',
    description: 'Shopify Analytics reporting database providing insightful reports and dashboards',
    created: 'Created on: 12 May 2026',
    createdOn: '12 May 2026',
    thumb: 'mixed',
  },
  {
    id: 'desk',
    title: 'Zoho Desk Advanced Analytics',
    description: 'Zoho Desk Analytics reporting database providing insightful support reports',
    created: 'Created on: 24 Mar 2026',
    createdOn: '24 Mar 2026',
    thumb: 'kpi',
  },
  {
    id: 'projects',
    title: 'Zoho Projects Analytics',
    description: 'Zoho Projects Analytics reporting database providing insightful project reports',
    created: 'Created on: 12 May 2026',
    createdOn: '12 May 2026',
    thumb: 'bars',
  },
  {
    id: 'creator',
    title: 'Zoho Creator Analytics',
    description: 'Zoho Creator Analytics reporting database providing insightful app reports',
    created: 'Created on: 08 Apr 2026',
    createdOn: '08 Apr 2026',
    thumb: 'db',
  },
  {
    id: 'campaigns',
    title: 'Zoho Campaigns Analytics',
    description: 'Zoho Campaigns Analytics reporting database providing insightful marketing reports',
    created: 'Created on: 02 Jul 2026',
    createdOn: '02 Jul 2026',
    thumb: 'pie',
  },
  {
    id: 'people',
    title: 'Zoho People Analytics',
    description: 'Zoho People Analytics reporting database providing insightful HR reports',
    created: 'Created on: 15 Jun 2026',
    createdOn: '15 Jun 2026',
    thumb: 'bars',
  },
  {
    id: 'salesiq',
    title: 'Zoho SalesIQ Advanced Analytics',
    description: 'Zoho SalesIQ Analytics reporting database providing insightful chat reports',
    created: 'Created on: 24 Mar 2026',
    createdOn: '24 Mar 2026',
    thumb: 'line',
  },
];

const DASHBOARDS = [
  { id: 'chat', title: 'Chat Overview Dashboard', created: 'Created on: 24 Mar 2026', thumb: 'kpi', href: '#/dashboards/chat-overview' },
  { id: 'marketing', title: 'Marketing Dashboard', created: 'Created on: 24 Mar 2026', thumb: 'mixed', href: '#/dashboards' },
  { id: 'visitors', title: 'Visitors Tracking Dashboard', created: 'Created on: 11 May 2026', thumb: 'line', href: '#/dashboards' },
  { id: 'pipeline', title: 'Sales Pipeline Dashboard', created: 'Created on: 03 Jun 2026', thumb: 'bars', href: '#/dashboards' },
  { id: 'support', title: 'Support Performance Dashboard', created: 'Created on: 28 Apr 2026', thumb: 'pie', href: '#/dashboards' },
];

const RECENT = [
  { id: 'r1', title: 'Month over Month Visits', created: 'Opened: Today, 10:24 AM', footer: 'Report', thumb: 'line', href: '#/reports' },
  { id: 'r2', title: 'Chat Overview Dashboard', created: 'Opened: Yesterday, 4:12 PM', footer: 'Dashboard', thumb: 'kpi', href: '#/dashboards/chat-overview' },
  { id: 'r3', title: 'Top 10 Landing Page', created: 'Opened: 03 Aug 2026', footer: 'Report', thumb: 'bars', href: '#/reports' },
  { id: 'r4', title: 'Zoho SalesIQ Advanced Analytics', created: 'Opened: 02 Aug 2026', footer: 'Workspace', thumb: 'mixed', href: '#/explorer' },
  { id: 'r5', title: 'Agent Performance', created: 'Opened: 01 Aug 2026', footer: 'Table', thumb: 'db', href: '#/data' },
];

const PANELS = [
  { id: 'workspaces', items: WORKSPACES, empty: 'No workspaces found.' },
  { id: 'dashboards', items: DASHBOARDS, empty: 'No dashboards found.' },
  { id: 'recent', items: RECENT, empty: 'No recent items yet.' },
];

function thumbHtml(key) {
  return `<div class="home-thumb">${THUMBS[key] || THUMBS.db}</div>`;
}

function cardHtml(item) {
  const href = item.href || '#/explorer';
  const footer = item.footer || 'Owned';
  const leading = item.isDefault
    ? defaultRibbonBadge({ ariaLabel: 'Default workspace' })
    : '';
  return card({
    title: item.title,
    description: item.created,
    additional: footer,
    media: thumbHtml(item.thumb),
    showCheck: false,
    leading,
    htmlAttrs: `data-home-card data-href="${esc(href)}" data-workspace-id="${esc(item.id)}" tabindex="0" role="link" aria-label="Open ${esc(item.title)}"`,
  });
}

function panelHtml({ id, items, empty }, index) {
  const hidden = index === 0 ? '' : ' hidden';
  const cards = items.length
    ? items.map(cardHtml).join('')
    : `<p class="home-empty">${esc(empty)}</p>`;

  return `
    <div class="home-panel" id="home-panel-${esc(id)}" data-home-panel="${esc(id)}"${hidden}>
      <div class="home-grid" data-home-grid>
        ${cards}
      </div>
    </div>`;
}

function listCreated(item) {
  if (item.createdOn) return item.createdOn;
  return String(item.created || '').replace(/^Created on:\s*/i, '').replace(/^Opened:\s*/i, '');
}

function listDescription(item) {
  if (item.description != null) return item.description;
  return item.footer || '-';
}

function listRowHtml(item) {
  const href = item.href || '#/explorer';
  const desc = listDescription(item);
  const created = listCreated(item);
  const defaultBadge = item.isDefault
    ? defaultRibbonBadge({ inline: true, ariaLabel: 'Default workspace' })
    : '';
  return `
    <div class="za-table__row home-list__row" role="row" tabindex="0"
         data-home-list-row data-href="${esc(href)}" data-workspace-id="${esc(item.id)}"
         aria-label="Open ${esc(item.title)}">
      <div class="za-table__td home-list__col home-list__col--name" role="cell">
        <div class="za-table__cell-copy">
          <p class="za-table__title za-truncate" data-tooltip="${esc(item.title)}">${esc(item.title)}</p>
        </div>
      </div>
      <div class="za-table__td home-list__col home-list__col--desc" role="cell">
        <p class="za-table__title za-table__title--regular za-truncate" data-tooltip="${esc(desc)}">${esc(desc)}</p>
      </div>
      <div class="za-table__td home-list__col home-list__col--date" role="cell">
        <p class="za-table__title za-table__title--regular">${esc(created)}</p>
      </div>
      <div class="za-table__td home-list__col home-list__col--actions za-table__td--actions" role="cell">
        <span class="home-list__trail">
          <span class="home-list__actions">
            <button type="button" class="za-table__action" data-list-action="fav" aria-label="Favourite ${esc(item.title)}" tabindex="-1">
              ${icon('ZR-fav', { size: 16 })}
            </button>
            <button type="button" class="za-table__action" data-list-action="edit" aria-label="Edit ${esc(item.title)}" tabindex="-1">
              ${icon('ZR-edit', { size: 16 })}
            </button>
            <button type="button" class="za-table__action" data-list-action="delete" aria-label="Delete ${esc(item.title)}" tabindex="-1">
              ${icon('ZR-trash', { size: 16 })}
            </button>
            <button type="button" class="za-table__action" data-list-action="more" aria-label="More options for ${esc(item.title)}" tabindex="-1">
              ${icon('ZR-more', { size: 16 })}
            </button>
          </span>
          <span class="home-list__badge">${defaultBadge}</span>
        </span>
      </div>
    </div>`;
}

function listTableHtml(items) {
  return `
    <div class="za-table home-list-table" role="table" aria-label="Workspaces">
      <div class="za-table__head">
        <div class="za-table__row" role="row">
          ${tableTh('Workspace Name', { help: false, className: 'home-list__col home-list__col--name' })}
          ${tableTh('Description', { help: false, className: 'home-list__col home-list__col--desc' })}
          ${tableTh('Created On', { help: false, className: 'home-list__col home-list__col--date' })}
          ${tableTh('', { help: false, showText: false, className: 'home-list__col home-list__col--actions' })}
        </div>
      </div>
      <div class="za-table__body" role="rowgroup">
        ${items.map(listRowHtml).join('')}
      </div>
    </div>`;
}

export function render() {
  return `
    <div class="home" id="homePage">
      <div class="home__subnav">
        <div class="home__container home__subnav-inner">
          ${tabs({
            tier: 'primary',
            labels: ['Workspaces', 'Dashboards', 'Recent Items'],
            selected: 0,
            bottomLine: false,
            name: 'home-tabs',
            cls: 'home__tabs',
          })}
          <button type="button" class="za-btn za-btn--primary home__import" data-home-import>
            <span class="za-btn__label">Import Your Data</span>
          </button>
        </div>
      </div>

      <div class="home__toolbar">
        <div class="home__container home__toolbar-inner">
          <div class="home__toolbar-left">
            <button type="button" class="home__fav-btn" title="Favourites" aria-label="Favourites" data-home-fav-filter>
              ${icon('ZR-fav', { size: 16 })}
            </button>
            ${searchField({
              name: 'home-search',
              id: 'homeSearch',
              placeholder: 'Search',
              label: 'Search',
              cls: 'home__search',
            })}
          </div>
          <div class="home__toolbar-right">
            <button type="button" class="home__icon-btn home__icon-btn--sort" title="Sort" aria-label="Sort">
              ${icon('ZR-sort', { size: 16 })}
            </button>
            <div class="home__view-toggle" role="group" aria-label="View">
              <button type="button" class="home__icon-btn home__icon-btn--list" data-view="list"
                      title="List view" aria-label="List view" aria-pressed="false">
                ${icon('ZR-listView', { size: 16 })}
              </button>
              <button type="button" class="home__icon-btn home__icon-btn--grid home__icon-btn--active" data-view="grid"
                      title="Grid view" aria-label="Grid view" aria-pressed="true">
                ${icon('ZR-cardView', { size: 16 })}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="home__content" id="homeContent">
        <div class="home__container home__content-inner">
          ${PANELS.map(panelHtml).join('')}
        </div>
      </div>

      <footer class="home__footer">
        <div class="home__container home__footer-inner">
          <button type="button" class="home__footer-toggle" aria-label="Collapse footer">
            ${CHEVRON}
          </button>
          <div class="home__footer-links">
            <a class="za-link" href="#">Try our Demo Workspace</a>
            <a class="za-link" href="#">Featured Samples</a>
            <a class="za-link" href="#">Public Workspaces</a>
          </div>
          <p class="home__footer-support">
            For technical support, email us at
            <a class="za-link" href="mailto:support@zohoanalytics.com">support@zohoanalytics.com</a>
            or Call us at
            <a class="za-link" href="tel:+18889009646">+1 888 900 9646</a>
          </p>
        </div>
      </footer>
    </div>`;
}

function activePanelIndex(root) {
  const selected = root.querySelector('.home__tabs .za-tabs__tab.is-selected');
  return Number(selected?.dataset.tabsIndex ?? 0);
}

function showPanel(root, index) {
  root.querySelectorAll('[data-home-panel]').forEach((panel, i) => {
    panel.hidden = i !== index;
  });
}

function applySearch(root, query) {
  const q = query.trim().toLowerCase();
  const index = activePanelIndex(root);
  const panel = root.querySelectorAll('[data-home-panel]')[index];
  if (!panel) return;

  const items = PANELS[index].items;
  const filtered = q
    ? items.filter((item) => {
        const hay = `${item.title} ${item.description || ''} ${item.created || ''}`.toLowerCase();
        return hay.includes(q);
      })
    : items;

  const grid = panel.querySelector('[data-home-grid]');
  if (!grid) return;

  if (!filtered.length) {
    grid.innerHTML = `<p class="home-empty">${esc(PANELS[index].empty)}</p>`;
    grid.classList.toggle('home-grid--list', Boolean(
      root.querySelector('.home__icon-btn[data-view="list"]')?.classList.contains('home__icon-btn--active')
    ));
    return;
  }

  const isList = root.querySelector('.home__icon-btn[data-view="list"]')?.classList.contains('home__icon-btn--active');
  grid.innerHTML = isList
    ? listTableHtml(filtered)
    : filtered.map(cardHtml).join('');
  grid.classList.toggle('home-grid--list', Boolean(isList));
  root.classList.toggle('home--list', Boolean(isList));
}


function workspaceById(id) {
  return WORKSPACES.find((w) => w.id === id);
}

function openWorkspaceModelRegistry(item) {
  if (!item) return;
  enterWorkspace(item.title);
  openTopbarTab({
    id: 'model-registry',
    label: 'Model Registry',
    route: '/model-registry',
    iconId: 'ZA-AutoML_nav',
  });
  location.hash = '#/model-registry';
}

function openHomeItem(root, el) {
  const panelIndex = activePanelIndex(root);
  if (panelIndex === 0) {
    const workspace = workspaceById(el.dataset.workspaceId);
    if (workspace) {
      openWorkspaceModelRegistry(workspace);
      return;
    }
  }
  location.hash = el.dataset.href || '#/explorer';
}

export function init() {
  const root = document.getElementById('homePage') || document.querySelector('#pageShell .home');
  document.body.classList.add('home-route');
  if (!root) return;

  const orgLabel = document.querySelector('#topbarOrgBtn span');
  if (orgLabel && !orgLabel.textContent.trim()) {
    orgLabel.textContent = 'sudhirmeenan.r';
  }

  initTabs(root);
  /* Start in grid view to match original homepage */
  applySearch(root, '');

  root.querySelector('.home__tabs')?.addEventListener('click', (e) => {
    if (!e.target.closest('.za-tabs__tab')) return;
    showPanel(root, activePanelIndex(root));
    applySearch(root, root.querySelector('#homeSearch')?.value || '');
  });

  root.querySelector('[data-home-import]')?.addEventListener('click', () => {
    location.hash = '#/import';
  });

  const searchInput = root.querySelector('#homeSearch');
  searchInput?.addEventListener('input', () => applySearch(root, searchInput.value));

  root.querySelectorAll('.home__icon-btn[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      root.querySelectorAll('.home__icon-btn[data-view]').forEach((b) => {
        const on = b.dataset.view === view;
        b.classList.toggle('home__icon-btn--active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      applySearch(root, searchInput?.value || '');
    });
  });

  const cardMenu = createActionMenu([
    { label: 'Open', onClick: () => { location.hash = '#/explorer'; } },
    { label: 'Rename Workspace', onClick: () => {} },
    { label: 'Make as Default', onClick: () => {} },
    'divider',
    { label: 'Share', onClick: () => {} },
    { label: 'Copy Workspace', onClick: () => {} },
    'divider',
    { label: 'Delete', onClick: () => {} },
  ], {
    inset: true,
    compact: true,
    align: 'end',
  });
  cardMenu.el.dataset.homeCardMenu = 'true';

  root.addEventListener('click', (e) => {
    const listAction = e.target.closest('[data-list-action]');
    if (listAction) {
      e.stopPropagation();
      e.preventDefault();
      const action = listAction.dataset.listAction;
      if (action === 'fav') listAction.classList.toggle('is-active');
      if (action === 'more') cardMenu.toggle(listAction);
      return;
    }

    const more = e.target.closest('.za-card__more');
    if (more) {
      e.stopPropagation();
      e.preventDefault();
      cardMenu.toggle(more);
      return;
    }
    if (e.target.closest('.za-card__fav')) {
      e.stopPropagation();
      e.preventDefault();
      const fav = e.target.closest('.za-card__fav');
      const on = fav.classList.toggle('is-selected');
      fav.setAttribute('aria-pressed', String(on));
      return;
    }
    const listRow = e.target.closest('[data-home-list-row]');
    if (listRow) {
      openHomeItem(root, listRow);
      return;
    }
    const card = e.target.closest('[data-home-card]');
    if (card) openHomeItem(root, card);
  });

  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const listRow = e.target.closest('[data-home-list-row]');
    if (listRow && !e.target.closest('[data-list-action]')) {
      e.preventDefault();
      openHomeItem(root, listRow);
      return;
    }
    const card = e.target.closest('[data-home-card]');
    if (!card) return;
    e.preventDefault();
    openHomeItem(root, card);
  });

  initManageOrganizationsDialog();
}

/** Called by router before leaving — remove home-only body class */
export function destroy() {
  destroyManageOrganizationsDialog();
  document.body.classList.remove('home-route');
}
