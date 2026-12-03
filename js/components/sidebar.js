/* ============================================================
   sidebar.js — Side Nav Bar rail
   Figma: Design System / Zoho Analytics → Side Nav Bar (7000:66031, Dark)
   Usage:
     import { mount } from './components/sidebar.js';
     mount();                       // renders into #app-sidebar
   ============================================================ */

import { icon } from '../icons.js';
import { syncNavSelection } from '../router.js';
import * as createPanel from './create-panel.js';
import * as dashboardPanel from './dashboard-panel.js';
import * as reportsPanel from './reports-panel.js';
import * as dataPanel from './data-panel.js';
import {
  closeModulePanel,
  isModulePanelDismissed,
  openModulePanel,
  resetModulePanelDismissed,
} from './module-panel-state.js';

export { closeModulePanel, openModulePanel };

const DEFAULT_PATH = '/explorer';

/* Symbol ids resolve against the sprites inlined by js/icons.js */
const NAV_ITEMS = [
  { href: '#/zia',                 icon: 'ZA-ziacopilot',   label: 'Ask Zia' },
  { href: '#/explorer',            icon: 'ZR-explorer',     label: 'Explorer' },
  { href: '#/dashboards',          icon: 'ZR-dashboards',   label: 'Dashboards' },
  { href: '#/reports',             icon: 'ZR-reports',      label: 'Reports' },
  { href: '#/data',                icon: 'ZR-data',         label: 'Data' },
  { href: '#/ai-studio',           icon: 'ZA-AIStudio',     label: 'AI Studio' },
  { href: '#/model-registry-v2',   icon: 'ZA-AutoML_nav',   label: 'Model Registry' },
  { href: '#/settings',            icon: 'ZR-settings',     label: 'Settings' },
  { href: '#/trash',               icon: 'ZR-trash',        label: 'Trash' },
];

/* Secondary sub-nav strips, keyed by owning module path. Rendered once into
   #sidebarSecondary; the router shows the strip and syncs the active item. */
const SUBNAV_ITEMS = {
  '/data': [
    { href: '#/data',                 icon: 'ZR-table24',           label: 'Tables' },
    { href: '#/data/pipelines',       icon: 'ZA-DataPipeline24',    label: 'Pipelines' },
    { href: '#/data/ontology',        icon: 'ZA-DataModelObject24', label: 'Ontology' },
    { href: '#/data/semantic-layer',  icon: 'ZA-semanticLayers24',  label: 'Semantic Layer' },
    { href: '#/data/unified-metrics', icon: 'ZA-unifiedMetrics',    label: 'Unified Metrics' },
    { href: '#/data/model-diagram',   icon: 'ZR-modelDiagram',      label: 'Model Diagram' },
    { href: '#/data/data-sources',    icon: 'ZR-dataSocure',        label: 'Data Sources' },
  ],
  '/ai-studio': [
    { href: '#/ai-studio/code-studio',   icon: 'ZA-codestudioDefault',   label: 'Code Studio' },
    { href: '#/ai-studio/auto-ml',       icon: 'ZA-AutoML_nav',          label: 'Auto ML' },
    { href: '#/ai-studio/custom-agents', icon: 'logo-ziaAgents-unfilled', label: 'Custom Agents' },
  ],
};


/* Modules with a slide-out panel overlay. */
const MODULE_PANELS = {
  '/dashboards': dashboardPanel,
  '/reports': reportsPanel,
  '/data': dataPanel,
};

/* Panels toggled as overlays (no navigation — the panel opens over the
   current screen; only picking an item inside navigates). */
const RAIL_PANELS = new Set(['/dashboards', '/reports', '/data']);

/* One arrow glyph, mirrored via CSS when the rail is collapsed */
const COLLAPSE_ICON = icon('ZA-collapse', { width: 20, height: 13 });

function navItem({ href, icon: id, label }) {
  const path = href.replace('#', '');
  const isOverlay = RAIL_PANELS.has(path);
  return `
    <a href="${href}" class="sidebar-nav-item" aria-label="${label}"
       ${isOverlay ? `data-panel="${path}" aria-haspopup="true" aria-expanded="false"` : ''}>
      <span class="sidebar-nav-icon">${icon(id, { size: 18 })}</span>
      <span class="sidebar-nav-label">${label}</span>
    </a>`;
}

