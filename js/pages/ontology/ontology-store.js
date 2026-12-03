/* ============================================================
   ontology-store.js — In-memory state for the ontology flow
   empty → generating → ready, plus user edits made while
   reviewing: field-mapping overrides and renamed predicates.
   Module-level state survives hash navigation (module is
   cached); a full page reload resets the flow to empty.
   ============================================================ */

import { NODES, EDGES, FIELD_MULTI_SOURCE, defaultFieldMapping } from './ontology-model.js';

/* Prefill for the create pane's Name field; also the fallback when
   the field is cleared. */
export const DEFAULT_ONTOLOGY_NAME = 'New Ontology';

/* Lazy lookup — NODES is a live binding populated when
   data/ontology-models.json resolves, so it cannot be snapshotted
   at module-eval time. */
const nodeById = (id) => NODES.find((n) => n.id === id);

/* Base source tables a model is built from — stitched enrichment
   columns don't count toward the model's existence, so a model is
   "exclusively dependent" on a table set only through its base
   tables (e.g. Lead ← crm_leads, Deal ← crm_deals). */
const baseTables = (node) => node.tables ?? [node.table];

/* Relationships whose endpoints are both visible. */
const visibleEdgeCount = (excluded) =>
  EDGES.filter((e) => !excluded.has(e.from) && !excluded.has(e.to)).length;

/* ── Model families ───────────────────────────────────────────
   NODES is one flat pool holding more than one canonical model
   set: the Customer 360 core models and the FinePick retail
   models (fp_*). The two families share raw tables — crm_contacts
   feeds core Contact *and* FinePick Customer — so matching on
   tables alone drags models in from the other family. An ontology
   is generated from exactly one family and stays in it for every
   later Include-tables run. Without this, including Leads /
   Accounts / Contacts into a CRM + Desk + Projects ontology
   restored FinePick "Customer" and the canvas ended up with two
   Customer entities.
   Nodes may declare `family` in data/ontology-models.json; the
   fp_ id prefix is the fallback for the existing data. */
const DEFAULT_FAMILY = 'core';
const nodeFamily = (node) =>
  node?.family || (String(node?.id ?? '').startsWith('fp_') ? 'finepick' : DEFAULT_FAMILY);

/* Entity type = the model's label. Two models with the same label
   are the same entity type and must never both sit on a canvas. */
const labelKey = (node) => String(node?.label ?? node?.id ?? '').trim().toLowerCase();

/* Family owning most of the matched models. Ties keep the earlier
   family in NODES order (core models are declared first). */
function dominantFamily(nodes) {
  const tally = new Map();
  nodes.forEach((n) => {
    const family = nodeFamily(n);
    tally.set(family, (tally.get(family) ?? 0) + 1);
  });
  let best = DEFAULT_FAMILY;
  let bestCount = 0;
  tally.forEach((count, family) => {
    if (count > bestCount) {
      best = family;
      bestCount = count;
    }
  });
  return best;
}

/* Visible model of a given entity type, if the canvas has one. */
const visibleNodeWithLabel = (excluded, key) =>
  NODES.find((n) => !excluded.has(n.id) && labelKey(n) === key) || null;


export const store = {
  status: 'empty', /* 'empty' | 'generating' | 'list' | 'ready' */
  mode: 'with-ai', /* 'with-ai' | 'as-is' | 'standard' | 'from-scratch' */
  name: DEFAULT_ONTOLOGY_NAME, /* set in the create pane; renamed from the canvas header */
  instruction: '',
  /* Populated on create (source tables load async from the JSON
     endpoint, so there is no static default to preselect here). */
  selectedTables: new Set(),
  /* Created ontologies shown in the list view; the active one is
     open in the graph canvas at /data/ontology/<id>. */
  ontologies: [],
  activeId: null,
  /* Include-tables run in progress: 'include' while the evolve
     generating view shows; includeTables holds the new table ids. */
  genKind: null,
  includeTables: [],
  mappings: new Map(),      /* nodeId → { field: sourceColumn } */
  predicates: new Map(),    /* edgeIdx → label */
  cardinalities: new Map(), /* edgeIdx → '1:1' | '1:N' | 'N:1' | 'M:N' */
  joins: new Map(),         /* edgeIdx → { fromField, toField } */
};

