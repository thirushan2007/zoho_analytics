/* ============================================================
   ontology.js — Ontology module (lives under Data → Ontology)
   Data sub-tabs (Tables / Ontology / Semantic Layer) route through
   the secondary sidebar — see SUBNAV_ITEMS in js/components/sidebar.js.
   pages/data.js delegates the ontology paths to this module.

   Models runs the creation flow:
     empty state → config pane (source tables + instructions)
     → AI generating → Customer 360 canvas with review/edit.
   Flow state lives in js/pages/ontology/ontology-store.js.
   ============================================================ */

import { stub } from './stub.js';
import { icon } from '../js/icons.js';
import { button } from '../js/components/button.js';
import { status } from '../js/components/status.js';
import { showNotification } from '../js/components/notification.js';
import { searchField } from '../js/components/input.js';
import { createDropdownMenu } from '../js/components/popup-menu.js';
import { createRightPane } from '../js/components/right-pane.js';
import { createAlertDialog } from '../js/components/alert.js';
import { openTab, closeTab, renameTabForRoute } from '../js/components/topbar-tabs.js';
import { NODES, EDGES } from '../js/pages/ontology/ontology-model.js';
import { loadSourceTables } from '../js/pages/ontology/source-tables.js';
import { loadOntologyModels } from '../js/pages/ontology/ontology-models.js';
import {
  store,
  addOntology,
  removeOntology,
  ontologyById,
  rememberOntologyLabel,
  liveVersion,
  evolveOntology,
} from '../js/pages/ontology/ontology-store.js';
import {
  renderOntologyList,
  initOntologyList,
  destroyOntologyList,
} from '../js/pages/ontology/ontology-list.js';
import { renderGraph, renderGraphControls, initGraph, updateEdgeLabel } from '../js/pages/ontology/graph.js';
import { createNodePanel } from '../js/pages/ontology/node-panel.js';
import { createEdgePanel } from '../js/pages/ontology/edge-panel.js';
import { createOntologyPane } from '../js/pages/ontology/create-pane.js';
import { renderGenerating, startGenerating } from '../js/pages/ontology/generating.js';
import { openPublishDialog } from '../js/pages/ontology/publish-dialog.js';
import { openVersionHistory } from '../js/pages/ontology/version-history.js';
import {
  renderModelEditor,
  initModelEditor,
  destroyModelEditor,
} from '../js/pages/ontology/model-editor.js';
import {
  FIELD_MAPPING_PATH,
  renderFieldMapping,
  initFieldMapping,
  destroyFieldMapping,
  openFieldMappingWizard,
  closeFieldMappingPanel,
  resumeFieldMappingPanel,
  suspendFieldMappingPanel,
} from '../js/pages/ontology/field-mapping.js';

