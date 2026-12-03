/* ============================================================
   dashboard.js — Dashboard editor
   Empty state (create) · View exported dashboards
   Figma: Dashboard Themes — Phase 2 (2082:8126)
   ============================================================ */

import { icon } from '../js/icons.js';
import { createDropdownMenu } from '../js/components/popup-menu.js';
import { DASHBOARD_CATALOG, DASHBOARD_SESSION_KEY } from '../js/view-routes.js';
import { buildDashboardShareItems } from '../js/pages/analytics-bursting/share-menu.js';
import { openAnalyticsBursting } from '../js/pages/analytics-bursting/pane.js';
import { openManageBursting } from '../js/pages/analytics-bursting/manage-page.js';
import { ensureSeed, schedulesFor } from '../js/pages/analytics-bursting/store.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');

const EMPTY_IMG = 'images/dashboard-editor/empty-state.png';

const TOOL_RAIL = [
  { id: 'reports',  label: 'Reports',  iconId: 'ZR-reports',  size: 18 },
  { id: 'elements', label: 'Elements', iconId: 'ZA-Elements', size: 18 },
  { id: 'widgets',  label: 'Widgets',  iconId: 'ZR-widget',   size: 18 },
];

const TITLE_ACTIONS = [
  { id: 'undo',     label: 'Undo',     iconId: 'ZA-Undo',    size: 16 },
  { id: 'redo',     label: 'Redo',     iconId: 'ZA-Undo',    size: 16, flip: true },
  { id: 'favorite', label: 'Favorite', iconId: 'ZR-fav',     size: 16 },
  { id: 'refresh',  label: 'Refresh',  iconId: 'ZR-refresh', size: 16 },
  { id: 'save',     label: 'Save',     iconId: 'ZA-Save',    size: 16 },
  { id: 'more',     label: 'More',     iconId: 'ZR-more',    size: 16 },
];