/* ── Ontology list entries ────────────────────────────────── */

/* 'as-is' / 'standard' labels stay mapped — those modes are only
   hidden in the create pane for now, not removed. */
const MODE_LABELS = {
  'with-ai': 'With AI',
  'as-is': 'As-is',
  standard: 'Standard',
  'from-scratch': 'Design Myself', /* renamed from "From scratch" */
};

const SOURCE_LABELS = {
  crm: 'CRM',
  helpdesk: 'Helpdesk',
  pm: 'Projects',
  /* FinePick sources (table-id prefix before the first underscore —
     sap_sap_* covers both the SAP MM and SAP FI groups). */
  hs: 'HubSpot',
  sap: 'SAP',
  sf: 'Snowflake POS',
  az: 'Azure',
};

function sourceLabel(tableId) {
  const prefix = String(tableId).split('_')[0];
  return SOURCE_LABELS[prefix] || null;
}

function slugify(name) {
  const base = String(name || 'ontology')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'ontology';
  let id = base;
  let n = 2;
  while (store.ontologies.some((o) => o.id === id)) {
    id = `${base}-${n}`;
    n += 1;
  }
  return id;
}

function defaultDescription(sources, mode) {
  const list = sources.length ? sources.join(', ') : 'CRM, Helpdesk, Projects';
  return mode === 'from-scratch'
    ? `Hand-built ontology model spanning ${list} sources.`
    : `Unified ontology model spanning ${list} sources.`;
}

/** Register a generated ontology in the list and return the entry.
    The ontology goes live immediately as v1; later Include-tables
    runs produce a draft that must be published to take effect.

    `nodeIds` pins the visible models explicitly — used by the From
    scratch flow, where the canvas shows only the models the user
    built by hand, not the canonical AI draft. */
export function addOntology({ name, mode, tables = [], instruction = '', nodeIds = null }) {
  const sources = [...new Set(tables.map(sourceLabel).filter(Boolean))];
  const selected = new Set(tables);
  /* Canonical models whose base tables were all left out stay
     excluded from the canvas until an Include-tables run brings
     their tables in — the raw table itself never becomes a node. */
  const visible = nodeIds ? new Set(nodeIds) : null;
  const matched = NODES.filter((n) => (visible
    ? visible.has(n.id)
    : baseTables(n).some((t) => selected.has(t))));
  /* One ontology draws from one model family — shared raw tables
     must not pull the same entity type in from another family. */
  const family = dominantFamily(matched);
  /* Keep one model per entity type (label): the first match in the
     ontology's family wins, so a run never drafts two "Customer"s.
     Explicit `nodeIds` (Design Myself) are the user's own models —
     they are taken as given. */
  const takenLabels = new Set();
  const includedNodes = visible ? matched : matched.filter((n) => {
    if (nodeFamily(n) !== family) return false;
    const key = labelKey(n);
    if (takenLabels.has(key)) return false;
    takenLabels.add(key);
    return true;
  });

  const included = new Set(includedNodes.map((n) => n.id));
  const excludedNodes = NODES.filter((n) => !included.has(n.id)).map((n) => n.id);
  const excluded = new Set(excludedNodes);
  const now = new Date().toISOString();
  const ontology = {
    id: slugify(name),
    name,
    mode,
    modeLabel: MODE_LABELS[mode] ?? MODE_LABELS['with-ai'],
    tables: [...tables],
    sources,
    description: String(instruction).trim() || defaultDescription(sources, mode),
    entities: includedNodes.length,
    relationships: visibleEdgeCount(excluded),
    /* Pinned so Include-tables runs stay inside the same family.
       Pinned node sets (seeded / hand-built ontologies) leave it
       open — evolveOntology() infers it from the canvas instead. */
    family: visible ? null : family,
    excludedNodes,
    status: 'Active',

    created: now,
    modified: now,
    /* Versioning (zdf-proto pattern): published versions list +
       at most one unpublished draft. */
    versions: [{
      version: 1,
      status: 'live', /* 'live' | 'archived' */
      summary: mode === 'from-scratch'
        ? 'Initial publish — models mapped manually from source tables.'
        : 'Initial publish — AI-generated ontology.',
      date: now,
      author: 'You',
      changes: null,
    }],
    draft: null, /* { version, tables, addedNodes, updatedNodes, snapshot, created } */
  };
  store.ontologies.push(ontology);
  rememberOntologyLabel(ontology.id, ontology.name);
  return ontology;
}

