/* ============================================================
   explorer.js — Explorer page
   Layout: inline folder sections + card grid (no sidebar)
   ============================================================ */

import { icon } from '../js/icons.js';
import { createPopupMenu, createDropdownMenu } from '../js/components/popup-menu.js';
import { textField, selectField, stepperField, initSteppers, CHEVRON } from '../js/components/input.js';
import { checkbox } from '../js/components/checkbox.js';
import { createAlertDialog } from '../js/components/alert.js';
import { createDialog } from '../js/components/dialog.js';
import { link } from '../js/components/link.js';
import { showNotification } from '../js/components/notification.js';
import { createFilterPane, filterBarMarkup } from '../js/components/filter-pane.js';
import { createShareViewPane } from '../js/pages/explorer/share-view-pane.js';
import { createSharedDetailsPane } from '../js/pages/explorer/shared-details-pane.js';
import { createMoreInfoPane } from '../js/pages/explorer/more-info-pane.js';
import { createDependencyDetailsPane } from '../js/pages/explorer/dependency-details-pane.js';
import { createManageShareDetailsPane } from '../js/pages/explorer/manage-share-details-pane.js';
import { createPublicViewsPane } from '../js/pages/explorer/public-views-pane.js';
import { TYPES_SECTIONS } from '../js/pages/explorer/view-types-data.js';
import { inferViewTypeFromThumb, openViewTab, resolveViewRoute } from '../js/open-view-tab.js';

const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/* ── Workspace ────────────────────────────────────────────── */
const WORKSPACE = {
  name: 'Finepick 360',
  description: 'Unified data for FinePick analytics from 8 sources: Zoho CRM, Zoho Desk, Zoho Projects, HubSpot, SAP, Snowflake POS, and Azure',
};

/* ── Section data ─────────────────────────────────────────── */
/* thumb: icon id from chartchooser.svg or any loaded sprite   */
const SECTIONS = [
  {
    id: 'tables-reports',
    label: 'Tables & Reports',
    expanded: true,
    showCheckbox: false,
    cards: [],
    children: [
      {
        id: 'new-folder',
        label: 'New',
        expanded: true,
        showCheckbox: false,
        cards: [
          { title: 'Sales Across Years(Date) and Region', modified: 'Last Modified 14 Aug 2026', thumb: 'ZR-chart24', description: 'Sales trend across years by region' },
          { title: 'Sales Analysis Dashboard', modified: 'Last Modified 14 Aug 2026', thumb: 'ZR-dashboard24', description: 'Sales analysis overview' },
        ],
      },
      {
        id: 'new-table-folder',
        label: 'new table',
        expanded: true,
        showCheckbox: false,
        cards: [
          { title: 'Sales Analysis Dashboard', modified: 'Last Modified 14 Aug 2026', thumb: 'ZR-dashboard24', description: 'Sales analysis overview' },
        ],
      },
      {
        id: 'sample-folder',
        label: 'sample',
        expanded: false,
        showCheckbox: false,
        cards: [
          { title: 'Sample Report', modified: 'Last Modified 10 Aug 2026', thumb: 'ZR-table24', description: 'Sample table report' },
        ],
      },
    ],
  },
  {
    id: 'dashboards',
    label: 'Dashboards',
    pinned: true,
    expanded: true,
    showCheckbox: false,
    cards: [
      { title: 'Chat Overview Dashboard', modified: 'Last Modified 24 Mar 2026', thumb: 'ZR-dashboard24', description: 'Overview of chat volume and agent performance', tags: ['Dashboards'] },
      { title: 'Marketing Dashboard', modified: 'Last Modified 24 Mar 2026', thumb: 'ZR-dashboard24', description: 'Marketing KPIs across campaigns', tags: ['Dashboards'] },
      { title: 'Visitors Tracking Dashboard', modified: 'Last Modified 24 Mar 2026', thumb: 'ZR-dashboard24', description: 'Visitor traffic and engagement trends', tags: ['Dashboards'] },
    ],
  },
  {
    id: 'visits',
    label: 'Visits & Events Reports',
    expanded: true,
    showCheckbox: false,
    cards: [
      { title: 'Bottom 10 Landing Page', modified: 'Last Modified 24 Mar 2026', thumb: 'ZR-chart24', description: 'Lowest performing landing pages', tags: ['Visits'] },
      { title: 'Events Monthly Trend', modified: 'Last Modified 24 Mar 2026', thumb: 'ZR-chart24', description: 'Monthly event volume trend', tags: ['Events'] },
      { title: 'Hourly Visits Summary', modified: 'Last Modified 24 Mar 2026', thumb: 'ZR-chart24', description: 'Visits broken down by hour of day' },
      { title: 'Landing Page vs Exit Page', modified: 'Last Modified 24 Mar 2026', thumb: 'ZR-chart24', description: 'Landing and exit page comparison' },
      { title: 'Month over Month Visits', modified: 'Last Modified 24 Mar 2026', thumb: 'ZR-chart24', description: 'Month-over-month visit change' },
      { title: 'New vs Returning Visitors', modified: 'Last Modified 24 Mar 2026', thumb: 'ZR-chart24', description: 'New and returning visitor split', tags: ['Visitors'] },
      { title: 'Top 10 Landing Page', modified: 'Last Modified 24 Mar 2026', thumb: 'ZR-chart24', description: 'Top performing landing pages' },
      { title: 'Visits by Location', modified: 'Last Modified 24 Mar 2026', thumb: 'ZR-chart24', description: 'Geographic distribution of visits' },
      { title: 'Visits Monthly Trend', modified: 'Last Modified 24 Mar 2026', thumb: 'ZR-chart24', description: 'Monthly visits over time' },
      { title: 'Visits Monthly Trend by Browser', modified: 'Last Modified 24 Mar 2026', thumb: 'ZR-chart24', description: 'Visits by browser across months' },
    ],
  },
  {
    id: 'visitors',
    label: 'Visitors Reports',
    expanded: false,
    showCheckbox: false,
    cards: [
      { title: 'Visitor Demographics',   modified: 'Last Modified 24 Mar 2026', thumb: 'ZR-chart24' },
      { title: 'New Visitors Over Time', modified: 'Last Modified 24 Mar 2026', thumb: 'ZR-chart24' },
      { title: 'Return Visitor Rate',    modified: 'Last Modified 24 Mar 2026', thumb: 'ZR-chart24' },
    ],
  },
  {
    id: 'convos',
    label: 'Conversation Reports',
    expanded: false,
    showCheckbox: false,
    cards: [
      { title: 'Chat Volume by Agent',  modified: 'Last Modified 24 Mar 2026', thumb: 'ZR-chart24' },
      { title: 'Resolution Rate Trend', modified: 'Last Modified 24 Mar 2026', thumb: 'ZR-chart24' },
    ],
  },
  {
    id: 'modules',
    label: 'Zoho SalesIQ Modules (Data)',
    expanded: false,
    showCheckbox: false,
    cards: [
      { title: 'Agent Performance', modified: 'Last Modified 24 Mar 2026', thumb: 'ZR-table24' },
    ],
  },
];

/* Classified — Recently Modified / Favorites / Recently Viewed / Recently Created */
const CLASSIFIED_SECTIONS = [
  {
    id: 'recently-modified',
    label: 'Recently Modified',
    variant: 'classified',
    showToggle: false,
    showCheckbox: false,
    showMoreViews: true,
    cards: [
      { title: 'Derived Resource Utilization', modified: 'Last Modified 2 hrs ago', thumb: 'ZR-query24', description: 'Resource utilization derived from project data', tags: ['Query'] },
      { title: 'Derived Task Details', modified: 'Last Modified 3 hrs ago', thumb: 'ZR-query24', description: 'Task details joined from source modules', tags: ['Query'] },
      { title: 'First Level Sub-Tasks', modified: 'Last Modified 5 hrs ago', thumb: 'ZR-query24', description: 'First-level sub-task hierarchy' },
      { title: 'Chat Overview Dashboard', modified: 'Last Modified 6 hrs ago', thumb: 'ZR-query24', description: 'Chat overview snapshot' },
      { title: 'Visits Monthly Trend', modified: 'Last Modified 8 hrs ago', thumb: 'ZR-query24', description: 'Monthly visits trend query' },
    ],
  },
  {
    id: 'favorites',
    label: 'Favorites',
    variant: 'classified',
    headerIcon: 'ZR-fav',
    showToggle: false,
    showCheckbox: false,
    cards: [
      {
        title: 'Q4 2025 - Q1 2026 - Agent Performance',
        modified: 'Last Modified 1 day ago',
        thumb: 'ZR-pivot24',
        favourited: true,
        description: 'Agent performance across Q4 2025 – Q1 2026',
        tags: ['Favorites'],
      },
    ],
  },
  {
    id: 'recently-viewed',
    label: 'Recently Viewed',
    variant: 'classified',
    headerIcon: 'eye',
    showToggle: false,
    showCheckbox: false,
    showMoreViews: true,
    cards: [
      { title: 'Tasks', modified: 'Last Modified 04 Nov 2025', thumb: 'ZR-table24', description: 'Tasks base table', tags: ['Tables'] },
      { title: 'Task Work Hours Plan', modified: 'Last Modified 04 Nov 2025', thumb: 'ZR-chart24', description: 'Planned work hours by task' },
      { title: 'Milestones', modified: 'Last Modified 04 Nov 2025', thumb: 'ZR-table24', description: 'Project milestones table' },
      { title: 'Users', modified: 'Last Modified 04 Nov 2025', thumb: 'ZR-table24', description: 'Workspace users table' },
      { title: 'Pending Tasks across Projects', modified: 'Last Modified 04 Nov 2025', thumb: 'ZR-chart24', description: 'Open tasks rolled up by project' },
    ],
  },
  {
    id: 'recently-created',
    label: 'Recently Created',
    variant: 'classified',
    showToggle: false,
    showCheckbox: false,
    showMoreViews: true,
    cards: [
      { title: 'Distribution of Component', modified: 'Last Modified 13 May 2026', thumb: 'ZR-chart24', description: 'Distribution of Component in a Product' },
      { title: 'Distribution of Category', modified: 'Last Modified 13 May 2026', thumb: 'ZR-chart24', description: 'Distribution of Category in a Product' },
    ],
  },
];