/* Entities built by concatenation so the literal sequences stay intact. */
const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&' + 'amp;')
    .replace(/</g, '&' + 'lt;')
    .replace(/"/g, '&' + 'quot;');

const STUB_PAGES = {
  '/data/semantic-layer': {
    title: 'Semantic Layer',
    icon: 'ZR-layerController',
    description: 'Curate the business-friendly semantic layer used across reports.',
  },
};

const MODEL_EDITOR_PATH = '/data/model-editor';
const VALID_PATHS = new Set(['/data/ontology', MODEL_EDITOR_PATH, FIELD_MAPPING_PATH, ...Object.keys(STUB_PAGES)]);
const DEFAULT_SUB = '/data/ontology';

let nodePanel = null;
let edgePanel = null;
let overviewPane = null;
let createPane = null;
let includePane = null;
let cancelGenerating = null;

function currentPath() {
  return location.hash.replace('#', '');
}

/* /data/ontology/<id> — graph canvas for one ontology (product tab). */
function ontologyIdFromPath(path = currentPath()) {
  const match = path.match(/^\/data\/ontology\/([^/]+)/);
  return match ? decodeURIComponent(match[1]) : '';
}

function isValidPath(path) {
  return VALID_PATHS.has(path) || Boolean(ontologyIdFromPath(path));
}

/* ── State: empty ─────────────────────────────────────────── */
function renderEmpty() {
  return `
    <section class="ont-empty" aria-labelledby="ontEmptyTitle">
      <span class="ont-empty__icon" aria-hidden="true">
        ${icon('noDataSourcesLight', { width: 176, height: 156, cls: 'za-icon--multicolor' })}
      </span>
      <h1 class="ont-empty__title" id="ontEmptyTitle">No ontology yet</h1>
      <p class="ont-empty__text">
        An ontology unifies your data sources into shared business entities and
        relationships — one consistent model that keeps every report, metric, and
        AI answer speaking the same language. AI drafts the entities, relationships,
        and field mappings for you to review.
      </p>
      ${button({ label: 'Create new ontology', primary: true, id: 'ontCreateBtn' })}
    </section>`;
}

/* ── State: ready (canvas) ────────────────────────────────── */
/* Nodes visible for the active ontology: canonical models whose
   base tables were left out at create time stay hidden until an
   Include-tables run restores them. Edges go to the renderer
   unfiltered — it skips edges whose endpoint isn't in the node
   list, which keeps data-edge-idx aligned with EDGES for the
   details panels (predicates / cardinalities / joins are keyed
   by EDGES index). */
function visibleNodes(ont) {
  const excluded = new Set(ont?.excludedNodes ?? []);
  if (!excluded.size) return NODES;
  return NODES.filter((n) => !excluded.has(n.id));
}

/* Blank canvas — "From scratch" ontologies (and any ontology whose
   models are all excluded) start with nothing on the graph. */
function renderEmptyCanvas() {
  return `
    <div class="ont-empty ont-empty--canvas" aria-labelledby="ontCanvasEmptyTitle">
      <span class="ont-empty__icon" aria-hidden="true">
        ${icon('noDataSourcesLight', { width: 176, height: 156, cls: 'za-icon--multicolor' })}
      </span>
      <h2 class="ont-empty__title" id="ontCanvasEmptyTitle">Empty canvas</h2>
      <p class="ont-empty__text">
        This ontology has no models yet. Add a model to define entities and
        relationships by hand, or include source tables to start from your data.
      </p>
      <div class="ont-empty__actions">
        ${button({ label: 'Add model', primary: true, id: 'ontCanvasAddModelBtn' })}
        ${button({ label: 'Include tables', primary: false, id: 'ontCanvasIncludeBtn' })}
      </div>
    </div>`;
}

/* Compact editor toolbar — fabric-flows pattern: back, name, menu,
   search, undo/redo on the left; preferences, version, publish,
   and the Add models menu on the right. */
function renderCanvas() {
  const ont = ontologyById(store.activeId);
  const name = ont?.name ?? store.name;
  const live = liveVersion(ont);
  const draft = ont?.draft ?? null;
  const nodes = visibleNodes(ont);
  const isEmpty = !nodes.length;
  return `
    <section class="ont-models" aria-labelledby="ontModelsTitle">
      <header class="ont-tb">
        <div class="ont-tb__left">
          <a class="ont-tb__icon-btn" href="#/data/ontology"
             aria-label="Back to ontologies" data-tooltip="Back to ontologies">
            ${icon('ZR-backIcon', { size: 16 })}
          </a>
          <h1 class="ont-tb__title" id="ontModelsTitle">
            <span class="ont-tb__name" data-ont-name>${esc(name)}</span>
          </h1>
          <button type="button" class="ont-tb__icon-btn" id="ontMenuBtn"
                  aria-label="Ontology actions" aria-haspopup="menu" aria-expanded="false"
                  data-tooltip="Ontology actions">
            ${icon('ZR-more', { size: 16 })}
          </button>
          ${isEmpty ? '' : searchField({ placeholder: 'Search models', id: 'ontGraphSearch', cls: 'ont-tb__search' })}
          <div class="ont-tb__group">
            <button type="button" class="ont-tb__icon-btn" id="ontUndoBtn" disabled
                    aria-label="Undo" data-tooltip="Undo">
              ${icon('ZR-undo', { size: 16 })}
            </button>
            <button type="button" class="ont-tb__icon-btn ont-tb__icon-btn--flip" id="ontRedoBtn" disabled
                    aria-label="Redo" data-tooltip="Redo">
              ${icon('ZR-undo', { size: 16 })}
            </button>
          </div>
        </div>
        <div class="ont-tb__right">
          <button type="button" class="ont-tb__icon-btn" id="ontPrefsBtn"
                  aria-label="Canvas preferences" aria-haspopup="menu" aria-expanded="false"
                  data-tooltip="Preferences">
            ${icon('int-general', { size: 16 })}
          </button>
          <button type="button" class="ont-tb__icon-btn" id="ontHistoryBtn"
                    aria-label="Version history" data-tooltip="Version history">
              ${icon('ZA-history', { size: 16 })}
          </button>
          ${live ? `
          <button type="button" class="ont-version-badge" id="ontVersionBtn"
                  aria-label="${draft ? `Version ${live.version} live, version ${draft.version} draft in progress` : `Version ${live.version} live`}. Open version history.">
            ${draft
              ? status({ status: 'info', label: `v${draft.version} · Draft`, showIcon: false })
              : status({ status: 'success', label: `v${live.version} · Live`, showIcon: false })}
          </button>` : ''}
          ${draft ? button({ label: 'Publish', primary: true, id: 'ontPublishBtn' }) : ''}
          ${button({
            label: 'Add models',
            primary: false,
            icon: icon('ZA-addColumn', { size: 16, cls: 'za-btn__icon' }),
            caret: true,
            id: 'ontAddMenuBtn',
            ariaHaspopup: 'menu',
            ariaExpanded: false,
          })}
        </div>
      </header>
      <div class="ont-graph" id="ontGraph">
        ${nodes.length ? renderGraph(nodes, EDGES) + renderGraphControls() : renderEmptyCanvas()}
      </div>
    </section>`;
}

function renderModels() {
  /* Seed before choosing the view — the store must already hold the
     FinePick entry when the list markup renders (seeding after the
     fact would leave empty-state HTML under a list-state store). */
  if (store.status === 'empty') seedFinePickOntology();
  if (store.status === 'generating') {
    return renderGenerating({
      tableCount: store.selectedTables.size,
      instruction: store.instruction,
    });
  }
  /* Once ontologies exist the list view is the landing view — the
     canvas only renders for /data/ontology/<id> (see render()). */
  if (store.ontologies.length) return renderOntologyList();
  return renderEmpty();
}

export function render() {
  const path = currentPath();
  if (path === MODEL_EDITOR_PATH) return renderModelEditor();
  if (path === FIELD_MAPPING_PATH) return renderFieldMapping();
  /* /data/ontology/<id> — open the ontology's graph canvas. */
  const ontId = ontologyIdFromPath(path);
  if (ontId) {
    /* Reloaded deep link: the store starts empty, but the seeded
       FinePick ontology can still resolve its id — seed first, then
       re-check. (Without this, render falls back to the list while
       init() takes the canvas branch for the just-seeded id, leaving
       the list view on screen with no events wired.) */
    if (!ontologyById(ontId) && store.status === 'empty') seedFinePickOntology();
    const ont = ontologyById(ontId);
    if (ont) {
      /* Include-tables run — evolve progress replaces the canvas. */
      if (store.status === 'generating' && store.genKind === 'include') {
        return renderGenerating({
          include: true,
          tableCount: store.includeTables.length,
        });
      }
      store.status = 'ready';
      store.activeId = ont.id;
      store.name = ont.name;
      return renderCanvas();
    }
    return renderModels();
  }
  if (path === '/data/ontology') {
    /* An include run belongs to its ontology canvas — show the same
       evolve view here; init() bounces the route back to the canvas. */
    if (store.status === 'generating' && store.genKind === 'include' && store.activeId) {
      return renderGenerating({ include: true, tableCount: store.includeTables.length });
    }
    return renderModels();
  }
  const page = STUB_PAGES[path];
  return page ? stub(page.title, page.icon, page.description) : renderModels();
}

/* Inline ontology-name rename in the canvas toolbar — same commit/cancel
   pattern as the relationship rename in edge-panel.js (Enter/blur commits,
   Escape cancels, empty keeps the current name). Triggered from the
   ontology actions menu. */
function startNameRename(titleEl) {
  const nameEl = titleEl?.querySelector('[data-ont-name]');
  if (!nameEl || titleEl.querySelector('.ont-models__name-input')) return;
  const original = store.name;

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'ont-rels__input ont-models__name-input ZATextInput';
  input.value = original;
  input.setAttribute('aria-label', 'Ontology name');
  nameEl.replaceWith(input);
  input.focus();
  input.select();

  let done = false;
  const finish = (commit) => {
    if (done) return;
    done = true;
    const next = input.value.trim();
    const label = commit && next ? next : original;
    store.name = label;

    /* Keep the list entry, the session label map, and the open
       product tab in sync with the rename. */
    const ont = ontologyById(store.activeId);
    if (ont) {
      ont.name = label;
      ont.modified = new Date().toISOString();
      rememberOntologyLabel(ont.id, label);
      renameTabForRoute(`/data/ontology/${ont.id}`, label);
    }

    const span = document.createElement('span');
    span.className = 'ont-tb__name';
    span.dataset.ontName = '';
    span.textContent = label;
    input.replaceWith(span);
    /* Keep the graph's accessible name in sync with the header. */
    document.querySelector('#ontGraph .ont-graph__svg')
      ?.setAttribute('aria-label', `${label} ontology graph`);
    document.getElementById('ontMenuBtn')?.focus();
  };

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); finish(true); }
    else if (e.key === 'Escape') { e.preventDefault(); finish(false); }
  });
  input.addEventListener('blur', () => finish(true));
}