function subnavItem(module, { href, icon: id, label }) {
  const path = href.replace('#', '');
  const isOverlay = Boolean(MODULE_PANELS[path]);
  return `
    <a href="${href}" class="subnav-item" data-module="${module}" hidden
       ${isOverlay ? `data-panel="${path}" aria-haspopup="true" aria-expanded="false"` : ''}>
      <span class="subnav-icon">${icon(id, { size: 18 })}</span>
      <span class="subnav-label">${label}</span>
    </a>`;
}

function subnavMarkup() {
  return Object.entries(SUBNAV_ITEMS)
    .map(([module, items]) => items.map((item) => subnavItem(module, item)).join(''))
    .join('');
}

export function render() {
  return `
    <aside class="sidebar-primary" id="sidebarPrimary">
      <div class="sidebar-primary-top">
        <button class="sidebar-add-btn" id="sidebarAddBtn" type="button"
                aria-expanded="false" aria-controls="sidebarCreate"
                title="Create new" aria-label="Create new">
          ${icon('ZR-createNew', { size: 20 })}
        </button>

        <nav class="sidebar-nav" aria-label="Primary">
          ${NAV_ITEMS.map(navItem).join('')}
        </nav>
      </div>

      <div class="sidebar-primary-bottom">
        <button class="sidebar-viewer" id="sidebarViewerToggle" type="button"
                role="switch" aria-checked="false" aria-label="Viewer mode"
                title="Switch to viewer mode">
          <span class="za-switch"><span class="za-switch__thumb"></span></span>
          <span class="sidebar-viewer__label">Viewer</span>
        </button>

        <button class="sidebar-collapse-btn" id="sidebarCollapseBtn" type="button"
                aria-expanded="true" aria-controls="sidebarPrimary"
                title="Collapse sidebar" aria-label="Collapse sidebar">
          ${COLLAPSE_ICON}
        </button>
      </div>
    </aside>

    <aside class="sidebar-secondary hidden" id="sidebarSecondary" aria-label="Sub navigation">
      ${subnavMarkup()}
    </aside>

    <div class="sidebar-module-backdrop" id="sidebarModuleBackdrop" hidden aria-hidden="true"></div>

    <aside class="sidebar-panel sidebar-panel--module" id="sidebarModule">
      <div class="sidebar-panel__content" id="sidebarModuleContent"></div>
      <button type="button" class="sidebar-panel__resize" id="sidebarModuleResize"
              role="separator" aria-orientation="vertical" aria-label="Resize panel"
              aria-valuemin="300" aria-valuemax="600"></button>
    </aside>

    <aside class="sidebar-panel sidebar-panel--create" id="sidebarCreate" aria-label="Create new" aria-hidden="true">
      ${createPanel.render()}
    </aside>`;
}

/** Mount sidebar markup into a host element (defaults to #app-sidebar). */
export function mount(host = document.getElementById('app-sidebar')) {
  if (!host) {
    console.warn('[sidebar] mount host #app-sidebar not found');
    return null;
  }
  host.innerHTML = render();
  init();
  return host;
}