const CLASSIFIED_BY_ID = Object.fromEntries(CLASSIFIED_SECTIONS.map((s) => [s.id, s]));

/* Related Views — grouped under folders / parent tables */
const RELATED_SECTIONS = [
  {
    id: 'reports-team',
    label: 'Zoho Reports Team',
    iconId: 'ZR-viewByFolderIcon',
    showInfo: true,
    showSectionMore: true,
    expanded: true,
    cards: [
      { title: 'Q1 2026 - Tasks Status', modified: 'Last Modified 07 Jul 2026', thumb: 'ZR-pivot24', description: 'Task status summary for Q1 2026', tags: ['Tasks'] },
      { title: 'Milestones list', modified: 'Last Modified 07 Jul 2026', thumb: 'ZR-pivot24', description: 'Milestone listing for the reports team' },
      { title: 'Member Wise Task Count', modified: 'Last Modified 07 Jul 2026', thumb: 'ZR-chart24', description: 'Task count by team member' },
      { title: 'Viz Ownerwise Task Count', modified: 'Last Modified 07 Jul 2026', thumb: 'ZR-chart24', description: 'Owner-wise task distribution' },
      { title: 'Viz Task Listing', modified: 'Last Modified 07 Jul 2026', thumb: 'ZR-tabular24', description: 'Tabular listing of related tasks' },
    ],
  },
  {
    id: 'related-users',
    label: 'Users',
    iconId: 'ZR-table24',
    showInfo: true,
    showSectionMore: true,
    expanded: false,
    cards: [
      { title: 'Active Users', modified: 'Last Modified 07 Jul 2026', thumb: 'ZR-table24', description: 'Currently active workspace users', tags: ['Users'] },
      { title: 'Users by Role', modified: 'Last Modified 07 Jul 2026', thumb: 'ZR-chart24', description: 'User distribution by role' },
    ],
  },
  {
    id: 'related-timekey',
    label: 'TimeKey',
    iconId: 'ZR-table24',
    showInfo: true,
    showSectionMore: true,
    expanded: false,
    cards: [
      { title: 'TimeKey Calendar', modified: 'Last Modified 07 Jul 2026', thumb: 'ZR-table24', description: 'Calendar dimensions for time analysis' },
    ],
  },
  {
    id: 'related-tasks',
    label: 'Tasks',
    iconId: 'ZR-table24',
    showInfo: true,
    showSectionMore: true,
    expanded: true,
    cards: [
      { title: 'Top 5 Members with Open Tasks', modified: 'Last Modified 07 Jul 2026', thumb: 'ZR-chart24', description: 'Members with the most open tasks', tags: ['Tasks'] },
      { title: 'Top 10 Owners with Delayed Tasks', modified: 'Last Modified 07 Jul 2026', thumb: 'ZR-chart24', description: 'Owners with delayed task load' },
      { title: 'Top 10 Delayed Tasks', modified: 'Last Modified 07 Jul 2026', thumb: 'ZR-pivot24', description: 'Most delayed tasks in the workspace' },
      { title: 'Task Progress Overview', modified: 'Last Modified 07 Jul 2026', thumb: 'ZR-pivot24', description: 'Overall task progress summary' },
      { title: 'Under Development - Tasks', modified: 'Last Modified 04 Nov 2025', thumb: 'ZR-chart24', description: 'Tasks currently under development' },
    ],
  },
];

const VIEW_BY_SECTIONS = {
  folder: SECTIONS,
  classified: CLASSIFIED_SECTIONS,
  related: RELATED_SECTIONS,
  types: TYPES_SECTIONS,
};

/** Collect titles marked favourited in static section data. */
function collectFavouritedTitles(sectionGroups = VIEW_BY_SECTIONS) {
  const titles = new Set();
  Object.values(sectionGroups).forEach((sections) => {
    (sections || []).forEach((section) => {
      (section.cards || []).forEach((card) => {
        if (card.favourited) titles.add(card.title);
      });
    });
  });
  return titles;
}

/** Apply live favourite state onto a section snapshot. */
function withFavouriteState(sections = [], favourites = new Set()) {
  return sections.map((section) => ({
    ...section,
    cards: (section.cards || []).map((card) => ({
      ...card,
      favourited: favourites.has(card.title),
    })),
    children: section.children?.length
      ? withFavouriteState(section.children, favourites)
      : section.children,
  }));
}

/** Keep only favourited cards; drop empty sections (includes nested folders). */
function filterFavouriteSections(sections = [], favourites = new Set()) {
  return sections
    .map((section) => {
      const cards = (section.cards || []).filter((card) => favourites.has(card.title));
      const children = section.children?.length
        ? filterFavouriteSections(section.children, favourites)
        : section.children;
      return { ...section, cards, children };
    })
    .filter((section) => (section.cards || []).length > 0 || (section.children || []).length > 0);
}

const TYPE_ICON = {
  table: 'ZR-table24',
  chart: 'ZR-chart24',
  query: 'ZR-query24',
  pivot: 'ZR-pivot24',
  summary: 'ZR-summary24',
  tabular: 'ZR-tabular24',
  dashboard: 'ZR-dashboard24',
};

function cardToListRow(card) {
  const type = card.type || inferViewTypeFromThumb(card.thumb);
  return {
    title: card.title,
    type,
    typeIcon: card.thumb || TYPE_ICON[type] || TYPE_ICON.chart,
    description: card.description || '',
    modified: String(card.modified || '').replace(/^Last Modified\s+/i, ''),
    tags: card.tags || [],
    favourited: Boolean(card.favourited),
    href: card.href || '',
    thumb: card.thumb || '',
  };
}

/** Map a View By card-section set into list-table sections. */
function viewByToListSections(sections = []) {
  return sections.map((section) => ({
    id: section.id,
    label: section.label,
    iconId: section.iconId || (section.headerIcon && section.headerIcon !== 'eye' ? section.headerIcon : '') || 'ZR-viewByFolderIcon',
    headerIcon: section.headerIcon,
    showMoreViews: Boolean(section.showMoreViews),
    rows: (section.cards || []).map(cardToListRow),
  }));
}

/* ── Check / toggle glyphs ────────────────────────────────── */
const CHECK_OFF = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
  <circle cx="8" cy="8" r="7.25" stroke="currentColor" stroke-width="1.2" fill="none"/>
  <path d="M4.5 8.4L6.7 10.6L11.5 5.5" stroke="currentColor" stroke-width="1.4"
        stroke-linecap="round" stroke-linejoin="round" fill="none"/>
</svg>`;
const CHECK_ON = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
  <circle cx="8" cy="8" r="8" fill="var(--za-brand-primary)"/>
  <path d="M4.5 8.4L6.7 10.6L11.5 5.5" stroke="white" stroke-width="1.4"
        stroke-linecap="round" stroke-linejoin="round" fill="none"/>
</svg>`;

/* Product tree toggles — baseIcons ZR-folderClose (−) · ZR-folderOpen (+) */
const COLLAPSE_SQ = icon('ZR-folderClose', { size: 15 });
const EXPAND_SQ = icon('ZR-folderOpen', { size: 15 });

const EYE_ICON = `<svg class="za-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
  <path d="M1.333 8s2.334-4.667 6.667-4.667S14.667 8 14.667 8s-2.334 4.667-6.667 4.667S1.333 8 1.333 8z"
        stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>
  <circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.2"/>
</svg>`;

function headerIconHtml(headerIcon, iconId) {
  if (headerIcon === 'eye') return EYE_ICON;
  if (headerIcon) return icon(headerIcon, { size: 16 });
  if (iconId) return icon(iconId, { size: 16, cls: 'za-icon--multicolor' });
  return icon('ZR-viewByFolderIcon', { size: 16 });
}

/* ── Card HTML ────────────────────────────────────────────── */
function cardHtml({ title, modified, thumb, favourited = false, description = '', href = '' }) {
  const favOn = favourited ? ' is-selected' : '';
  const favPressed = favourited ? 'true' : 'false';
  const favTip = favourited ? 'Unfavourite' : 'Favourite';
  const hrefAttr = href ? ` data-href="${esc(href)}"` : '';
  return `
    <article class="za-card za-card--linkable" data-card
             data-view-title="${esc(title)}"
             data-view-desc="${esc(description)}"
             data-thumb="${esc(thumb)}"${hrefAttr}>
      <header class="za-card__header">
        <div class="za-card__heading">
          <h3 class="za-card__title" data-tooltip="${esc(title)}">${esc(title)}</h3>
          <p class="za-card__meta" data-tooltip="${esc(modified)}">${esc(modified)}</p>
        </div>
        <div class="za-card__actions">
          <button type="button" class="za-card__check"
                  aria-label="Select" data-tooltip="Select">
            <span class="za-card__check-off">${CHECK_OFF}</span>
            <span class="za-card__check-on">${CHECK_ON}</span>
          </button>
          <button type="button" class="za-card__fav${favOn}"
                  aria-label="${favTip}" data-tooltip="${favTip}"
                  aria-pressed="${favPressed}">
            ${icon('ZR-fav', { size: 16 })}
          </button>
          <button type="button" class="za-card__more"
                  aria-label="More options" data-tooltip="More options">
            ${icon('ZR-more', { size: 16 })}
          </button>
        </div>
      </header>
      <div class="za-card__media">
        <div class="expl-thumb">
          ${icon(thumb, { size: 40, cls: ' expl-thumb__icon' })}
        </div>
      </div>
    </article>`;
}