/* Open the create pane — shared by the empty state and the list
   view's "Create new ontology" action. The pane's table list comes
   from the JSON endpoints, so load them before it renders. */
async function openCreatePane() {
  await Promise.all([loadSourceTables(), loadOntologyModels()]);
  if (!createPane) {
    createPane = createOntologyPane({
      onCreate: ({ mode, name, tables, instruction, attachments }) => {
        store.mode = mode;
        store.name = name;
        store.selectedTables = new Set(tables);
        store.instruction = instruction;
        store.attachments = attachments || [];
        /* From scratch — no AI run: walk the selected tables in the
           mapping wizard, then save the models the user built. */
        if (mode === 'from-scratch') {
          openManualMappingWizard({ name, mode, tables });
          return;
        }
        store.status = 'generating';
        rerenderModels();
      },
    });
  }
  createPane.open();
}

/* From scratch — the create pane's "Next" hands the selected tables
   to the field-mapping wizard. Each table is mapped into models the
   user creates by hand; Finish saves the ontology with exactly those
   models on the canvas. Cancelling returns to the create pane so the
   selection isn't lost. */
function openManualMappingWizard({ name, mode, tables }) {
  openFieldMappingWizard({
    name,
    tables,
    onFinish: ({ nodeIds }) => {
      const ont = addOntology({ name, mode, tables, nodeIds });
      store.status = 'ready';
      store.activeId = ont.id;
      showNotification({
        variant: 'success',
        text: `${ont.name} created with ${nodeIds.length} ${nodeIds.length === 1 ? 'model' : 'models'}.`,
      });
      openOntology(ont.id);
    },
    onCancel: () => createPane?.open(),
  });
}

