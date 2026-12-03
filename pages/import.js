/* ============================================================
   import.js — Import Your Data chooser
   Figma: Import Revamp → 1:32443
   ============================================================ */

import { icon } from '../js/icons.js';
import { searchField } from '../js/components/input.js';

const CATEGORIES = [
  { id: 'all', label: 'All', section: 'primary' },
  { id: 'popular', label: 'Most Popular', section: 'primary' },
  { id: 'recent', label: 'Recently Added', section: 'primary' },
  { id: 'files', label: 'Files & Feeds', section: 'list' },
  { id: 'cloud', label: 'Cloud Storage/Drive', section: 'list' },
  { id: 'databases', label: 'Databases & Datalakes', section: 'list' },
  { id: 'streaming', label: 'Streaming Data', section: 'list' },
  { id: 'zoho', label: 'Zoho Apps', section: 'list' },
  { id: 'sales', label: 'Sales/CRM', section: 'list' },
  { id: 'marketing', label: 'Marketing', section: 'list' },
  { id: 'finance', label: 'Finance', section: 'list' },
  { id: 'hr', label: 'Human Resources', section: 'list' },
];

/** @typedef {'beta'|'early'|'deprecated'} Badge */

/**
 * @type {{ id: string, name: string, categories: string[], badge?: Badge, iconId?: string, img?: string }[]}
 */
const CONNECTORS = [
  { id: 'files', name: 'Files', categories: ['all', 'popular', 'files'], iconId: 'logo-files' },
  { id: 'feeds', name: 'Feeds/URLs', categories: ['all', 'popular', 'files'], iconId: 'logo-feeds' },
  { id: 'cloud', name: 'Cloud Storage/Drive', categories: ['all', 'popular', 'cloud', 'recent'], badge: 'beta', iconId: 'logo-cloud_Storage' },
  { id: 'databases', name: 'Databases & Datalakes', categories: ['all', 'popular', 'databases'], iconId: 'logo-databases' },
  { id: 'workspace', name: 'Zoho Analytics Workspace', categories: ['all', 'zoho', 'popular'], iconId: 'logo-importfromWorkspace' },
  { id: 'elasticsearch', name: 'Elasticsearch', categories: ['all', 'databases'], badge: 'deprecated', iconId: 'logo-elasticSearch' },
  { id: 'streaming', name: 'Streaming Data', categories: ['all', 'streaming', 'recent'], badge: 'beta', iconId: 'logo-streamingData' },
  { id: 'zcrm', name: 'Zoho CRM', categories: ['all', 'zoho', 'sales'], badge: 'deprecated', iconId: 'logo-ZCRM' },
  { id: 'salesiq', name: 'Zoho SalesIQ', categories: ['all', 'zoho', 'sales', 'recent'], badge: 'beta', iconId: 'logo-salesiq' },
  { id: 'salesforce', name: 'Salesforce', categories: ['all', 'popular', 'sales'], iconId: 'logo-SalesforceCRM' },
  { id: 'bigin', name: 'Bigin', categories: ['all', 'zoho', 'sales', 'recent'], badge: 'early', iconId: 'logo-zBigin' },
  { id: 'dynamics', name: 'MS Dynamics', categories: ['all', 'sales', 'recent'], badge: 'beta', iconId: 'logo-microsoftdynamic' },
  { id: 'ga4', name: 'Google Analytics 4', categories: ['all', 'marketing', 'popular'], iconId: 'logo-googleAnalytics' },
  { id: 'gads', name: 'Google Ads', categories: ['all', 'marketing', 'popular'], iconId: 'logo-googleAds' },
  { id: 'fbads', name: 'Facebook Ads', categories: ['all', 'marketing'], img: 'images/import/facebook-ads.svg' },
  { id: 'fbpages', name: 'Facebook Pages', categories: ['all', 'marketing'], iconId: 'logo-Facebook' },
  { id: 'campaigns', name: 'Campaigns', categories: ['all', 'zoho', 'marketing'], iconId: 'logo-ZCampaigns' },
  { id: 'lipages', name: 'LinkedIn Pages', categories: ['all', 'marketing'], iconId: 'logo-linkedin' },
  { id: 'xanalytics', name: 'X Analytics', categories: ['all', 'marketing'], iconId: 'logo-Twitter' },
  { id: 'fbcomp', name: 'Facebook Competitive Analytics', categories: ['all', 'marketing', 'recent'], badge: 'early', iconId: 'logo-Facebook' },
  { id: 'liads', name: 'LinkedIn Ads', categories: ['all', 'marketing'], img: 'images/import/linkedin-ads.svg' },
  { id: 'gsc', name: 'Google Search Console', categories: ['all', 'marketing'], img: 'images/import/google-search-console.svg' },
  { id: 'mailchimp', name: 'Intuit Mailchimp', categories: ['all', 'marketing'], badge: 'deprecated', iconId: 'logo-mailchimp' },
  { id: 'xcomp', name: 'X Competitive Analytics', categories: ['all', 'marketing', 'recent'], badge: 'beta', iconId: 'logo-Twitter' },
  { id: 'msads', name: 'Microsoft Advertising', categories: ['all', 'marketing'], badge: 'deprecated', iconId: 'logo-microsoftAdvertising' },
  { id: 'semrush', name: 'SEMRUSH', categories: ['all', 'marketing', 'recent'], badge: 'beta', img: 'images/import/semrush.svg' },
  { id: 'eventbrite', name: 'Eventbrite', categories: ['all', 'marketing', 'recent'], badge: 'early', iconId: 'logo-eventbriteLogo' },
  { id: 'hubspot', name: 'HubSpot Marketing', categories: ['all', 'marketing', 'popular'], iconId: 'logo-hubspot' },
  { id: 'klaviyo', name: 'Klaviyo', categories: ['all', 'marketing', 'recent'], badge: 'beta', img: 'images/import/klaviyo.svg' },
  { id: 'igads', name: 'Instagram Ads', categories: ['all', 'marketing', 'recent'], badge: 'early', iconId: 'logo-instagram' },
];