/* ── Section HTML ─────────────────────────────────────────── */
function sectionHtml({
  id,
  label,
  pinned = false,
  expanded = true,
  cards = [],
  children = [],
  depth = 0,
  variant = 'folder',
  iconId,
  headerIcon,
  showToggle = true,
  showCheckbox = false,
  showMoreViews = false,
  showInfo = false,
  showSectionMore = false,
}) {
  const collapsed = showToggle && !expanded;
  const variantCls = variant !== 'folder' ? ` explorer__section--${variant}` : '';
  const depthAttr = depth ? ` style="--explorer-depth: ${depth}"` : '';

  return `
    <section class="explorer__section${variantCls}${collapsed ? ' explorer__section--collapsed' : ''}"
             id="section-${esc(id)}" data-section="${esc(id)}" data-section-label="${esc(label)}"${depthAttr}>
      <div class="explorer__section-head">
        ${showToggle ? `
          <button class="explorer__section-toggle" type="button" data-section-toggle="${esc(id)}"
                  aria-expanded="${expanded}" aria-label="${expanded ? 'Collapse' : 'Expand'} ${esc(label)}">
            ${expanded ? COLLAPSE_SQ : EXPAND_SQ}
          </button>` : ''}

        ${showCheckbox ? `
          <label class="za-checkbox" title="Select all in ${esc(label)}">
            <input type="checkbox" class="za-checkbox__input" aria-label="Select all in ${esc(label)}" />
            <span class="za-checkbox__box">
              <svg class="za-checkbox__check" viewBox="0 0 8 8" aria-hidden="true">
                <path d="M1 4L3 6L7 2" stroke="currentColor" stroke-width="1.4"
                      stroke-linecap="round" stroke-linejoin="round" fill="none" />
              </svg>
            </span>
          </label>` : ''}

        <span class="explorer__section-folder${headerIcon === 'ZR-fav' ? ' explorer__section-folder--fav' : ''}">
          ${headerIconHtml(headerIcon, iconId)}
        </span>

        <span class="explorer__section-name">${esc(label)}</span>

        ${pinned ? `<button class="explorer__section-badge" title="Pinned" aria-label="Pinned">
          ${icon('ZA-Pin', { size: 16 })}
        </button>` : ''}

        ${showMoreViews ? `
          <button type="button" class="za-link explorer__section-more-views">More Views</button>` : ''}

        ${showInfo || showSectionMore ? `
          <span class="explorer__section-actions">
            ${showInfo ? `
              <button type="button" class="explorer__section-action" aria-label="Info"
                      data-tooltip="Info" data-section-info="${esc(id)}">
                ${icon('ZR-info', { size: 16 })}
              </button>` : ''}
            ${showSectionMore ? `
              <button type="button" class="explorer__section-action" aria-label="More options"
                      data-tooltip="More options" data-section-more="${esc(id)}">
                ${icon('ZR-more', { size: 16 })}
              </button>` : ''}
          </span>` : ''}
      </div>

      <div class="explorer__grid" id="grid-${esc(id)}">
        ${cards.map(cardHtml).join('')}
      </div>
      ${children.length ? `
        <div class="explorer__section-children">
          ${children.map((child) => sectionHtml({ ...child, depth: depth + 1 })).join('')}
        </div>` : ''}
    </section>`;
}

function expandAllRowHtml(hidden = false, expanded = true) {
  return `
    <div class="explorer__expand-all-row explorer__section-head"${hidden ? ' hidden' : ''} id="explorerExpandAllRow">
      <label class="za-checkbox" title="Select all">
        <input type="checkbox" class="za-checkbox__input"
               aria-label="Select all" id="explorerSelectAll" />
        <span class="za-checkbox__box">
          <svg class="za-checkbox__check" viewBox="0 0 8 8" aria-hidden="true">
            <path d="M1 4L3 6L7 2" stroke="currentColor" stroke-width="1.4"
                  stroke-linecap="round" stroke-linejoin="round" fill="none" />
          </svg>
        </span>
      </label>
      <button class="explorer__section-toggle" type="button" id="explorerExpandAllToggle"
              aria-expanded="${expanded}" aria-label="${expanded ? 'Collapse' : 'Expand'} all sections">
        ${expanded ? COLLAPSE_SQ : EXPAND_SQ}
      </button>
      <button class="explorer__expand-all-text explorer__section-name" type="button" id="explorerExpandAll">
        Expand / Collapse All
      </button>
    </div>`;
}

function sectionsHostHtml(sections) {
  return `
    <div class="explorer__sections" id="explorerSections">
      ${sections.map(sectionHtml).join('')}
    </div>`;
}

/* ── List view HTML ───────────────────────────────────────── */
function listTh(label, { className = '' } = {}) {
  return `
    <div class="za-table__th${className ? ` ${className}` : ''}" role="columnheader">
      <div class="za-table__th-inner">
        <div class="za-table__th-label">
          <p class="za-table__th-text">${esc(label)}</p>
        </div>
      </div>
    </div>`;
}

function listRowHtml(row, { depth = 0 } = {}) {
  const {
    title,
    type,
    typeIcon: rowTypeIcon,
    description,
    modified,
    tags = [],
    favourited = false,
    isParent = false,
    children,
    href = '',
    thumb = '',
  } = row;
  const typeIcon = rowTypeIcon || TYPE_ICON[type] || TYPE_ICON.chart;
  const isChild = depth > 0;
  const descText = description ? esc(description) : '–';
  const modText = modified ? esc(modified) : '';
  const tagsHtml = tags.length
    ? tags.map(t => `<span class="za-tag za-tag--enable"><span class="za-tag__label">${esc(t)}</span></span>`).join('')
    : '';
  const favOn = favourited ? ' is-selected' : '';
  const favTip = favourited ? 'Unfavourite' : 'Favourite';
  const rowCls = [
    'za-table__row',
    'explorer__list-row',
    isChild ? 'explorer__list-row--child' : '',
    isParent ? 'explorer__list-row--parent' : '',
  ].filter(Boolean).join(' ');

  const leadActions = isChild ? `
        <span class="explorer__list-row-lead explorer__list-row-lead--spacer" aria-hidden="true"></span>` : `
        <div class="explorer__list-row-lead za-table__row-lead">
          ${checkbox({ label: '', cls: 'explorer__list-check' })}
          <button type="button" class="explorer__list-fav${favOn}"
                  aria-label="${favTip} ${esc(title)}" aria-pressed="${favourited}">
            ${icon('ZR-fav', { size: 16 })}
          </button>
        </div>`;

  const trailActions = isChild ? '' : `
        <div class="explorer__list-row-trail za-table__row-trail">
          <button type="button" class="explorer__list-info" aria-label="More info about ${esc(title)}">
            ${icon('ZR-info', { size: 16 })}
          </button>
          ${!isParent ? `
          <button type="button" class="explorer__list-more" aria-label="More options for ${esc(title)}">
            ${icon('ZR-more', { size: 16 })}
          </button>` : ''}
        </div>`;

  const html = `
    <div class="${rowCls}" role="row" data-list-row
         data-view-title="${esc(title)}"
         data-view-desc="${esc(description || '')}"
         data-type="${esc(type)}"
         data-thumb="${esc(thumb || typeIcon)}"${href ? ` data-href="${esc(href)}"` : ''}>
      <div class="za-table__td za-table__td--hover-actions explorer__list-col explorer__list-col--name">
        ${leadActions}
        <span class="explorer__list-type" aria-hidden="true">
          ${icon(typeIcon, { size: 16, cls: ' za-icon--multicolor' })}
        </span>
        <div class="za-table__cell-copy">
          <p class="za-table__title" data-tooltip="${esc(title)}">${esc(title)}</p>
        </div>
        ${trailActions}
      </div>
      <div class="za-table__td explorer__list-col explorer__list-col--desc">
        <p class="explorer__list-desc" data-tooltip="${descText}">${descText}</p>
      </div>
      <div class="za-table__td explorer__list-col explorer__list-col--modified">
        ${modText ? `<p class="za-table__title za-table__title--regular">${modText}</p>` : ''}
      </div>
      <div class="za-table__td explorer__list-col explorer__list-col--tags">
        ${tagsHtml}
      </div>
    </div>`;

  if (children?.length) {
    return html + children.map(child => listRowHtml(child, { depth: depth + 1 })).join('');
  }
  return html;
}

function listSectionHeadHtml({ id, label, iconId, headerIcon, showMoreViews = false }) {
  return `
    <div class="explorer__list-section-head" id="list-section-${esc(id)}" data-list-section="${esc(id)}">
      <span class="explorer__list-section-icon${headerIcon === 'ZR-fav' ? ' explorer__list-section-icon--fav' : ''}"
            aria-hidden="true">
        ${headerIconHtml(headerIcon, iconId)}
      </span>
      <span class="explorer__list-section-title">${esc(label)}</span>
      ${showMoreViews ? `
        <button type="button" class="za-link explorer__list-more-views">More Views</button>` : ''}
    </div>`;
}

function listViewHtml(viewById = 'folder', sectionsOverride) {
  const sections = viewByToListSections(
    sectionsOverride || VIEW_BY_SECTIONS[viewById] || SECTIONS,
  );
  const body = sections.map((section) => `
    ${listSectionHeadHtml(section)}
    ${section.rows.map((row) => listRowHtml(row)).join('')}
  `).join('');

  return `
    <div class="za-table explorer__list-table" role="table" data-list-view-by="${esc(viewById)}">
      <div class="za-table__head">
        <div class="za-table__row" role="row">
          ${listTh('View Name', { className: 'explorer__list-col explorer__list-col--name' })}
          ${listTh('Description', { className: 'explorer__list-col explorer__list-col--desc' })}
          ${listTh('Last Modified', { className: 'explorer__list-col explorer__list-col--modified' })}
          ${listTh('Tags', { className: 'explorer__list-col explorer__list-col--tags' })}
        </div>
      </div>
      <div class="za-table__body">
        ${body}
      </div>
    </div>`;
}

/* ── Show/Hide/Reorder Categories list ────────────────────── */
function categoryRowHtml({ id, label, visible = true }) {
  return `
    <div class="explorer-cat-list__row" draggable="true" data-cat-id="${esc(id)}">
      <span class="explorer-cat-list__drag" aria-hidden="true" data-tooltip="Drag to reorder">
        ${icon('ZR-dragger', { size: 16 })}
      </span>
      ${checkbox({
        checked: visible,
        label: '',
        name: 'classifiedCategory',
        cls: 'explorer-cat-list__check',
      })}
      <span class="explorer-cat-list__label">${esc(label)}</span>
    </div>`;
}