/* Include tables — same config pane minus Name/Mode/Instructions;
   already-mapped tables are pre-checked and disabled. The run
   evolves the active ontology into a new draft version. */
async function openIncludePane() {
  const ont = ontologyById(store.activeId);
  if (!ont) return;
  await loadSourceTables();
  /* Included tables change after each run — build a fresh pane. */
  if (includePane) {
    includePane.close();
    includePane.el.remove();
    includePane = null;
  }
  includePane = createOntologyPane({
    include: { name: ont.name, selected: new Set(ont.tables) },
    onCreate: ({ tables }) => {
      if (!tables.length) return;
      store.genKind = 'include';
      store.includeTables = tables;
      store.status = 'generating';
      rerenderPage();
    },
  });
  includePane.open();
}

/* Open an ontology's graph in a product tab (same pattern as tables). */
function openOntology(id) {
  const ont = ontologyById(id);
  if (!ont) return;
  openTab({
    route: `/data/ontology/${id}`,
    label: ont.name,
    iconId: 'ZR-modelDiagram',
    navigate: true,
  });
}

function deleteOntology(id) {
  const ont = ontologyById(id);
  if (!ont) return;
  removeOntology(id);
  closeTab(`/data/ontology/${id}::${ont.name}`);
  if (!store.ontologies.length) store.status = 'empty';
  /* Viewing the deleted ontology's graph → back to the list. */
  if (ontologyIdFromPath() === id) {
    location.hash = '#/data/ontology';
    return;
  }
  rerenderModels();
}