function currentViewId() {
  const parts = location.hash.replace(/^#/, '').split('/').filter(Boolean);
  if (parts[0] !== 'dashboards') return null;
  return parts[1] || null;
}

function toolRailItem({ id, label, iconId, size }, active) {
  return `
    <button type="button" class="db-editor__rail-item${active ? ' is-active' : ''}"
            data-rail="${id}" title="${label}" aria-label="${label}"
            aria-pressed="${active}">
      <span class="db-editor__rail-icon">${icon(iconId, { size })}</span>
      <span class="db-editor__rail-label">${label}</span>
    </button>`;
}

function titleAction({ id, label, iconId, size, flip }) {
  return `
    <button type="button" class="db-editor__icon-btn${flip ? ' db-editor__icon-btn--flip' : ''}"
            data-action="${id}" title="${label}" aria-label="${label}">
      ${icon(iconId, { size })}
    </button>`;
}

function canvasEmpty() {
  return `
    <div class="db-editor__filters">
      <div class="db-editor__filters-left">
        ${icon('ZR-dragDrop', { size: 12 })}
        <span class="db-editor__filters-label">User Filters</span>
      </div>
      <div class="db-editor__filters-right">
        <label class="za-checkbox">
          <input type="checkbox" class="za-checkbox__input" checked />
          <span class="za-checkbox__box">
            <svg class="za-checkbox__check" viewBox="0 0 8 8" aria-hidden="true">
              <path d="M1 4L3 6L7 2" stroke="currentColor" stroke-width="1.4"
                    stroke-linecap="round" stroke-linejoin="round" fill="none" />
            </svg>
          </span>
          <span class="za-checkbox__label">Auto Add User Filters</span>
        </label>
        <button type="button" class="db-editor__info-btn" title="About user filters" aria-label="About user filters">
          ${icon('ZA-Info', { size: 16 })}
        </button>
      </div>
    </div>

    <div class="db-editor__empty">
      <img class="db-editor__empty-img"
           src="${EMPTY_IMG}"
           alt="Drag and drop reports here. Video Demo. How to create dashboard? Copy From Existing Dashboard."
           width="401" height="363" draggable="false" />
    </div>`;
}

function canvasView(dashboard) {
  return `
    <div class="db-editor__view">
      <iframe class="db-editor__frame"
              data-db-src="${esc(dashboard.src)}"
              title="${esc(dashboard.title)}"
              loading="lazy"></iframe>
    </div>`;
}

/** Hosted Catalyst / Onselate pages often send X-Frame-Options, so a src
    iframe shows "refused to connect". Fetch the export and paint it via srcdoc. */
async function mountDashboardFrame(root) {
  const frame = root.querySelector('.db-editor__frame[data-db-src]');
  if (!frame) return;
  const url = new URL(frame.dataset.dbSrc, document.baseURI);
  try {
    const res = await fetch(url.href);
    if (!res.ok) throw new Error(String(res.status));
    let html = await res.text();
    const base = url.href.replace(/[^/]*$/, '');
    if (!/<base\s/i.test(html)) {
      html = html.replace(/<head([^>]*)>/i, `<head$1><base href="${esc(base)}">`);
    }
    frame.srcdoc = html;
  } catch {
    frame.src = url.href;
  }
}

function productActions() {
  return `
    <div class="db-editor__edit-actions">
      <button type="button" class="za-btn za-btn--primary">
        <span class="za-btn__label">Edit Design</span>
      </button>
      <button type="button" class="db-editor__square-btn" aria-label="Create New">
        ${icon('ZR-createNew', { size: 16 })}
      </button>
      <button type="button" class="za-btn za-btn--secondary">
        <span class="za-btn__label">Insights</span>
      </button>
      <button type="button" class="za-btn za-btn--secondary db-editor__ask-zia">
        ${icon('ZA-AskZia', { width: 24, height: 16, cls: 'za-icon--multicolor' })}
        <span class="za-btn__label">Ask Zia</span>
      </button>
      <button type="button" class="za-btn za-btn--secondary" id="dbShareBtn"
              aria-haspopup="menu" aria-expanded="false">
        <span class="za-btn__label">Share</span>
      </button>
      <button type="button" class="za-btn za-btn--secondary">
        <span class="za-btn__label">Themes</span>
      </button>
      <button type="button" class="db-editor__square-btn" aria-label="Export">
        ${icon('ZR-export', { size: 16 })}
      </button>
      <button type="button" class="db-editor__square-btn" aria-label="Comment">
        ${icon('ZR-discussion', { size: 16 })}
      </button>
      <button type="button" class="db-editor__square-btn" aria-label="Settings">
        ${icon('ZA-settings', { size: 16 })}
      </button>
    </div>`;
}

function editorActions() {
  return `
    <div class="db-editor__edit-actions">
      <button type="button" class="za-btn za-btn--primary db-editor__view-mode">
        <span class="za-btn__label">View Mode</span>
      </button>
      <button type="button" class="za-btn za-btn--secondary db-editor__ask-zia">
        ${icon('ZA-AskZia', { width: 24, height: 16, cls: 'za-icon--multicolor' })}
        <span class="za-btn__label">Ask Zia</span>
      </button>
      <button type="button" class="db-editor__square-btn" title="Preview devices" aria-label="Preview devices">
        ${icon('ZR-previewIcon1', { size: 16 })}
      </button>
      <button type="button" class="za-btn za-btn--secondary">
        <span class="za-btn__label">Themes</span>
      </button>
      <button type="button" class="db-editor__square-btn" title="Settings" aria-label="Settings">
        ${icon('ZA-settings', { size: 16 })}
      </button>
    </div>`;
}

function editorChrome({ title, canvasHtml, showRail = true, productView = false, dashboardId = '' }) {
  const shellCls = `${showRail ? '' : ' db-editor--view'}${productView ? ' db-editor--product' : ''}`;
  return `
    <div class="db-editor${shellCls}" data-node-id="2082:8126"
         data-dashboard-id="${esc(dashboardId)}" data-dashboard-title="${esc(title)}">
      ${showRail ? `
      <aside class="db-editor__rail" aria-label="Dashboard builder">
        ${TOOL_RAIL.map((item, i) => toolRailItem(item, i === 0)).join('')}
      </aside>` : ''}

      <div class="db-editor__main">
        <header class="db-editor__toolbar">
          <div class="db-editor__toolbar-row">
            <div class="db-editor__title-group">
              <h1 class="db-editor__title">${esc(title)}</h1>
              <div class="db-editor__title-actions" role="group" aria-label="Dashboard actions">
                ${TITLE_ACTIONS.map(titleAction).join('')}
              </div>
            </div>

            ${productView ? productActions() : editorActions()}
          </div>

          <div class="db-editor__tabs">
            <button type="button" class="db-editor__add-tab">
              ${icon('ZR-createNew', { size: 13 })}
              <span>Add Tab</span>
            </button>
          </div>
        </header>

        <div class="db-editor__canvas">
          ${canvasHtml}
        </div>
      </div>
    </div>`;
}

export function render() {
  const viewId = currentViewId();
  const dashboard = viewId ? DASHBOARD_CATALOG[viewId] : null;

  if (dashboard) {
    /* Listed dashboard — product view toolbar, Share → Analytics Bursting */
    return editorChrome({
      title: dashboard.title,
      canvasHtml: dashboard.src ? canvasView(dashboard) : canvasEmpty(),
      showRail: false,
      productView: true,
      dashboardId: viewId,
    });
  }

  if (viewId) {
    const title = sessionStorage.getItem(DASHBOARD_SESSION_KEY) || 'Dashboard';
    return editorChrome({
      title,
      canvasHtml: canvasEmpty(),
      showRail: false,
      productView: true,
      dashboardId: viewId,
    });
  }

  return editorChrome({
    title: 'New Dashboard',
    canvasHtml: canvasEmpty(),
    showRail: true,
  });
}

let shareMenu = null;
let managePage = null;
let shareShowsManage = null;
let onSchedulesChanged = null;

function dashboardContext(root) {
  return {
    id: root.dataset.dashboardId || 'dashboard',
    title: root.dataset.dashboardTitle || 'Dashboard',
  };
}

function mountShareMenu(root) {
  const shareBtn = root.querySelector('#dbShareBtn');
  if (!shareBtn) return;
  const dashboard = dashboardContext(root);
  ensureSeed(dashboard);
  const showManage = schedulesFor(dashboard.id).length > 0;
  if (shareMenu && shareShowsManage === showManage) return;
  shareMenu?.close();
  shareMenu?.el?.remove();
  shareShowsManage = showManage;
  shareMenu = createDropdownMenu(
    buildDashboardShareItems({
      showManage,
      onAnalyticsBursting: () => {
        openAnalyticsBursting(dashboard, shareBtn, { create: true });
      },
      onManageBursting: () => {
        managePage?.close();
        managePage = openManageBursting(root, dashboard, {
          onClose: () => {
            managePage = null;
          },
          onView: (id, restoreEl) => {
            const editor = document.querySelector('.db-editor');
            const ctx = editor ? dashboardContext(editor) : dashboard;
            openAnalyticsBursting(ctx, restoreEl, { viewId: id });
          },
          onEdit: (id, restoreEl) => {
            const editor = document.querySelector('.db-editor');
            const ctx = editor ? dashboardContext(editor) : dashboard;
            openAnalyticsBursting(ctx, restoreEl, { viewId: id, edit: true });
          },
        });
      },
    }),
    {
      inset: true,
      align: 'end',
      width: 260,
      onOpenChange: (open) => shareBtn.setAttribute('aria-expanded', String(open)),
    },
  );
  shareMenu.el.classList.add('db-share-menu');
  shareMenu.el.addEventListener('mouseover', () => {
    document.querySelectorAll('.popup-menu.is-open').forEach((menu) => {
      if (!menu.classList.contains('db-share-menu')) menu.classList.add('db-share-menu');
    });
  });
  if (!shareBtn.dataset.abShareBound) {
    shareBtn.dataset.abShareBound = '1';
    shareBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      mountShareMenu(root);
      shareMenu.toggle(shareBtn);
    });
  }
}

export function init() {
  const root = document.querySelector('.db-editor');
  if (!root) return;

  mountDashboardFrame(root);

  onSchedulesChanged = () => {
    const current = document.querySelector('.db-editor');
    if (!current) return;
    mountShareMenu(current);
    managePage?.refresh();
  };
  window.addEventListener('za:bursting-schedules-changed', onSchedulesChanged);
  mountShareMenu(root);

  root.querySelectorAll('.db-editor__rail-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      root.querySelectorAll('.db-editor__rail-item').forEach((el) => {
        const on = el === btn;
        el.classList.toggle('is-active', on);
        el.setAttribute('aria-pressed', String(on));
      });
    });
  });
}

export function destroy() {
  window.removeEventListener('za:bursting-schedules-changed', onSchedulesChanged);
  onSchedulesChanged = null;
  managePage?.close();
  managePage = null;
  shareMenu?.close();
  shareMenu?.el?.remove();
  shareMenu = null;
  shareShowsManage = null;
}