/** Wire sidebar interactions (call after markup is in the DOM). */
export function init() {
  const sidebar = document.getElementById('sidebarPrimary');
  const collapseBtn = document.getElementById('sidebarCollapseBtn');
  const viewerBtn = document.getElementById('sidebarViewerToggle');
  const addBtn = document.getElementById('sidebarAddBtn');
  const createEl = document.getElementById('sidebarCreate');
  const moduleEl = document.getElementById('sidebarModule');
  const secondary = document.getElementById('sidebarSecondary');
  const moduleBackdropEl = document.getElementById('sidebarModuleBackdrop');
  const moduleContentEl = document.getElementById('sidebarModuleContent');
  const moduleResizeEl = document.getElementById('sidebarModuleResize');

  const MODULE_PANEL_W_KEY = 'za-module-panel-w';
  const MODULE_PANEL_W_MIN = 300;
  const MODULE_PANEL_W_MAX = 600;

  const clampModulePanelWidth = (width) =>
    Math.min(MODULE_PANEL_W_MAX, Math.max(MODULE_PANEL_W_MIN, width));

  const setModulePanelWidth = (width, persist = true) => {
    if (!moduleEl) return;
    const clamped = clampModulePanelWidth(width);
    moduleEl.style.width = `${clamped}px`;
    moduleResizeEl?.setAttribute('aria-valuenow', String(clamped));
    if (persist) localStorage.setItem(MODULE_PANEL_W_KEY, String(clamped));
  };

  const storedPanelWidth = parseInt(localStorage.getItem(MODULE_PANEL_W_KEY) || '', 10);
  if (moduleEl && !Number.isNaN(storedPanelWidth)) {
    setModulePanelWidth(storedPanelWidth, false);
  }

  /* Overlay state is independent of the current route — opening Create /
     Dashboard / Reports must not navigate away from the active screen. */
  let createOpen = false;
  let overlayModuleKey = null;

  const loadModulePanel = (key) => {
    const panel = MODULE_PANELS[key];
    if (!panel || !moduleEl || !moduleContentEl) return;
    if (moduleEl.dataset.path !== key) {
      moduleEl.dataset.path = key;
      moduleContentEl.innerHTML = panel.render();
      panel.init?.();
    }
  };

  const syncPanels = () => {
    if (createOpen) {
      overlayModuleKey = null;
    }

    if (overlayModuleKey && MODULE_PANELS[overlayModuleKey]) {
      loadModulePanel(overlayModuleKey);
    } else if (moduleEl && !overlayModuleKey) {
      /* Keep last panel markup for fast re-open; visibility is via is-open. */
    }

    const moduleOpen = !createOpen && !!overlayModuleKey && !isModulePanelDismissed();

    moduleEl?.classList.toggle('is-open', moduleOpen);

    if (moduleBackdropEl) {
      moduleBackdropEl.hidden = !moduleOpen;
      moduleBackdropEl.setAttribute('aria-hidden', String(!moduleOpen));
    }

    createEl?.classList.toggle('is-open', createOpen);
    createEl?.setAttribute('aria-hidden', String(!createOpen));

    /* The Data panel is an overlay, not a route — while it is open, keep
       the Data sub-nav strip visible so the other sub-tabs stay reachable.
       The router re-syncs strip visibility on navigation. */
    if (secondary) {
      const dataPanelOpen = !createOpen
        && overlayModuleKey === '/data'
        && Boolean(moduleEl?.classList.contains('is-open'));
      const hash = location.hash;
      const onData = hash === '#/data' || hash.startsWith('#/data/');
      const show = dataPanelOpen || onData;
      if (show) {
        /* Only the Data strip — never unhide another module's items. */
        secondary.querySelectorAll('.subnav-item').forEach((el) => {
          el.hidden = el.dataset.module !== '/data';
        });
        secondary.classList.remove('hidden');
      }
      /* Otherwise strip visibility stays route-driven (syncNavSelection) so
         other module strips — e.g. AI Studio — are not clobbered here. */
    }

    /* Visually move nav selection to the open overlay's owner — the route
       and content stay put, but the rail / sub-nav reflect what the user
       is doing. Route-driven selection is restored when it closes. */
    const openPanelKey = !createOpen && moduleEl?.classList.contains('is-open')
      ? overlayModuleKey
      : null;
    if (openPanelKey) {
      sidebar?.querySelectorAll('.sidebar-nav-item').forEach((el) => {
        el.classList.toggle('active', el.getAttribute('href') === `#${openPanelKey}`);
      });
      secondary?.querySelectorAll('.subnav-item').forEach((el) => {
        el.classList.toggle('active', el.dataset.panel === openPanelKey);
      });
    } else {
      syncNavSelection();
    }

    [sidebar, secondary].forEach((root) => {
      root?.querySelectorAll('[data-panel]').forEach((link) => {
        const open = !createOpen
          && overlayModuleKey === link.dataset.panel
          && moduleEl?.classList.contains('is-open');
        link.setAttribute('aria-expanded', String(Boolean(open)));
      });
    });

    if (addBtn) {
      const label = createOpen ? 'Close create menu' : 'Create new';
      addBtn.classList.toggle('is-open', createOpen);
      addBtn.setAttribute('aria-expanded', String(createOpen));
      addBtn.setAttribute('title', label);
      addBtn.setAttribute('aria-label', label);
    }
  };

  if (addBtn && createEl) {
    addBtn.addEventListener('click', () => {
      createOpen = !createOpen;
      if (createOpen) {
        overlayModuleKey = null;
        closeModulePanel();
      }
      syncPanels();
    });

    createEl.addEventListener('click', (event) => {
      const item = event.target.closest('.create-item');
      if (!item) return;
      createOpen = false;

      const title = item.querySelector('.create-item__title')?.textContent?.trim();
      if (title === 'Dashboard') {
        closeModulePanel();
        overlayModuleKey = null;
        if (location.hash !== '#/dashboards') location.hash = '#/dashboards';
        else syncPanels();
        return;
      }

      if (title === 'Chart View') {
        closeModulePanel();
        overlayModuleKey = null;
        if (location.hash !== '#/reports') location.hash = '#/reports';
        else syncPanels();
        return;
      }

      if (title === 'New Table / Import Data') {
        closeModulePanel();
        overlayModuleKey = null;
        if (location.hash !== '#/import') location.hash = '#/import';
        else syncPanels();
        return;
      }

      syncPanels();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      if (createOpen) {
        createOpen = false;
        syncPanels();
        addBtn.focus();
        return;
      }
      if (overlayModuleKey && moduleEl?.classList.contains('is-open')) {
        dismissModulePanel();
      }
    });
  }

  let moduleCloseTimer = null;

  const clearModuleCloseTimer = () => {
    if (moduleCloseTimer) {
      clearTimeout(moduleCloseTimer);
      moduleCloseTimer = null;
    }
  };

  const isPointerInModuleZone = (target) => {
    if (!(target instanceof Element)) return false;
    if (sidebar?.contains(target)) return true;
    /* The Data sub-nav strip is part of the panel flow — hovering it
       to reach Ontology etc. must not dismiss the module panel. */
    if (secondary?.contains(target)) return true;
    if (moduleEl?.contains(target)) return true;
    if (target.closest?.('.popup-menu')) return true;
    return false;
  };

  const dismissModulePanel = () => {
    clearModuleCloseTimer();
    closeModulePanel();
    overlayModuleKey = null;
    syncPanels();
  };

  const scheduleModulePanelClose = () => {
    clearModuleCloseTimer();
    moduleCloseTimer = window.setTimeout(() => {
      moduleCloseTimer = null;
      if (!moduleEl?.classList.contains('is-open')) return;
      dismissModulePanel();
    }, 120);
  };

  /* Pointer leaves sidebar + module panel (+ anchored menus) → dismiss */
  document.addEventListener('mouseover', (event) => {
    if (!moduleEl?.classList.contains('is-open')) return;
    if (isPointerInModuleZone(event.target)) {
      clearModuleCloseTimer();
      return;
    }
    scheduleModulePanelClose();
  }, true);

  /* Click outside Create / module panel → dismiss */
  document.addEventListener('click', (event) => {
    const target = event.target;
    const createOpenNow = createEl?.classList.contains('is-open');
    const moduleOpenNow = moduleEl?.classList.contains('is-open');
    if (!createOpenNow && !moduleOpenNow) return;

    if (createOpenNow) {
      if (createEl.contains(target) || addBtn?.contains(target)) return;
      createOpen = false;
      syncPanels();
      return;
    }

    if (moduleOpenNow) {
      if (moduleEl.contains(target)) return;
      /* View-by and other anchored menus render on document.body. */
      if (target.closest?.('.popup-menu')) return;
      /* Keep open when re-clicking the nav item that owns this panel —
         that link toggles via its own handler. */
      const panelLink = target.closest?.('.sidebar-nav-item[data-panel], .subnav-item[data-panel]');
      if (panelLink?.dataset.panel === overlayModuleKey) return;
      dismissModulePanel();
    }
  }, true);

  /* Dashboard / Reports — open overlay panel; stay on current screen. */
  sidebar?.querySelectorAll('.sidebar-nav-item[data-panel]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const key = link.dataset.panel;
      if (!MODULE_PANELS[key]) return;

      createOpen = false;

      if (overlayModuleKey === key && moduleEl?.classList.contains('is-open')) {
        closeModulePanel();
        overlayModuleKey = null;
        syncPanels();
        return;
      }

      overlayModuleKey = key;
      resetModulePanelDismissed();
      clearModuleCloseTimer();
      syncPanels();
    });
  });

  /* Tables sub-tab — toggles the Data slide-out panel over the current
     screen without navigating (same overlay pattern as Reports/Dashboards;
     only picking a table inside the panel navigates). */
  secondary?.querySelectorAll('.subnav-item[data-panel]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const key = link.dataset.panel;
      if (!MODULE_PANELS[key]) return;

      createOpen = false;

      if (overlayModuleKey === key && moduleEl?.classList.contains('is-open')) {
        closeModulePanel();
        overlayModuleKey = null;
        syncPanels();
        return;
      }

      overlayModuleKey = key;
      resetModulePanelDismissed();
      syncPanels();
    });
  });

  /* Other sub-tabs (Ontology / Semantic Layer) dismiss the Data panel. */
  secondary?.querySelectorAll('.subnav-item:not([data-panel])').forEach((link) => {
    link.addEventListener('click', () => {
      if (overlayModuleKey && !RAIL_PANELS.has(overlayModuleKey)) {
        closeModulePanel();
        overlayModuleKey = null;
      }
    });
  });

  /* Other nav items navigate normally and dismiss overlays. */
  sidebar?.querySelectorAll('.sidebar-nav-item:not([data-panel])').forEach((link) => {
    link.addEventListener('click', () => {
      createOpen = false;
      overlayModuleKey = null;
      closeModulePanel();
      syncPanels();
    });
  });

  window.addEventListener('hashchange', () => {
    createOpen = false;
    /* Keep panel open when a view opens in a tab; overlayModuleKey stays set. */
    resetModulePanelDismissed();
    /* Deep link to #/data (Tables) — open the Data panel on arrival. */
    if (location.hash === '#/data') {
      overlayModuleKey = '/data';
    }
    syncPanels();
  });
  if (location.hash === '#/data') {
    overlayModuleKey = '/data';
    resetModulePanelDismissed();
  }
  syncPanels();

  if (sidebar && collapseBtn) {
    collapseBtn.addEventListener('click', () => {
      const collapsed = sidebar.classList.toggle('collapsed');
      const label = collapsed ? 'Expand sidebar' : 'Collapse sidebar';
      collapseBtn.setAttribute('aria-expanded', String(!collapsed));
      collapseBtn.setAttribute('title', label);
      collapseBtn.setAttribute('aria-label', label);
    });
  }

  if (viewerBtn) {
    viewerBtn.addEventListener('click', () => {
      const on = viewerBtn.getAttribute('aria-checked') !== 'true';
      viewerBtn.setAttribute('aria-checked', String(on));
      document.body.classList.toggle('is-viewer-mode', on);
    });
  }

  if (moduleEl && moduleResizeEl) {
    let dragStartX = 0;
    let dragStartWidth = 0;

    const onResizeMove = (clientX) => {
      const delta = clientX - dragStartX;
      setModulePanelWidth(dragStartWidth + delta);
    };

    moduleResizeEl.addEventListener('mousedown', (event) => {
      event.preventDefault();
      dragStartX = event.clientX;
      dragStartWidth = moduleEl.getBoundingClientRect().width;
      moduleResizeEl.classList.add('is-dragging');
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';

      const onMouseMove = (e) => onResizeMove(e.clientX);
      const onMouseUp = () => {
        moduleResizeEl.classList.remove('is-dragging');
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
      };

      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    });

    moduleResizeEl.addEventListener('keydown', (event) => {
      const current = moduleEl.getBoundingClientRect().width;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setModulePanelWidth(current - 8);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setModulePanelWidth(current + 8);
      }
    });
  }
}