/* Mark draft-touched models on the canvas: dashed outline + chip
   (NEW / UPDATED) so the include run's effect is visible at a glance. */
function applyDraftHighlights(ont) {
  if (!ont?.draft) return;
  const graph = document.getElementById('ontGraph');
  if (!graph) return;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const mark = (nodeId, cls, chip) => {
    const el = graph.querySelector(`.ont-node[data-node-id="${CSS.escape(nodeId)}"]`);
    const node = NODES.find((n) => n.id === nodeId);
    if (!el || !node) return;
    el.classList.add(cls);
    const w = chip.length * 6.5 + 16;
    const chipEl = document.createElementNS(SVG_NS, 'g');
    chipEl.setAttribute('class', `ont-node__chip ont-node__chip--${cls}`);
    chipEl.setAttribute('transform', `translate(0 ${-(node.r + 16)})`);
    chipEl.setAttribute('aria-hidden', 'true');
    chipEl.innerHTML = `
      <rect x="${-w / 2}" y="-10" width="${w}" height="18" rx="9"></rect>
      <text text-anchor="middle" dominant-baseline="central">${chip}</text>`;
    el.appendChild(chipEl);
  };
  ont.draft.addedNodes.forEach((id) => mark(id, 'is-new', 'NEW'));
  ont.draft.updatedNodes.forEach((id) => mark(id, 'is-updated', 'UPDATED'));
}

/* Add model = blank definer — clear the carried-forward entity
   so it doesn't load another model's columns. The return route
   brings Save / Cancel back to this canvas. */
function openBlankModelEditor() {
  sessionStorage.setItem('ont-selected-model', 'New Model');
  sessionStorage.removeItem('ont-selected-model-id');
  sessionStorage.setItem('ont-me-return', currentPath());
  const ont = ontologyById(store.activeId);
  sessionStorage.setItem('ont-me-source-table', ont?.tables?.[0] || '');
  openTab({ route: MODEL_EDITOR_PATH, navigate: true });
}

/* One-shot dropdown menu anchored to a toolbar button — the menu
   element is removed from the DOM once it closes. */
function toolbarMenu(items, anchor, { heading = '' } = {}) {
  const menu = createDropdownMenu(items, {
    heading,
    onOpenChange: (open) => {
      anchor?.setAttribute('aria-expanded', String(open));
      if (!open) window.setTimeout(() => menu.el.remove(), 200);
    },
  });
  menu.toggle(anchor);
}

/* Ontology actions (3-dots): Rename / Overview / Delete. */
function openOntMenu(anchor) {
  const ont = ontologyById(store.activeId);
  if (!ont) return;
  toolbarMenu([
    {
      label: 'Rename',
      iconId: 'ZR-edit',
      onClick: () => startNameRename(document.getElementById('ontModelsTitle')),
    },
    { label: 'Overview', iconId: 'ZR-info', onClick: () => openOverviewPane(ont) },
    'divider',
    { label: 'Delete', danger: true, iconId: 'ZR-trash', onClick: () => confirmDeleteOntology(ont) },
  ], anchor);
}

/* Delete confirmation — destructive, so confirm first. */
function confirmDeleteOntology(ont) {
  let dlg;
  dlg = createAlertDialog({
    title: `Delete ${ont.name}?`,
    description: 'This removes the ontology and its version history. Source tables are not affected.',
    actions: [
      { label: 'Cancel', primary: false },
      {
        label: 'Delete',
        danger: true,
        onClick: ({ close }) => {
          close();
          deleteOntology(ont.id);
          showNotification({ variant: 'success', text: `${ont.name} deleted.` });
        },
      },
    ],
    onOpenChange: (open) => { if (!open) window.setTimeout(() => dlg.el.remove(), 200); },
  });
  dlg.open();
}