function categoryListHtml(categories = []) {
  return `
    <div class="explorer-cat-list" id="explorerCatList" role="list">
      ${categories.map((cat) => categoryRowHtml(cat)).join('')}
    </div>`;
}

function bindCategoryListDrag(listEl) {
  if (!listEl || listEl.dataset.dragBound === '1') return;
  listEl.dataset.dragBound = '1';
  let dragEl = null;

  listEl.addEventListener('dragstart', (e) => {
    const row = e.target.closest('.explorer-cat-list__row');
    if (!row || !listEl.contains(row)) return;
    /* Allow drag from the handle (or the row chrome), not checkbox clicks */
    if (e.target.closest('.za-checkbox, .za-checkbox__input')) {
      e.preventDefault();
      return;
    }
    dragEl = row;
    row.classList.add('is-dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', row.dataset.catId || '');
  });

  listEl.addEventListener('dragend', () => {
    dragEl?.classList.remove('is-dragging');
    listEl.querySelectorAll('.explorer-cat-list__row.is-drag-over')
      .forEach((el) => el.classList.remove('is-drag-over'));
    dragEl = null;
  });

  listEl.addEventListener('dragover', (e) => {
    e.preventDefault();
    const over = e.target.closest('.explorer-cat-list__row');
    if (!dragEl || !over || over === dragEl) return;
    listEl.querySelectorAll('.explorer-cat-list__row.is-drag-over')
      .forEach((el) => el.classList.remove('is-drag-over'));
    over.classList.add('is-drag-over');
    const rect = over.getBoundingClientRect();
    const before = e.clientY < rect.top + rect.height / 2;
    listEl.insertBefore(dragEl, before ? over : over.nextSibling);
  });

  listEl.addEventListener('drop', (e) => {
    e.preventDefault();
  });
}

function readCategoryListState(listEl) {
  if (!listEl) return [];
  return [...listEl.querySelectorAll('.explorer-cat-list__row')].map((row) => ({
    id: row.dataset.catId,
    label: row.querySelector('.explorer-cat-list__label')?.textContent?.trim() || '',
    visible: Boolean(row.querySelector('.za-checkbox__input')?.checked),
  }));
}

/* ── Rename View dialog body ──────────────────────────────── */
function renameViewFormHtml({ title = '', description = '' } = {}) {
  return `
    <form class="explorer-rename-form" id="explorerRenameForm" autocomplete="off">
      <div class="explorer-rename-form__field">
        <label class="za-input-label" for="explorerRenameName">View Name:</label>
        ${textField({
          id: 'explorerRenameName',
          name: 'viewName',
          label: 'View Name',
          value: title,
          cls: 'explorer-rename-form__input',
        })}
      </div>

      <div class="explorer-rename-form__field">
        <label class="za-input-label" for="explorerRenameDesc">Description:</label>
        <div class="za-input-field za-input-field--large explorer-rename-form__input">
          <div class="za-input-field__control">
            <textarea class="ZATextInput" id="explorerRenameDesc" name="description"
                      aria-label="Description" rows="3">${esc(description)}</textarea>
          </div>
        </div>
      </div>

      <div class="explorer-rename-form__field explorer-rename-form__field--inline">
        <span class="za-input-label explorer-rename-form__inline-label">Tags:</span>
        ${link({ label: 'Add tags', cls: 'explorer-rename-form__add-tags' })}
      </div>

      <div class="explorer-rename-form__field">
        <div class="explorer-rename-form__label-row">
          <label class="za-input-label" for="explorerRenameSystemTag">System Tags:</label>
          <button type="button" class="explorer-rename-form__info"
                  data-tooltip="System tags help classify views for your organization."
                  aria-label="About System Tags">
            ${icon('ZR-questionmark', { size: 14 })}
          </button>
        </div>
        ${selectField({
          id: 'explorerRenameSystemTag',
          name: 'systemTag',
          label: 'System Tags',
          placeholder: 'Choose a category',
          value: '',
          cls: 'explorer-rename-form__input',
        })}
      </div>
    </form>`;
}

/* ── Create New Folder dialog ─────────────────────────────── */
function folderDialog() {
  return `
    <div class="za-dialog-backdrop" data-explorer-folder-backdrop hidden>
      <div class="za-dialog za-dialog--anchored" role="dialog" aria-modal="true"
           aria-labelledby="explorer-folder-title"
           style="--za-dialog-width: 480px; --za-dialog-height: auto;">
        <header class="za-dialog__header">
          <div class="za-dialog__heading">
            <h2 class="za-dialog__title" id="explorer-folder-title">Create New Folder</h2>
          </div>
          <button type="button" class="za-dialog__close" aria-label="Close"
                  data-explorer-folder-close>
            ${icon('ZR-close', { size: 8 })}
          </button>
        </header>

        <div class="za-dialog__body">
          <form class="explorer-folder-form" id="explorerFolderForm" autocomplete="off">
            <div class="explorer-folder-form__field">
              <label class="za-input-label" for="explorerFolderName">Folder Name:</label>
              ${textField({
                id: 'explorerFolderName',
                name: 'folderName',
                label: 'Folder Name',
                cls: 'explorer-folder-form__input',
              })}
            </div>

            <div class="explorer-folder-form__field">
              <label class="za-input-label" for="explorerFolderParent">Create Under:</label>
              ${selectField({
                id: 'explorerFolderParent',
                name: 'createUnder',
                label: 'Create Under',
                value: '/',
                cls: 'explorer-folder-form__input',
              })}
            </div>

            <div class="explorer-folder-form__field">
              <label class="za-input-label" for="explorerFolderDesc">Description:</label>
              <div class="za-input-field za-input-field--large explorer-folder-form__input">
                <div class="za-input-field__control">
                  <textarea class="ZATextInput" id="explorerFolderDesc" name="description"
                            aria-label="Description" rows="3"></textarea>
                </div>
              </div>
            </div>

            <div class="explorer-folder-form__field">
              ${checkbox({ label: 'Make Folder Default', name: 'makeDefault' })}
            </div>
          </form>
        </div>

        <footer class="za-dialog__footer">
          <button type="button" class="za-btn za-btn--secondary" data-explorer-folder-close>
            <span class="za-btn__label">Cancel</span>
          </button>
          <button type="button" class="za-btn za-btn--primary" data-explorer-folder-ok>
            <span class="za-btn__label">OK</span>
          </button>
        </footer>
      </div>
    </div>`;
}

/* ── render() ─────────────────────────────────────────────── */
export function render() {
  return `
    <div class="explorer" id="explorerPage">

      <!-- Header -->
      <header class="explorer__header">
        <div class="explorer__title-row">
          <h1 class="explorer__title">${esc(WORKSPACE.name)}</h1>
          <button class="explorer__refresh" type="button" title="Refresh" aria-label="Refresh">
            ${icon('ZR-refresh', { size: 14 })}
          </button>
        </div>

        <p class="explorer__desc">${esc(WORKSPACE.description)}</p>

        <div class="explorer__toolbar">
          <div class="explorer__toolbar-left">
            <button type="button" class="za-btn za-btn--secondary" id="explorerShare"
                    aria-haspopup="menu" aria-expanded="false">
              <span class="za-btn__label">Share</span>
            </button>

<div class="explorer__search-group">
              <div class="za-input-field za-input-field--search explorer__search">
                <div class="za-input-field__control">
                  <input type="search" class="ZATextInput" placeholder="Search"
                         aria-label="Search" id="explorerSearch" />
                  <button type="button" class="za-input-affix za-input-affix--search" aria-label="Search" tabindex="-1">
                    ${icon('ZA-search', { size: 16 })}
                  </button>
                  <button type="button" class="za-input-affix za-input-affix--clear" aria-label="Clear" hidden tabindex="-1">
                    ${icon('ZR-close', { size: 10 })}
                  </button>
                </div>
              </div>
            </div>

            <button type="button" class="explorer__icon-btn explorer__fav-btn"
                    id="explorerFavFilter"
                    title="Favourites" aria-label="Favourites"
                    aria-pressed="false">
              ${icon('ZR-fav', { size: 16 })}
            </button>

            <button type="button" class="explorer__tags-btn"
                    aria-haspopup="listbox" aria-expanded="false"
                    aria-label="Tags">
              <span class="explorer__tags-btn__icon" data-tooltip="Tags">
                ${icon('ZA-Tag', { size: 16 })}
              </span>
              <span class="explorer__tags-caret">${CHEVRON}</span>
            </button>

            <button type="button"
                    class="explorer__icon-btn explorer__filter-btn explorer__filter-btn--hidden"
                    id="explorerFilter"
                    data-tooltip="Filter"
                    aria-label="Filter"
                    aria-expanded="false"
                    aria-controls="explorerFilterPane">
              ${icon('ZA-filter', { size: 16 })}
            </button>
          </div>

          <div class="explorer__toolbar-right">
            <button type="button" class="za-btn za-btn--secondary" id="explorerNewFolder">
              ${icon('ZR-createNew', { size: 16, cls: 'za-btn__icon explorer__new-folder-icon' })}
              <span class="za-btn__label">New Folder</span>
            </button>

            <button type="button" class="explorer__icon-btn" id="explorerSort"
                    data-tooltip="Sort" aria-label="Sort"
                    aria-haspopup="menu" aria-expanded="false">
              ${icon('ZR-sort', { size: 16 })}
            </button>

            <button type="button"
                    class="explorer__icon-btn explorer__categories-btn explorer__categories-btn--hidden"
                    id="explorerCategories"
                    data-tooltip="Show/Hide/Reorder Categories"
                    aria-label="Show/Hide/Reorder Categories"
                    aria-haspopup="dialog"
                    aria-expanded="false">
              ${icon('ZA-reorder', { size: 16 })}
            </button>

            <button type="button"
                    class="explorer__view-btn explorer__view-btn--standalone explorer__view-btn--active"
                    id="explorerViewBy"
                    title="View by" aria-label="View by"
                    aria-haspopup="menu" aria-expanded="false">
              ${icon('ZR-viewByFolderIcon', { size: 16 })}
            </button>

            <div class="explorer__view-group" role="group" aria-label="View mode">
              <button type="button" class="explorer__view-btn" data-view="list"
                      title="List view" aria-label="List view" aria-pressed="false">
                ${icon('ZR-listView', { size: 16 })}
              </button>
              <button type="button" class="explorer__view-btn explorer__view-btn--active" data-view="card"
                      title="Card view" aria-label="Card view" aria-pressed="true">
                ${icon('ZR-cardView', { size: 16 })}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div class="explorer__filter-bar-host explorer__filter-bar-host--hidden" id="explorerFilterBar" hidden></div>

      <!-- Scrollable content -->
      <div class="explorer__content explorer__content--folder" id="explorerContent" data-view-by="folder">
        <div class="explorer__list-view explorer__list-view--hidden" id="explorerListView">
          ${listViewHtml('folder')}
        </div>
        <div class="explorer__folder-view" id="explorerFolderView">
          <div class="explorer__folder-sticky">
            ${expandAllRowHtml(false)}
          </div>
          <div class="explorer__folder-scroll" id="explorerFolderScroll">
            ${sectionsHostHtml(SECTIONS)}
          </div>
        </div>
      </div>

      ${folderDialog()}

      <div class="explorer__filter-host" id="explorerFilterHost"></div>
    </div>`;
}