/* ── Versioning ───────────────────────────────────────────── */

export function liveVersion(ontology) {
  return ontology?.versions.find((v) => v.status === 'live') || null;
}

export function nextVersion(ontology) {
  return ontology.versions.reduce((max, v) => Math.max(max, v.version), 0) + 1;
}

/**
 * Fit newly included tables into the existing model (no recreate):
 * canonical models that were excluded at create time because their
 * base tables were left out come back as NEW, and the visible hub
 * entities gain columns mapped from the new tables (UPDATED). The
 * graph arrays are never mutated — visibility is driven by
 * ontology.excludedNodes, and a snapshot lets discardDraft() revert.
 */
export function evolveOntology(id, newTables = []) {
  const ontology = ontologyById(id);
  if (!ontology || !newTables.length) return null;

  const snapshot = {
    excludedNodes: [...(ontology.excludedNodes ?? [])],
    tables: [...ontology.tables],
    sources: [...ontology.sources],
    entities: ontology.entities,
    relationships: ontology.relationships,
  };

  const included = new Set(newTables);
  const excluded = new Set(ontology.excludedNodes ?? []);
  /* Older entries (and the seeded ontology) predate `family` — infer
     it from what is currently on the canvas. */
  const family = ontology.family
    || dominantFamily(NODES.filter((n) => !excluded.has(n.id)))
    || DEFAULT_FAMILY;
  ontology.family = family;

  /* Restored: excluded models whose base tables are now included.
     An update never introduces a new entity type that the canvas
     already shows — a model from another family, or a second model
     with a label already on the canvas (e.g. FinePick "Customer"
     next to the core "Customer"), stays excluded. */
  const addedNodes = [];
  [...excluded].forEach((nodeId) => {
    const node = nodeById(nodeId);
    if (!node || nodeFamily(node) !== family) return;
    if (!baseTables(node).some((t) => included.has(t))) return;
    if (visibleNodeWithLabel(excluded, labelKey(node))) return;
    excluded.delete(nodeId);
    addedNodes.push(nodeId);
  });

  /* Updated: visible models whose stitched fields reference the newly
     included tables — those models genuinely gain mapped columns from

     the run. Fallback for ontologies with no stitched data (e.g.
     user-created): the first two visible hubs, so the evolve effect
     still shows on the canvas. */
  const visible = NODES.filter((n) => !excluded.has(n.id));
  const stitchedTablesOf = (nodeId) =>
    Object.values(FIELD_MULTI_SOURCE[nodeId] || {}).flat().map((m) => m.table);
  let updatedNodes = visible
    .map((n) => n.id)
    .filter((nodeId) => !addedNodes.includes(nodeId))
    .filter((nodeId) => stitchedTablesOf(nodeId).some((t) => included.has(t)));
  if (!updatedNodes.length) {
    updatedNodes = visible
      .map((n) => n.id)
      .filter((nodeId) => !addedNodes.includes(nodeId))
      .slice(0, 2);
  }

  ontology.excludedNodes = [...excluded];
  ontology.tables = [...new Set([...ontology.tables, ...newTables])];
  ontology.sources = [...new Set(ontology.tables.map(sourceLabel).filter(Boolean))];
  ontology.entities = visible.length;
  ontology.relationships = visibleEdgeCount(excluded);
  ontology.modified = new Date().toISOString();

  ontology.draft = {
    version: nextVersion(ontology),
    tables: [...newTables],
    addedNodes,
    updatedNodes,
    snapshot,
    created: ontology.modified,
  };
  return ontology.draft;
}