/* Overview — read-only ontology metadata in a right pane. */
function openOverviewPane(ont) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit',
  });
  const live = liveVersion(ont);
  const row = (term, value) => `
    <div class="ont-meta__row">
      <dt class="ont-meta__term">${term}</dt>
      <dd class="ont-meta__value">${value}</dd>
    </div>`;
  let pane;
  pane = createRightPane({
    size: 'm',
    title: 'Overview',
    description: ont.name,
    cls: 'ont-overview-pane',
    body: `
      <div class="ont-panel">
        <dl class="ont-meta">
          ${row('Name', esc(ont.name))}
          ${row('Mode', esc(ont.modeLabel))}
          ${live ? row('Version', `<span class="ont-list-badges">${ont.draft
            ? status({ status: 'info', label: `v${ont.draft.version} · Draft`, showIcon: false })
            : status({ status: 'success', label: `v${live.version} · Live`, showIcon: false })}</span>`) : ''}
          ${row('Source systems', esc(ont.sources.join(', ') || '—'))}
          ${row('Source tables', String(ont.tables.length))}
          ${row('Entities', String(ont.entities))}
          ${row('Relationships', String(ont.relationships))}
          ${row('Created', esc(fmt.format(new Date(ont.created))))}
          ${row('Last modified', esc(fmt.format(new Date(ont.modified))))}
          ${row('Description', esc(ont.description))}
        </dl>
      </div>`,
    actions: [{ label: 'Close', primary: false }],
    onOpenChange: (open) => { if (!open) window.setTimeout(() => pane.el.remove(), 200); },
  });
  overviewPane = pane;
  pane.open();
}

/* Canvas display preferences (proto scope: edge labels + lineage). */
const canvasPrefs = { edgeLabels: true, lineage: true };

function openPrefsMenu(anchor) {
  const graph = document.getElementById('ontGraph');
  toolbarMenu([
    {
      label: canvasPrefs.edgeLabels ? 'Hide edge labels' : 'Show edge labels',
      onClick: () => {
        canvasPrefs.edgeLabels = !canvasPrefs.edgeLabels;
        graph?.classList.toggle('ont-graph--hide-labels', !canvasPrefs.edgeLabels);
      },
    },
    {
      label: canvasPrefs.lineage ? 'Disable lineage highlight' : 'Enable lineage highlight',
      onClick: () => {
        canvasPrefs.lineage = !canvasPrefs.lineage;
        graph?.querySelector('.ont-graph__svg')?.classList.toggle('is-lineage-off', !canvasPrefs.lineage);
      },
    },
  ], anchor, { heading: 'Preferences' });
}

/* Add models menu — Include tables evolves the ontology (draft);
   Add model opens a blank model definer tab. */
function openAddMenu(anchor) {
  toolbarMenu([
    { label: 'Include tables', iconId: 'ZR-table24', onClick: openIncludePane },
    { label: 'Add model', iconId: 'ZA-addColumn', onClick: openBlankModelEditor },
  ], anchor);
}

/* Graph search — dim nodes whose label / id doesn't match. */
function filterGraphNodes(value) {
  const svg = document.querySelector('#ontGraph .ont-graph__svg');
  if (!svg) return;
  const q = value.trim().toLowerCase();
  const nodeEls = svg.querySelectorAll('.ont-node');
  if (!q) {
    svg.classList.remove('is-searching');
    nodeEls.forEach((n) => n.classList.remove('is-match'));
    return;
  }
  svg.classList.add('is-searching');
  nodeEls.forEach((el) => {
    const node = NODES.find((n) => n.id === el.dataset.nodeId);
    const match = node && (node.label.toLowerCase().includes(q) || node.id.toLowerCase().includes(q));
    el.classList.toggle('is-match', Boolean(match));
  });
}