/* ── init() ───────────────────────────────────────────────── */
export function init() {
  const content = document.getElementById('explorerContent');
  const listView = document.getElementById('explorerListView');
  const folderView = document.getElementById('explorerFolderView');
  const favFilterBtn = document.getElementById('explorerFavFilter');
  let currentSections = SECTIONS;
  let viewBySelected = 'folder';
  let currentViewMode = 'card';
  let allExpanded = true;
  const favourites = collectFavouritedTitles();
  let favouritesOnly = false;

  const sourceSectionsForViewBy = (id = viewBySelected) => (
    id === 'classified'
      ? classifiedSectionsForView()
      : (VIEW_BY_SECTIONS[id] || SECTIONS)
  );

  const getDisplaySections = (id = viewBySelected) => {
    let sections = withFavouriteState(sourceSectionsForViewBy(id), favourites);
    if (favouritesOnly) sections = filterFavouriteSections(sections, favourites);
    return sections;
  };

  const syncFavFilterBtn = () => {
    favFilterBtn?.classList.toggle('is-active', favouritesOnly);
    favFilterBtn?.setAttribute('aria-pressed', String(favouritesOnly));
    const tip = favouritesOnly ? 'Show all views' : 'Favourites';
    favFilterBtn?.setAttribute('title', tip);
    favFilterBtn?.setAttribute('aria-label', tip);
    favFilterBtn?.setAttribute('data-tooltip', tip);
  };

  const findSectionInTree = (sections, id) => {
    for (const section of sections) {
      if (section.id === id) return section;
      if (section.children?.length) {
        const nested = findSectionInTree(section.children, id);
        if (nested) return nested;
      }
    }
    return null;
  };

  const sectionLabel = (id) =>
    findSectionInTree(currentSections, id)?.label
    || content.querySelector(`[data-section="${id}"]`)?.dataset.sectionLabel
    || id;

  const sectionHasExpandedBranch = (section) => {
    if (section.showToggle === false) return false;
    if (section.expanded !== false) return true;
    return section.children?.some(sectionHasExpandedBranch) ?? false;
  };

  const updateExpandAllToggle = (expanded) => {
    const toggle = document.getElementById('explorerExpandAllToggle');
    if (!toggle) return;
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.setAttribute('aria-label', `${expanded ? 'Collapse' : 'Expand'} all sections`);
    toggle.innerHTML = expanded ? COLLAPSE_SQ : EXPAND_SQ;
  };

  const bindExpandAll = () => {
    const toggleAll = () => {
      allExpanded = !allExpanded;
      content.querySelectorAll('[data-section-toggle]').forEach((btn) => {
        const id = btn.dataset.sectionToggle;
        const label = sectionLabel(id);
        btn.setAttribute('aria-expanded', String(allExpanded));
        btn.setAttribute('aria-label', `${allExpanded ? 'Collapse' : 'Expand'} ${label}`);
        btn.innerHTML = allExpanded ? COLLAPSE_SQ : EXPAND_SQ;
        document.getElementById(`section-${id}`)
          ?.classList.toggle('explorer__section--collapsed', !allExpanded);
      });
      updateExpandAllToggle(allExpanded);
    };

    document.getElementById('explorerExpandAllToggle')?.addEventListener('click', toggleAll);
    document.getElementById('explorerExpandAll')?.addEventListener('click', toggleAll);
  };

  const setCardSelected = (card, selected) => {
    card.classList.toggle('is-selected', selected);
  };

  const setListRowSelected = (row, selected) => {
    row.classList.toggle('is-selected', selected);
    const input = row.querySelector('.explorer__list-check .za-checkbox__input');
    if (input) input.checked = selected;
  };

  const visibleSelectableCards = () => [...content.querySelectorAll('[data-card]')];

  const visibleSelectableRows = () => [...content.querySelectorAll(
    '[data-list-row]:not(.explorer__list-row--child):not(.explorer__list-row--parent)',
  )];

  const setAllVisibleSelected = (selected) => {
    visibleSelectableCards().forEach((card) => setCardSelected(card, selected));
    visibleSelectableRows().forEach((row) => setListRowSelected(row, selected));
    content.querySelectorAll('.explorer__section-head .za-checkbox__input').forEach((input) => {
      input.checked = selected;
      input.indeterminate = false;
    });
    const top = document.getElementById('explorerSelectAll');
    if (top) {
      top.checked = selected;
      top.indeterminate = false;
    }
  };

  const syncSelectAllState = () => {
    const items = currentViewMode === 'list'
      ? visibleSelectableRows()
      : visibleSelectableCards();
    const selectedCount = items.filter((el) => el.classList.contains('is-selected')).length;
    const top = document.getElementById('explorerSelectAll');
    if (top) {
      top.checked = items.length > 0 && selectedCount === items.length;
      top.indeterminate = selectedCount > 0 && selectedCount < items.length;
    }

    content.querySelectorAll('[data-section]').forEach((section) => {
      const sectionCards = [...section.querySelectorAll('[data-card]')];
      const input = section.querySelector('.explorer__section-head .za-checkbox__input');
      if (!input) return;
      const selected = sectionCards.filter((card) => card.classList.contains('is-selected')).length;
      input.checked = sectionCards.length > 0 && selected === sectionCards.length;
      input.indeterminate = selected > 0 && selected < sectionCards.length;
    });
  };

  content.addEventListener('change', (e) => {
    const input = e.target;
    if (!(input instanceof HTMLInputElement) || input.type !== 'checkbox') return;

    if (input.id === 'explorerSelectAll') {
      setAllVisibleSelected(input.checked);
      return;
    }

    if (input.closest('.explorer__section-head')) {
      const section = input.closest('[data-section]');
      section?.querySelectorAll('[data-card]').forEach((card) => {
        setCardSelected(card, input.checked);
      });
      input.indeterminate = false;
      syncSelectAllState();
      return;
    }

    if (input.closest('.explorer__list-check')) {
      setListRowSelected(input.closest('[data-list-row]'), input.checked);
      syncSelectAllState();
    }
  });

  /* Section toggle */
  content.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-section-toggle]');
    if (!btn) return;
    const id = btn.dataset.sectionToggle;
    const section = document.getElementById(`section-${id}`);
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    const label = sectionLabel(id);
    btn.setAttribute('aria-expanded', String(!expanded));
    btn.setAttribute('aria-label', `${!expanded ? 'Collapse' : 'Expand'} ${label}`);
    btn.innerHTML = !expanded ? COLLAPSE_SQ : EXPAND_SQ;
    section?.classList.toggle('explorer__section--collapsed', expanded);
    const anyExpanded = [...content.querySelectorAll('[data-section-toggle]')]
      .some((toggle) => toggle.getAttribute('aria-expanded') === 'true');
    allExpanded = anyExpanded;
    updateExpandAllToggle(anyExpanded);
  });

  const renderFolderView = () => {
    if (!folderView) return;
    const sections = getDisplaySections();
    currentSections = sections;
    allExpanded = sections.some(sectionHasExpandedBranch);
    const hideExpandAll = viewBySelected === 'classified';
    const body = sections.length
      ? sectionsHostHtml(sections)
      : `<div class="explorer__empty" id="explorerSections">
           <p class="explorer__empty-text">${favouritesOnly ? 'No favourite views.' : 'No views found.'}</p>
         </div>`;
    folderView.innerHTML = `
      <div class="explorer__folder-sticky">
        ${expandAllRowHtml(hideExpandAll, allExpanded)}
      </div>
      <div class="explorer__folder-scroll" id="explorerFolderScroll">
        ${body}
      </div>`;
    bindExpandAll();
  };

  const renderListView = () => {
    if (!listView) return;
    listView.innerHTML = listViewHtml(viewBySelected, getDisplaySections());
  };

  const refreshExplorerViews = () => {
    renderFolderView();
    renderListView();
    setViewMode(currentViewMode);
    syncFavFilterBtn();
  };

  /* View mode — list table vs folder / view-by card grid */
  function setViewMode(view) {
    currentViewMode = view;
    const page = document.getElementById('explorerPage');
    document.querySelectorAll('.explorer__view-group .explorer__view-btn').forEach((b) => {
      const active = b.dataset.view === view;
      b.classList.toggle('explorer__view-btn--active', active);
      b.setAttribute('aria-pressed', String(active));
    });

    const isList = view === 'list';
    if (isList) renderListView();
    listView?.classList.toggle('explorer__list-view--hidden', !isList);
    folderView?.classList.toggle('explorer__folder-view--hidden', isList);
    content.classList.toggle('explorer__content--list', isList);
    content.classList.toggle('explorer__content--folder', !isList);
    page?.classList.toggle('explorer--view-list', isList);
    page?.classList.toggle('explorer--fav-filter', favouritesOnly);

    if (!isList) {
      content.querySelectorAll('.explorer__grid').forEach((grid) => {
        grid.classList.remove('explorer__grid--list');
      });
    }
  }

  const filterBtn = document.getElementById('explorerFilter');
  const filterBarHost = document.getElementById('explorerFilterBar');
  let appliedFilters = [];
  let filterPaneOpen = false;

  const syncFilterBtnActive = () => {
    const active = filterPaneOpen || appliedFilters.length > 0;
    filterBtn?.classList.toggle('is-active', active);
  };

  const renderAppliedFilters = (groups = appliedFilters) => {
    appliedFilters = groups;
    const show = viewBySelected === 'classified' && groups.length > 0;
    if (!filterBarHost) return;
    filterBarHost.innerHTML = show ? filterBarMarkup(groups) : '';
    filterBarHost.hidden = !show;
    filterBarHost.classList.toggle('explorer__filter-bar-host--hidden', !show);
    syncFilterBtnActive();
  };

  const filterPane = createFilterPane({
    host: document.getElementById('explorerFilterHost'),
    id: 'explorerFilterPane',
    onApply: (selection) => {
      renderAppliedFilters(selection);
    },
    onOpenChange: (open) => {
      filterPaneOpen = open;
      if (open) {
        shareViewPane?.close();
        sharedDetailsPane?.close();
        moreInfoPane?.close();
      }
      filterBtn?.setAttribute('aria-expanded', String(open));
      document.getElementById('explorerPage')
        ?.classList.toggle('explorer--filter-open', open);
      syncFilterBtnActive();
    },
  });

  const closeOtherRightPanes = (except) => {
    if (except !== 'filter' && filterPane.isOpen()) filterPane.close();
    if (except !== 'share' && shareViewPane?.isOpen()) shareViewPane.close();
    if (except !== 'shared' && sharedDetailsPane?.isOpen()) sharedDetailsPane.close();
    if (except !== 'moreInfo' && moreInfoPane?.isOpen()) moreInfoPane.close();
    if (except !== 'dependency' && dependencyDetailsPane?.isOpen()) dependencyDetailsPane.close();
    if (except !== 'manageShare' && manageShareDetailsPane?.isOpen()) manageShareDetailsPane.close();
    if (except !== 'publicViews' && publicViewsPane?.isOpen()) publicViewsPane.close();
  };

  const shareViewPane = createShareViewPane({
    host: document.getElementById('explorerFilterHost'),
    id: 'explorerShareViewPane',
    onShare: () => {
      showNotification({
        variant: 'success',
        text: 'View shared successfully.',
      });
    },
    onExistingDetails: () => {
      openSharedDetailsPane(renameContextEl);
    },
    onOpenChange: (open) => {
      if (open) closeOtherRightPanes('share');
      document.getElementById('explorerPage')
        ?.classList.toggle('explorer--share-open', open);
    },
  });

  const sharedDetailsPane = createSharedDetailsPane({
    host: document.getElementById('explorerFilterHost'),
    id: 'explorerSharedDetailsPane',
    onOpenChange: (open) => {
      if (open) closeOtherRightPanes('shared');
      document.getElementById('explorerPage')
        ?.classList.toggle('explorer--shared-details-open', open);
    },
  });

  const manageShareDetailsPane = createManageShareDetailsPane({
    host: document.getElementById('explorerFilterHost'),
    id: 'explorerManageShareDetailsPane',
    onOpenChange: (open) => {
      if (open) closeOtherRightPanes('manageShare');
      document.getElementById('explorerPage')
        ?.classList.toggle('explorer--manage-share-open', open);
    },
  });

  const openManageShareDetailsPane = () => {
    closeOtherRightPanes('manageShare');
    manageShareDetailsPane.reset();
    requestAnimationFrame(() => manageShareDetailsPane.open());
  };

  const publicViewsPane = createPublicViewsPane({
    host: document.getElementById('explorerFilterHost'),
    id: 'explorerPublicViewsPane',
    onOpenChange: (open) => {
      if (open) closeOtherRightPanes('publicViews');
      document.getElementById('explorerPage')
        ?.classList.toggle('explorer--public-views-open', open);
    },
  });

  const openPublicViewsPane = () => {
    closeOtherRightPanes('publicViews');
    publicViewsPane.reset();
    requestAnimationFrame(() => publicViewsPane.open());
  };

  const openShareViewPane = () => {
    const viewTitle = renameContextEl?.dataset?.viewTitle
      || renameContextEl?.querySelector('.za-card__title, .za-table__title')?.textContent?.trim()
      || 'Timesheets Dashboard';
    closeOtherRightPanes('share');
    shareViewPane.setInviteContext({
      viewTitle,
      workspaceName: WORKSPACE.name || 'Zoho Projects_BI_Analytics',
    });
    shareViewPane.reset();
    requestAnimationFrame(() => shareViewPane.open());
  };

  const openSharedDetailsPane = (ctx) => {
    if (ctx) renameContextEl = ctx;
    const title = renameContextEl?.dataset?.viewTitle
      || renameContextEl?.querySelector('.za-card__title, .za-table__title')?.textContent?.trim()
      || 'Milestones Dashboard';
    closeOtherRightPanes('shared');
    sharedDetailsPane.reset();
    sharedDetailsPane.setViewTitle(title);
    requestAnimationFrame(() => sharedDetailsPane.open());
  };

  const moreInfoPane = createMoreInfoPane({
    host: document.getElementById('explorerFilterHost'),
    id: 'explorerMoreInfoPane',
    onShare: () => {
      moreInfoPane.close();
      openShareViewPane();
    },
    onPublish: () => {
      showNotification({
        variant: 'success',
        text: 'Publish flow coming soon.',
      });
    },
    onDependencyDetails: () => {
      openDependencyDetailsPane(renameContextEl);
    },
    onOpenChange: (open) => {
      if (open) closeOtherRightPanes('moreInfo');
      document.getElementById('explorerPage')
        ?.classList.toggle('explorer--more-info-open', open);
    },
  });

  const dependencyDetailsPane = createDependencyDetailsPane({
    host: document.getElementById('explorerFilterHost'),
    id: 'explorerDependencyDetailsPane',
    onOpenChange: (open) => {
      if (open) closeOtherRightPanes('dependency');
      document.getElementById('explorerPage')
        ?.classList.toggle('explorer--dependency-open', open);
    },
  });

  function openDependencyDetailsPane(ctx) {
    if (ctx) renameContextEl = ctx;
    const title = renameContextEl?.dataset?.viewTitle
      || renameContextEl?.querySelector('.za-card__title, .za-table__title')?.textContent?.trim()
      || 'Derived Task Details';
    closeOtherRightPanes('dependency');
    dependencyDetailsPane.setContext({ viewTitle: title });
    dependencyDetailsPane.reset();
    requestAnimationFrame(() => dependencyDetailsPane.open());
  }

  const openMoreInfoPane = (ctx) => {
    if (ctx) renameContextEl = ctx;
    const title = renameContextEl?.dataset?.viewTitle
      || renameContextEl?.querySelector('.za-card__title, .za-table__title')?.textContent?.trim()
      || 'Untitled view';
    const description = renameContextEl?.dataset?.viewDesc
      || (() => {
        const d = renameContextEl?.querySelector('.explorer__list-desc')?.textContent?.trim();
        return !d || d === '–' ? '' : d;
      })()
      || '';
    const modifiedOn = renameContextEl?.querySelector('.za-card__meta, .explorer__list-modified')
      ?.textContent?.trim()
      || '18 days ago';
    closeOtherRightPanes('moreInfo');
    moreInfoPane.setDetails({
      title,
      description,
      tags: '',
      createdOn: '19 Dec 2025',
      createdBy: 'Jude Martin Antony Doss',
      modifiedOn: modifiedOn.replace(/^Last Modified\s+/i, '') || modifiedOn,
      modifiedBy: 'Jude Martin Antony Doss',
      url: `https://analytics.zoho.in/open-view/${encodeURIComponent(title.toLowerCase().replace(/\s+/g, '-'))}`,
    });
    requestAnimationFrame(() => moreInfoPane.open());
  };

  const newFolderBtn = document.getElementById('explorerNewFolder');
  const sortBtn = document.getElementById('explorerSort');
  const categoriesBtn = document.getElementById('explorerCategories');

  /** Working order / visibility for Classified categories */
  let classifiedCategories = CLASSIFIED_SECTIONS.map((s) => ({
    id: s.id,
    label: s.label,
    visible: true,
  }));

  const classifiedSectionsForView = () =>
    classifiedCategories
      .filter((c) => c.visible)
      .map((c) => CLASSIFIED_BY_ID[c.id])
      .filter(Boolean);

  const syncToolbarForViewBy = (id = viewBySelected) => {
    const isFolder = id === 'folder';
    const isClassified = id === 'classified';

    newFolderBtn?.classList.toggle('explorer__new-folder-btn--hidden', !isFolder);
    sortBtn?.classList.toggle('explorer__sort-btn--hidden', isClassified);
    categoriesBtn?.classList.toggle('explorer__categories-btn--hidden', !isClassified);
    filterBtn?.classList.toggle('explorer__filter-btn--hidden', !isClassified);

    if (!isClassified) {
      filterPane.close();
      if (filterBarHost) {
        filterBarHost.hidden = true;
        filterBarHost.classList.add('explorer__filter-bar-host--hidden');
        filterBarHost.innerHTML = '';
      }
      return;
    }
    renderAppliedFilters(appliedFilters);
  };

  filterBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    filterPane.toggle();
  });

  filterBarHost?.addEventListener('click', (e) => {
    const clearBtn = e.target.closest('[data-filter-clear]');
    if (clearBtn) {
      filterPane.clearSelection();
      renderAppliedFilters([]);
      return;
    }

    const removeBtn = e.target.closest('[data-filter-remove]');
    if (!removeBtn) return;
    const key = removeBtn.dataset.filterKey;
    const valueId = removeBtn.dataset.filterValue;
    filterPane.removeValue(key, valueId);
    renderAppliedFilters(filterPane.getSelection());
  });

  const setViewBy = (id) => {
    viewBySelected = id;
    content.dataset.viewBy = id;
    refreshExplorerViews();
    syncToolbarForViewBy(id);
  };

  /* Show/Hide/Reorder Categories — Classified View only (anchored to toolbar btn) */
  const categoriesDialog = createDialog({
    title: 'Show/Hide/Reorder Categories',
    showDescription: false,
    width: '360px',
    height: 'auto',
    anchored: true,
    cls: 'za-dialog--hug explorer-cat-dialog',
    body: categoryListHtml(classifiedCategories),
    actions: [
      {
        label: 'Cancel',
        primary: false,
        onClick: ({ close }) => close(),
      },
      {
        label: 'OK',
        primary: true,
        onClick: ({ close, dialogEl }) => {
          const next = readCategoryListState(dialogEl?.querySelector('#explorerCatList'));
          if (next.length) classifiedCategories = next;
          if (viewBySelected === 'classified') setViewBy('classified');
          close();
        },
      },
    ],
    onOpenChange: (open) => {
      categoriesBtn?.setAttribute('aria-expanded', String(open));
      if (!open) return;
      const list = categoriesDialog.dialogEl?.querySelector('#explorerCatList');
      if (list) {
        list.innerHTML = classifiedCategories.map((cat) => categoryRowHtml(cat)).join('');
        bindCategoryListDrag(list);
      }
      /* Reposition after list content settles (height may change) */
      requestAnimationFrame(() => categoriesDialog.reposition());
    },
  });

  categoriesBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    categoriesDialog.open(e.currentTarget);
  });

  /* Share → Share to Support alert + success toast */
  const shareSupportAlert = createAlertDialog({
    title: 'Alert Message',
    description:
      "This action will grant 'Workspace Admin' privileges to the Zoho Analytics Support Team for the selected number of days.",
    bodyHtml: `
      <div class="za-alert__field">
        <label class="za-alert__field-label" for="shareSupportDays">Access Validity (Days)</label>
        ${stepperField({
          id: 'shareSupportDays',
          name: 'accessValidityDays',
          label: 'Access Validity (Days)',
          value: '15',
          min: 1,
          max: 365,
          step: 1,
        })}
      </div>
      <p class="za-alert__desc">Are you sure you want to continue?</p>
    `,
    actions: [
      {
        id: 'no',
        label: 'No',
        primary: false,
        onClick: ({ close }) => close(),
      },
      {
        id: 'yes',
        label: 'Yes',
        primary: true,
        onClick: ({ close }) => {
          close();
          showNotification({
            variant: 'success',
            text: 'Your workspace has been successfully shared with Workspace Admin privilege to Zoho Analytics Support team!',
          });
        },
      },
    ],
  });
  initSteppers(shareSupportAlert.el);

  /* Share menu */
  const shareBtn = document.getElementById('explorerShare');
  const shareMenu = createDropdownMenu(
    [
      { label: 'Share Views',            disabled: true },
      { label: 'Make Views Public',      disabled: true },
      'divider',
      { label: 'Email',                  disabled: true, arrow: true },
      'divider',
      { label: 'Edit Shared Details',    disabled: true },
      'divider',
      {
        label: 'Shared Details by Users',
        onClick: () => openManageShareDetailsPane(),
      },
      {
        label: 'Public Views',
        onClick: () => openPublicViewsPane(),
      },
      'divider',
      {
        label: 'Manage Groups',
        onClick: () => { location.hash = '#/settings/groups'; },
      },
      {
        label: 'Manage Workspace Admins',
        onClick: () => { location.hash = '#/settings/groups'; },
      },
      'divider',
      {
        label: 'Share to Support',
        link: true,
        onClick: () => {
          /* Open after the menu click finishes so the same event
             does not immediately dismiss the alert backdrop. */
          requestAnimationFrame(() => {
            const days = shareSupportAlert.el.querySelector('#shareSupportDays');
            if (days) days.value = '15';
            shareSupportAlert.open();
          });
        },
      },
    ],
    {
      inset: true,
      align: 'start',
      onOpenChange: (open) => {
        shareBtn?.setAttribute('aria-expanded', String(open));
      },
    },
  );

  shareBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    shareMenu.toggle(e.currentTarget);
  });

  /* View mode (list table / card folder layouts) */
  document.querySelectorAll('.explorer__view-group .explorer__view-btn').forEach((btn) => {
    btn.addEventListener('click', () => setViewMode(btn.dataset.view));
  });
  setViewMode('card');

  /* View by menu (Folder / Related Views / Types / Classified View) */
  const viewByBtn = document.getElementById('explorerViewBy');
  const VIEW_BY_OPTIONS = [
    { id: 'folder',     label: 'Folder',          iconId: 'ZR-viewByFolderIcon' },
    { id: 'related',    label: 'Related Views',   iconId: 'ZR-viewByRVIcon' },
    { id: 'types',      label: 'Types',           iconId: 'ZR-viewByTypesIcon' },
    { id: 'classified', label: 'Classified View', iconId: 'ZA-classifiedView' },
  ];

  const viewByMenu = createDropdownMenu(
    VIEW_BY_OPTIONS.map((opt, i) => ({
      label: opt.label,
      iconId: opt.iconId,
      selected: opt.id === viewBySelected,
      onClick: () => {
        viewByMenu.setSelected(i);
        setViewBy(opt.id);
        if (viewByBtn) {
          viewByBtn.innerHTML = icon(opt.iconId, { size: 16 });
          viewByBtn.setAttribute('aria-label', `View by ${opt.label}`);
          viewByBtn.title = `View by ${opt.label}`;
          viewByBtn.setAttribute('data-tooltip', `View by ${opt.label}`);
        }
      },
    })),
    {
      inset: true,
      onOpenChange: (open) => {
        viewByBtn?.setAttribute('aria-expanded', String(open));
      },
    },
  );

  viewByBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    viewByMenu.toggle(e.currentTarget);
  });

  /* Related section overflow menu */
  const sectionMoreMenu = createDropdownMenu(
    [
      { label: 'Open', onClick: () => {} },
      { label: 'Rename', onClick: () => {} },
      'divider',
      { label: 'More Info', onClick: () => {} },
    ],
    { inset: true, width: 180 },
  );

  /* Sort menu */
  const SORT_SECTIONS = [
    { key: 'name',     heading: 'Sort by View Name' },
    { key: 'desc',     heading: 'Sort by Description' },
    { key: 'modified', heading: 'Sort by Modified Time' },
  ];
  let sortSelected = 'name:asc';

  const sortMenuItems = [];
  SORT_SECTIONS.forEach((section) => {
    sortMenuItems.push({ heading: section.heading });
    ['asc', 'desc'].forEach((dir) => {
      const id = `${section.key}:${dir}`;
      sortMenuItems.push({
        label: dir === 'asc' ? 'Ascending' : 'Descending',
        selected: id === sortSelected,
        onClick: () => { sortSelected = id; },
      });
    });
  });

  const sortMenu = createDropdownMenu(sortMenuItems, {
    inset: true,
    onOpenChange: (open) => {
      sortBtn?.setAttribute('aria-expanded', String(open));
    },
  });

  sortBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    sortMenu.toggle(e.currentTarget);
  });

  /* Tags popup */
  const tagsMenu = createPopupMenu({
    heading: 'Filter by Tag',
    showSearch: true,
    searchPlaceholder: 'Search tags...',
    inset: true,
    items: [
      { id: 'dashboards', label: 'Dashboards',         checked: true },
      { id: 'visits',     label: 'Visits & Events',    checked: true },
      { id: 'visitors',   label: 'Visitors',           checked: false },
      { id: 'convos',     label: 'Conversations',      checked: false },
      { id: 'shared',     label: 'Shared with me',     checked: false },
    ],
    onApply: (ids) => console.log('Tags applied:', ids),
  });

  document.querySelector('.explorer__tags-btn')
    ?.addEventListener('click', (e) => tagsMenu.toggle(e.currentTarget));

  /* Rename View dialog — Card / List More → Rename / Tag */
  let renameContextEl = null;
  let renameDialog = null;

  const viewTitleFromEl = (ctx) =>
    ctx?.dataset?.viewTitle
    || ctx?.querySelector('.za-card__title, .za-table__title')?.textContent?.trim()
    || '';

  const viewDescFromEl = (ctx) =>
    ctx?.dataset?.viewDesc
    || (() => {
      const d = ctx?.querySelector('.explorer__list-desc')?.textContent?.trim();
      return !d || d === '–' ? '' : d;
    })()
    || '';

  const fillRenameForm = (ctx) => {
    const root = renameDialog?.el || document;
    const title = viewTitleFromEl(ctx);
    const desc = viewDescFromEl(ctx);
    const nameInput = root.querySelector('#explorerRenameName');
    const descInput = root.querySelector('#explorerRenameDesc');
    const systemTag = root.querySelector('#explorerRenameSystemTag');
    if (nameInput) nameInput.value = title;
    if (descInput) descInput.value = desc;
    if (systemTag) systemTag.value = '';
  };

  const applyRenameForm = () => {
    const root = renameDialog?.el || document;
    const name = root.querySelector('#explorerRenameName')?.value?.trim() || '';
    const desc = root.querySelector('#explorerRenameDesc')?.value?.trim() || '';
    if (!renameContextEl || !name) return;

    renameContextEl.dataset.viewTitle = name;
    renameContextEl.dataset.viewDesc = desc;

    const titleEl = renameContextEl.querySelector('.za-card__title, .za-table__title');
    if (titleEl) {
      titleEl.textContent = name;
      titleEl.setAttribute('data-tooltip', name);
    }
    const descEl = renameContextEl.querySelector('.explorer__list-desc');
    if (descEl) {
      const text = desc || '–';
      descEl.textContent = text;
      descEl.setAttribute('data-tooltip', text);
    }
  };

  renameDialog = createDialog({
    title: 'Rename View',
    showDescription: false,
    width: '480px',
    height: 'auto',
    cls: 'za-dialog--hug explorer-rename-dialog',
    body: renameViewFormHtml(),
    actions: [
      {
        label: 'Cancel',
        primary: false,
        onClick: ({ close }) => close(),
      },
      {
        label: 'OK',
        primary: true,
        onClick: ({ close }) => {
          applyRenameForm();
          close();
        },
      },
    ],
    onOpenChange: (open) => {
      if (!open) return;
      fillRenameForm(renameContextEl);
      requestAnimationFrame(() => {
        const nameInput = renameDialog?.el?.querySelector('#explorerRenameName');
        if (!nameInput) return;
        /* Re-apply in case focus/open timing cleared the field. */
        fillRenameForm(renameContextEl);
        nameInput.focus();
        nameInput.select?.();
      });
    },
  });

  renameDialog.dialogEl?.addEventListener('click', (e) => {
    const addTags = e.target.closest('.explorer-rename-form__add-tags');
    if (!addTags) return;
    e.preventDefault();
    e.stopPropagation();
    tagsMenu.toggle(addTags);
  });

  const openRenameDialog = (ctx) => {
    renameContextEl = ctx || renameContextEl || null;
    fillRenameForm(renameContextEl);
    /* Open after the menu click finishes so the same event
       does not immediately dismiss the dialog backdrop. */
    requestAnimationFrame(() => {
      fillRenameForm(renameContextEl);
      renameDialog.open();
    });
  };

  const viewTitleFromContext = (ctx) =>
    ctx?.dataset?.viewTitle
    || ctx?.querySelector('.za-card__title, .za-table__title')?.textContent?.trim()
    || 'this view';

  const deleteAlert = createAlertDialog({
    title: 'Alert Message',
    description: "Are you sure you want to delete 'this view'?",
    actions: [
      {
        id: 'cancel',
        label: 'Cancel',
        primary: false,
        onClick: ({ close }) => close(),
      },
      {
        id: 'delete',
        label: 'Delete',
        danger: true,
        onClick: ({ close }) => {
          renameContextEl?.remove();
          renameContextEl = null;
          close();
          showNotification({
            variant: 'success',
            text: 'View deleted successfully.',
          });
        },
      },
    ],
  });

  const openDeleteAlert = (ctx) => {
    renameContextEl = ctx || renameContextEl;
    const title = viewTitleFromContext(renameContextEl);
    const descEl = deleteAlert.alertEl?.querySelector('.za-alert__desc');
    if (descEl) {
      descEl.textContent = `Are you sure you want to delete '${title}'?`;
    }
    requestAnimationFrame(() => deleteAlert.open());
  };

  /* Card more menu — DS Pop up Menu (Data / Line) + Move to Folder flyout */
  const moveToFolderItems = SECTIONS.map((section) => ({
    id: section.id,
    label: section.label,
    iconId: 'ZR-viewByFolderIcon',
    onClick: () => console.log('Move to folder:', section.id),
  }));

  const cardMenu = createDropdownMenu(
    [
      { label: 'Open', onClick: () => {} },
      { label: 'Edit', onClick: () => {} },
      {
        label: 'Rename / Tag',
        onClick: () => openRenameDialog(renameContextEl),
      },
      {
        label: 'Delete',
        danger: true,
        onClick: () => openDeleteAlert(renameContextEl),
      },
      'divider',
      { label: 'Share this View', onClick: () => openShareViewPane() },
      {
        label: 'Edit Shared Details',
        onClick: () => openSharedDetailsPane(renameContextEl),
      },
      'divider',
      {
        label: 'Dependency Details',
        onClick: () => openDependencyDetailsPane(renameContextEl),
      },
      {
        label: 'More Info',
        onClick: () => openMoreInfoPane(renameContextEl),
      },
      {
        label: 'Move to Folder',
        arrow: true,
        submenu: {
          showSearch: true,
          searchPlaceholder: 'Search',
          width: 240,
          items: moveToFolderItems,
        },
      },
    ],
    { inset: true },
  );

  content.addEventListener('click', (e) => {
    const openView = (host) => {
      const title = host?.dataset?.viewTitle || '';
      if (!title) return false;

      const route = resolveViewRoute({
        href: host.dataset.href || '',
        thumb: host.dataset.thumb || '',
        type: host.dataset.type || '',
        title,
      });

      openViewTab({ route, label: title, navigate: true });
      return true;
    };

    const card = e.target.closest('[data-card]');
    if (card && !e.target.closest('.za-card__actions, .za-card__check, .za-card__fav, .za-card__more')) {
      if (openView(card)) return;
    }

    const listRow = e.target.closest('[data-list-row]');
    if (
      listRow
      && !listRow.classList.contains('explorer__list-row--parent')
      && !e.target.closest('.explorer__list-check, .explorer__list-fav, .explorer__list-more, .explorer__list-info')
    ) {
      if (openView(listRow)) return;
    }

    const sectionMoreBtn = e.target.closest('[data-section-more]');
    if (sectionMoreBtn) {
      e.stopPropagation();
      sectionMoreMenu.toggle(sectionMoreBtn);
      return;
    }

    const moreBtn = e.target.closest('.za-card__more, .explorer__list-more');
    if (moreBtn) {
      e.stopPropagation();
      renameContextEl = moreBtn.closest('[data-card], [data-list-row]');
      cardMenu.toggle(moreBtn);
      return;
    }

    const favBtn = e.target.closest('.za-card__fav, .explorer__list-fav');
    if (favBtn) {
      e.stopPropagation();
      const host = favBtn.closest('[data-card], [data-list-row]');
      const title = host?.dataset?.viewTitle
        || host?.querySelector('.za-card__title, .za-table__title')?.textContent?.trim()
        || '';
      const on = !favBtn.classList.contains('is-selected');
      favBtn.classList.toggle('is-selected', on);
      favBtn.setAttribute('aria-pressed', String(on));
      const tip = on ? 'Unfavourite' : 'Favourite';
      favBtn.setAttribute('aria-label', tip);
      favBtn.setAttribute('data-tooltip', tip);
      if (title) {
        if (on) favourites.add(title);
        else favourites.delete(title);
      }
      if (favouritesOnly) refreshExplorerViews();
      return;
    }

    if (e.target.closest('.za-card__check')) {
      e.target.closest('.za-card')?.classList.toggle('is-selected');
      syncSelectAllState();
      return;
    }
    const listCheck = e.target.closest('.explorer__list-check .za-checkbox__input');
    if (listCheck) {
      listCheck.closest('[data-list-row]')?.classList.toggle('is-selected', listCheck.checked);
      syncSelectAllState();
    }
  });

  /* Create New Folder dialog — anchored near the New Folder button */
  const backdrop = document.querySelector('[data-explorer-folder-backdrop]');
  const folderDialogEl = backdrop?.querySelector('.za-dialog--anchored');
  const folderForm = document.getElementById('explorerFolderForm');

  const positionFolderDialog = (anchor) => {
    if (!folderDialogEl || !anchor) return;
    const gap = 8;
    const pad = 8;
    const r = anchor.getBoundingClientRect();
    const dw = folderDialogEl.offsetWidth || 480;
    const dh = folderDialogEl.offsetHeight || 400;

    /* Prefer below the button, right-aligned to its edge */
    let left = r.right - dw;
    let top = r.bottom + gap;

    if (left < pad) left = pad;
    if (left + dw > window.innerWidth - pad) {
      left = Math.max(pad, window.innerWidth - dw - pad);
    }

    if (top + dh > window.innerHeight - pad) {
      top = r.top - dh - gap;
    }
    if (top < pad) top = pad;

    folderDialogEl.style.left = `${Math.round(left)}px`;
    folderDialogEl.style.top = `${Math.round(top)}px`;
  };

  const openFolderDialog = () => {
    if (!backdrop || !newFolderBtn) return;
    folderForm?.reset();
    const parent = document.getElementById('explorerFolderParent');
    if (parent) parent.value = '/';
    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      positionFolderDialog(newFolderBtn);
      document.getElementById('explorerFolderName')?.focus();
    });
  };

  const closeFolderDialog = () => {
    if (!backdrop) return;
    backdrop.hidden = true;
    document.body.style.overflow = '';
  };

  newFolderBtn?.addEventListener('click', openFolderDialog);

  window.addEventListener('resize', () => {
    if (backdrop && !backdrop.hidden) positionFolderDialog(newFolderBtn);
  });

  backdrop?.querySelectorAll('[data-explorer-folder-close]').forEach((btn) => {
    btn.addEventListener('click', closeFolderDialog);
  });

  backdrop?.addEventListener('click', (event) => {
    if (event.target === backdrop) closeFolderDialog();
  });

  backdrop?.querySelector('[data-explorer-folder-ok]')?.addEventListener('click', () => {
    closeFolderDialog();
  });

  folderForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    closeFolderDialog();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (backdrop && !backdrop.hidden) {
      closeFolderDialog();
      return;
    }
    if (filterPane.isOpen()) filterPane.close();
  });

  favFilterBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    favouritesOnly = !favouritesOnly;
    refreshExplorerViews();
  });

  syncToolbarForViewBy(viewBySelected);
  refreshExplorerViews();

  const applyReportsPanelDeeplink = () => {
    const viewBy = sessionStorage.getItem('explorer-view-by');
    const sectionId = sessionStorage.getItem('explorer-type-section');
    if (viewBy) sessionStorage.removeItem('explorer-view-by');
    if (sectionId) sessionStorage.removeItem('explorer-type-section');

    if (viewBy === 'types') setViewBy('types');

    if (sectionId) {
      requestAnimationFrame(() => {
        const section = document.getElementById(`section-${sectionId}`);
        const toggle = content.querySelector(`[data-section-toggle="${sectionId}"]`);
        if (toggle?.getAttribute('aria-expanded') === 'false') toggle.click();
        section?.scrollIntoView({ block: 'start', behavior: 'smooth' });
      });
    }
  };

  applyReportsPanelDeeplink();
}