const BADGE_LABEL = {
  beta: 'BETA',
  early: 'Early Access',
  deprecated: 'Deprecated',
};

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

function tileIcon(connector) {
  if (connector.img) {
    return `<img class="imp-tile__img" src="${esc(connector.img)}" alt="" width="56" height="56" draggable="false" />`;
  }
  return `<span class="imp-tile__icon">${icon(connector.iconId, { size: 56, cls: 'za-icon--multicolor' })}</span>`;
}

function tile(connector) {
  const badge = connector.badge
    ? `<span class="imp-badge imp-badge--${connector.badge}">${BADGE_LABEL[connector.badge]}</span>`
    : '';
  return `
    <button type="button" class="imp-tile" data-connector="${esc(connector.id)}">
      ${badge}
      <span class="imp-tile__body">
        ${tileIcon(connector)}
        <span class="imp-tile__name">${esc(connector.name)}</span>
      </span>
    </button>`;
}

function categoryButton(cat, selected) {
  return `
    <button type="button"
            class="imp-cat${selected ? ' is-selected' : ''}"
            data-category="${esc(cat.id)}"
            aria-pressed="${selected ? 'true' : 'false'}">
      ${esc(cat.label)}
    </button>`;
}

function filteredConnectors(categoryId, query) {
  const q = query.trim().toLowerCase();
  return CONNECTORS.filter((c) => {
    const inCat = categoryId === 'all' || c.categories.includes(categoryId);
    const inSearch = !q || c.name.toLowerCase().includes(q);
    return inCat && inSearch;
  });
}

function categoryLabel(categoryId) {
  return CATEGORIES.find((c) => c.id === categoryId)?.label || 'All';
}

export function render() {
  const primary = CATEGORIES.filter((c) => c.section === 'primary');
  const list = CATEGORIES.filter((c) => c.section === 'list');
  const initial = filteredConnectors('all', '');

  return `
    <div class="imp-page" data-node-id="1:32443">
      <header class="imp-header">
        <h1 class="imp-title">Import Your Data</h1>
        <p class="imp-subtitle">Import your data from a wide variety of sources to create insightful reports &amp; dashboards.</p>
      </header>

      <div class="imp-card">
        <aside class="imp-sidebar" aria-label="Category">
          <h2 class="imp-sidebar__label">Category</h2>
          <div class="imp-cats" role="list">
            <div class="imp-cats__group">
              ${primary.map((c) => categoryButton(c, c.id === 'all')).join('')}
            </div>
            <div class="imp-cats__rule" aria-hidden="true"></div>
            <div class="imp-cats__group">
              ${list.map((c) => categoryButton(c, false)).join('')}
            </div>
          </div>
        </aside>

        <div class="imp-main">
          <div class="imp-toolbar">
            <h2 class="imp-toolbar__title" id="impCategoryTitle">All</h2>
            ${searchField({
              placeholder: 'Search',
              label: 'Search connectors',
              name: 'import-search',
              id: 'impSearch',
              cls: 'imp-search',
            })}
          </div>
          <div class="imp-grid" id="impGrid" role="list">
            ${initial.map(tile).join('')}
          </div>
        </div>
      </div>
    </div>`;
}

export function init() {
  const root = document.querySelector('.imp-page');
  if (!root) return;

  const grid = root.querySelector('#impGrid');
  const titleEl = root.querySelector('#impCategoryTitle');
  const searchInput = root.querySelector('#impSearch');
  let categoryId = 'all';
  let query = '';

  const refresh = () => {
    const items = filteredConnectors(categoryId, query);
    if (titleEl) titleEl.textContent = categoryLabel(categoryId);
    if (grid) {
      grid.innerHTML = items.length
        ? items.map(tile).join('')
        : `<p class="imp-empty">No connectors match your search.</p>`;
    }
  };

  root.querySelectorAll('.imp-cat').forEach((btn) => {
    btn.addEventListener('click', () => {
      categoryId = btn.dataset.category || 'all';
      root.querySelectorAll('.imp-cat').forEach((el) => {
        const on = el === btn;
        el.classList.toggle('is-selected', on);
        el.setAttribute('aria-pressed', String(on));
      });
      refresh();
    });
  });

  searchInput?.addEventListener('input', () => {
    query = searchInput.value || '';
    refresh();
  });
}