/* Canvas wiring for /data/ontology/<id> — toolbar (menu, search,
   preferences, versioning, publish, Add models), graph, and the
   details panels. */
function initCanvas() {
  const ont = ontologyById(store.activeId);

  document.getElementById('ontMenuBtn')?.addEventListener('click', (e) => {
    openOntMenu(e.currentTarget);
  });

  const searchInput = document.getElementById('ontGraphSearch');
  searchInput?.addEventListener('input', () => filterGraphNodes(searchInput.value));

  /* Empty canvas (From scratch) — same actions as the Add models menu. */
  document.getElementById('ontCanvasAddModelBtn')?.addEventListener('click', openBlankModelEditor);
  document.getElementById('ontCanvasIncludeBtn')?.addEventListener('click', openIncludePane);

  document.getElementById('ontPrefsBtn')?.addEventListener('click', (e) => {
    openPrefsMenu(e.currentTarget);
  });

  const openHistory = () => {
    if (ont) openVersionHistory({ ontology: ont, onChange: rerenderPage });
  };
  document.getElementById('ontHistoryBtn')?.addEventListener('click', openHistory);
  document.getElementById('ontVersionBtn')?.addEventListener('click', openHistory);

  document.getElementById('ontPublishBtn')?.addEventListener('click', () => {
    if (ont?.draft) {
      openPublishDialog({ ontology: ont, onPublish: (p) => { if (p) rerenderPage(); } });
    }
  });

  document.getElementById('ontAddMenuBtn')?.addEventListener('click', (e) => {
    openAddMenu(e.currentTarget);
  });

  const renameOnCanvas = (edgeIdx, label) => {
    updateEdgeLabel(document.getElementById('ontGraph'), edgeIdx, label);
  };
  edgePanel = createEdgePanel({ onPredicateRename: renameOnCanvas });
  nodePanel = createNodePanel({
    onEditEdge: (edgeIdx) => {
      nodePanel.close(); /* replace, don't stack — same as canvas edge clicks */
      edgePanel.openFor(edgeIdx);
    },
  });
  initGraph(document.getElementById('ontGraph'), {
    ontologyId: store.activeId,
    onSelect: (nodeId) => {
      edgePanel.close(); /* never stack panes — one details pane at a time */
      overviewPane?.close();
      nodePanel.openFor(nodeId);
    },
    onSelectEdge: (edgeIdx) => {
      nodePanel.close();
      overviewPane?.close();
      edgePanel.openFor(edgeIdx);
    },
  });

  /* Draft highlights — models added/updated by the include run. */
  applyDraftHighlights(ont);

  /* Graph accessible name follows the ontology label. */
  document.querySelector('#ontGraph .ont-graph__svg')
    ?.setAttribute('aria-label', `${store.name} ontology graph`);
}

/* FinePick reference model — seeded once per session so the list
   opens with the FinePick ontology alongside any user-created ones.
   nodeIds pins the canvas to the fp_* nodes, which keeps the
   canonical Customer 360 models off it (and vice versa: their base
   tables never overlap with the FinePick raw tables). */
let finePickSeeded = false;
let modelsLoadRequested = false;
function seedFinePickOntology() {
  if (finePickSeeded || store.ontologies.length) return;
  const fpNodes = NODES.filter((n) => n.id.startsWith('fp_'));
  if (!fpNodes.length) {
    /* Models endpoint not loaded yet — load it, then re-render. */
    if (!modelsLoadRequested) {
      modelsLoadRequested = true;
      Promise.all([loadSourceTables(), loadOntologyModels()]).then(() => rerenderModels());
    }
    return;
  }
  finePickSeeded = true;
  const tables = [...new Set(fpNodes.flatMap((n) => n.tables ?? [n.table]))];
  addOntology({
    name: 'FinePick Retail',
    mode: 'with-ai',
    tables,
    instruction:
      'Unified grocery-retail model spanning SAP purchasing, inventory, and finance, Snowflake POS sales, HubSpot campaigns, Azure online orders, and CRM loyalty — centred on the Organization, Customer, Item, and Store hubs, with company-level P&L, workforce, and market structure.',
    nodeIds: fpNodes.map((n) => n.id),
  });
  store.status = 'list';
}

