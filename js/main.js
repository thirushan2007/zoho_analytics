/* ============================================================
   main.js — App bootstrap: import shell pieces + router
   ============================================================ */

import { register, init as initRouter } from './router.js';
import { loadSprites } from './icons.js';
import { initTheme } from './theme.js';
import { mount as mountTopbar } from './components/topbar.js';
import { init as initTopbarTabs } from './components/topbar-tabs.js';
import { mount as mountSidebar } from './components/sidebar.js';
import { initTruncateTooltips } from './components/truncate-tooltip.js';
import { initA11y } from './components/a11y.js';
import { initSearchFields } from './components/input.js';
import { loadSourceTables } from './pages/ontology/source-tables.js';
import { loadOntologyModels } from './pages/ontology/ontology-models.js';

/* ── Theme (Dark / Light / Night / Auto) ──────────────────── */
initTheme();

/* ── Shell: icon sprites must be inlined before shell markup ─ */
await loadSprites();
mountTopbar();
initTopbarTabs();
mountSidebar();
initTruncateTooltips();
initA11y();
initSearchFields();

/* Warm the source-tables + ontology-models endpoints (Data → Tables
   list, ontology create pane, graph canvas, field mapping) —
   cached promises, non-blocking. */
loadSourceTables();
loadOntologyModels();

/* ── Routes ───────────────────────────────────────────────── */
const stubPage = (title, iconId, description) =>
  () => import('../pages/stub.js').then(m => ({ render: () => m.stub(title, iconId, description) }));

register('/home',         () => import('../pages/home.js'));
register('/home-v2',      () => import('../pages/home-v2.js'));
register('/manage-organizations', () => import('../pages/manage-organizations.js'));
register('/manage-organization',  () => import('../pages/manage-organizations.js'));
register('/explorer',     () => import('../pages/explorer.js'));
register('/dashboards',   () => import('../pages/dashboard.js'));
register('/reports',      () => import('../pages/reports.js'));
register('/import',       () => import('../pages/import.js'));
register('/data',         () => import('../pages/data.js'));
register('/pivot-view',   () => import('../pages/pivot-view.js'));
register('/tabular-view', () => import('../pages/tabular-view.js'));
register('/summary-view', () => import('../pages/summary-view.js'));
register('/query-table-view', () => import('../pages/query-table-view.js'));
register('/zia',          () => import('../pages/zia.js'));
/* AI Studio module — sub-tabs: Code Studio · Auto ML · Custom Agents */
register('/ai-studio',    () => import('../pages/ai-studio.js'));
/* Legacy deep links — the rail now reaches these via their modules */
register('/data-sources', () => import('../pages/data-sources.js'));
register('/code-studio',  () => import('../pages/code-studio.js'));
register('/auto-ml',      () => import('../pages/auto-ml.js'));
register('/model-registry', () => import('../pages/model-registry.js'));
register('/model-registry-v2', () => import('../pages/model-registry-v2.js'));
register('/org-settings', () => import('../pages/org-settings.js'));
register('/org-settings/gen-ai', () => import('../pages/org-settings.js'));
register('/org-settings/gen-ai/v2', () => import('../pages/org-settings.js'));
register('/org-settings/gen-ai/v3', () => import('../pages/org-settings.js'));
register('/org-settings/gen-ai/v4', () => import('../pages/org-settings.js'));
register('/org-settings/gen-ai/v5', () => import('../pages/org-settings.js'));
register('/org-settings/gen-ai/v6', () => import('../pages/org-settings.js'));
register('/org-settings/gen-ai/v7', () => import('../pages/org-settings.js'));
/* Legacy version URLs → still load page; init redirects to /gen-ai/… */
register('/org-settings/v2', () => import('../pages/org-settings.js'));
register('/org-settings/v3', () => import('../pages/org-settings.js'));
register('/org-settings/v4', () => import('../pages/org-settings.js'));
register('/org-settings/v5', () => import('../pages/org-settings.js'));
register('/org-settings/v6', () => import('../pages/org-settings.js'));
register('/org-settings/v7', () => import('../pages/org-settings.js'));

register('/settings',     stubPage('Settings', 'ZR-settings', 'Configure workspace preferences, users, and integrations.'));
register('/trash',        stubPage('Trash', 'ZR-trash', 'Deleted items are kept here for 30 days.'));

/* Design-system showcase */
register('/components',   () => import('../pages/components.js'));

/* AI Design Components — agent-staged controls showcase */
register('/ai-design-components', () => import('../pages/ai-design-components.js'));

/* ── Boot router ──────────────────────────────────────────── */
initRouter();