/** Publish the current draft as the next live version. */
export function publishDraft(id, summary) {
  const ontology = ontologyById(id);
  if (!ontology?.draft) return null;
  const now = new Date().toISOString();
  ontology.versions.forEach((v) => {
    if (v.status === 'live') v.status = 'archived';
  });
  ontology.versions.unshift({
    version: ontology.draft.version,
    status: 'live',
    summary: String(summary).trim(),
    date: now,
    author: 'You',
    changes: {
      tables: [...ontology.draft.tables],
      addedNodes: [...ontology.draft.addedNodes],
      updatedNodes: [...ontology.draft.updatedNodes],
    },
  });
  ontology.draft = null;
  ontology.modified = now;
  return ontology.versions[0];
}

/** Discard the draft and revert the canvas to the live version. */
export function discardDraft(id) {
  const ontology = ontologyById(id);
  if (!ontology?.draft) return;
  const { snapshot } = ontology.draft;
  if (snapshot) {
    ontology.excludedNodes = [...(snapshot.excludedNodes ?? [])];
    ontology.tables = snapshot.tables;
    ontology.sources = snapshot.sources;
    ontology.entities = snapshot.entities;
    ontology.relationships = snapshot.relationships;
  }
  ontology.draft = null;
}

export function removeOntology(id) {
  const idx = store.ontologies.findIndex((o) => o.id === id);
  if (idx !== -1) store.ontologies.splice(idx, 1);
  if (store.activeId === id) store.activeId = null;
}

export function ontologyById(id) {
  return store.ontologies.find((o) => o.id === id) || null;
}

/** Tables whose data flows into the active ontology, as a Set. null
    when no ontology is open (e.g. field mapping launched from the
    Data page) — callers treat null as "no gating". Stitched field
    mappings and source tags show only for included tables, so an
    include-tables run is what turns them on. */
export function activeOntologyTables() {
  const ont = store.activeId ? ontologyById(store.activeId) : null;
  return ont ? new Set(ont.tables) : null;
}

/* ── Tab label session map (mirrors table-data.js) ──────────
    Survives reloads so a refreshed /data/ontology/<id> tab keeps
    its identity even though the in-memory list resets. */
const LABEL_SESSION_KEY = 'ont-labels';

export function rememberOntologyLabel(id, name) {
  if (!id || !name) return;
  try {
    const map = JSON.parse(sessionStorage.getItem(LABEL_SESSION_KEY) || '{}');
    map[id] = name;
    sessionStorage.setItem(LABEL_SESSION_KEY, JSON.stringify(map));
  } catch { /* session storage unavailable — labels fall back to the id */ }
}

export function storedOntologyLabel(id) {
  try {
    const map = JSON.parse(sessionStorage.getItem(LABEL_SESSION_KEY) || '{}');
    return map[id] || '';
  } catch {
    return '';
  }
}

function mappingFor(nodeId) {
  if (!store.mappings.has(nodeId)) {
    store.mappings.set(nodeId, defaultFieldMapping(nodeById(nodeId)));
  }
  return store.mappings.get(nodeId);
}

export function getMapping(nodeId, field) {
  return mappingFor(nodeId)[field];
}

export function setMapping(nodeId, field, column) {
  mappingFor(nodeId)[field] = column;
}

/** True when the user changed a field away from the AI proposal. */
export function isMappingEdited(nodeId, field) {
  const defaults = defaultFieldMapping(nodeById(nodeId));
  return getMapping(nodeId, field) !== defaults[field];
}

export function getPredicate(edgeIdx) {
  return store.predicates.get(edgeIdx) ?? EDGES[edgeIdx].predicate;
}

export function setPredicate(edgeIdx, label) {
  store.predicates.set(edgeIdx, label);
}

export function getCardinality(edgeIdx) {
  return store.cardinalities.get(edgeIdx) ?? EDGES[edgeIdx].cardinality;
}

export function setCardinality(edgeIdx, value) {
  store.cardinalities.set(edgeIdx, value);
}

export function getJoin(edgeIdx) {
  return store.joins.get(edgeIdx) ?? EDGES[edgeIdx].join ?? null;
}

export function setJoin(edgeIdx, join) {
  store.joins.set(edgeIdx, join);
}