/* ── Models-tab wiring per state ──────────────────────────── */
function initModels() {
  if (store.status === 'generating') {
    cancelGenerating = startGenerating(document.querySelector('.ont-generating'), {
      onDone: () => {
        /* Generation finished — register the ontology and land on
           the list view (not straight into the graph). */
        addOntology({
          name: store.name,
          mode: store.mode,
          tables: [...store.selectedTables],
          instruction: store.instruction,
        });
        store.status = 'list';
        rerenderModels();
      },
    });
    return;
  }

  if (store.ontologies.length) {
    initOntologyList({
      onCreate: openCreatePane,
      onOpen: openOntology,
      onDelete: deleteOntology,
    });
    return;
  }

  /* empty */
  document.getElementById('ontCreateBtn')?.addEventListener('click', openCreatePane);
}

/* Re-render the models tab in place (state transitions). */
function rerenderModels() {
  const shell = document.getElementById('pageShell');
  if (!shell) return;
  teardownModels();
  shell.innerHTML = renderModels();
  initModels();
}

/* Re-render the current page in place (canvas state changes —
   include run started, draft published / discarded). */
function rerenderPage() {
  const shell = document.getElementById('pageShell');
  if (!shell) return;
  teardownModels();
  shell.innerHTML = render();
  init();
}

function teardownModels() {
  destroyOntologyList();
  if (cancelGenerating) { cancelGenerating(); cancelGenerating = null; }
  if (nodePanel) {
    nodePanel.close();
    nodePanel.el.remove();
    nodePanel = null;
  }
  if (edgePanel) {
    edgePanel.close();
    edgePanel.el.remove();
    edgePanel = null;
  }
}

export function init() {
  const path = currentPath();
  /* Unknown sub-paths land on the Ontology models view. */
  if (!isValidPath(path)) {
    location.replace(`#${DEFAULT_SUB}`);
    return;
  }
  /* Returning from the model editor — re-open the field-mapping
     panel / wizard it was launched from, with the saved model. */
  if (path !== MODEL_EDITOR_PATH) resumeFieldMappingPanel();
  if (path === MODEL_EDITOR_PATH) {
    initModelEditor();
    return;
  }
  if (path === FIELD_MAPPING_PATH) {
    initFieldMapping();
    return;
  }
  /* /data/ontology/<id> — deep link to a graph. The list is in-memory,
     so a reloaded tab no longer has the ontology: fall back to the
     list view (the tab keeps its label via the session map). The
     seeded FinePick ontology is the exception — render() re-seeds it,
     so its deep link still opens the canvas. */
  const ontId = ontologyIdFromPath(path);
  if (ontId) {
    if (!ontologyById(ontId)) {
      location.replace(`#${DEFAULT_SUB}`);
      return;
    }
    /* Include-tables run — play the evolve stages, then fit the new
       tables into the existing models as a draft. */
    if (store.status === 'generating' && store.genKind === 'include') {
      cancelGenerating = startGenerating(document.querySelector('.ont-generating'), {
        onDone: () => {
          evolveOntology(store.activeId, store.includeTables);
          store.status = 'ready';
          store.genKind = null;
          store.includeTables = [];
          rerenderPage();
        },
      });
      return;
    }
    initCanvas();
    return;
  }
  if (path !== '/data/ontology') return;
  /* Include runs render on the ontology canvas — bounce back so the
     evolve flow completes there (not as a create on the list). */
  if (store.status === 'generating' && store.genKind === 'include' && store.activeId) {
    location.replace(`#/data/ontology/${store.activeId}`);
    return;
  }
  initModels();
}

export function destroy() {
  teardownModels();
  destroyModelEditor();
  destroyFieldMapping();
  /* A wizard in progress survives navigation (e.g. the model-editor
     hand-off) — suspend it instead of cancelling the run. */
  suspendFieldMappingPanel();
  closeFieldMappingPanel();
  if (createPane) {
    createPane.close();
    createPane.el.remove();
    createPane = null;
  }
  if (includePane) {
    includePane.close();
    includePane.el.remove();
    includePane = null;
  }
}
