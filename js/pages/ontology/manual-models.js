/* ============================================================
   manual-models.js — Models built by hand (From scratch flow)

   "From scratch" skips the AI run: the user still picks source
   tables in the create pane, then maps each table in the field
   mapping wizard, creating their own ontology models as they go.

   A manual model is a normal graph node registered at runtime
   (ontology-models.js → registerNode), so the canvas, node
   panel, and the field mapper all resolve it like any other
   model. Its schema starts empty — columns are created in the
   mapper ("New column") and promoted here when the wizard
   finishes.
   ============================================================ */

import { NODES, registerNode } from './ontology-models.js';
import { sourceTableById } from './source-tables.js';
import { setMapping } from './ontology-store.js';

/* Canvas layout — the graph viewBox is 1500 × 950 (graph.js). */
const CENTER = { x: 750, y: 470 };
const RADIUS = 300;
const NODE_R = 58;

function slugify(label, taken) {
  const base = String(label || 'model')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'model';
  let id = base;
  let n = 2;
  while (taken(id)) {
    id = `${base}-${n}`;
    n += 1;
  }
  return id;
}

/** Register a new, empty model fed by `tableId`. Returns the node. */
export function createManualNode({ label, tableId }) {
  const table = sourceTableById[tableId];
  const id = slugify(label, (candidate) => NODES.some((n) => n.id === candidate));
  const node = {
    id,
    label: String(label).trim() || 'New model',
    source: table?.source ?? 'crm',
    x: CENTER.x,
    y: CENTER.y,
    r: NODE_R,
    table: tableId,
    tables: tableId ? [tableId] : [],
    entityType: 'Custom',
    records: '—',
    description: 'Model created manually from source tables.',
    schema: [],
    manual: true,
  };
  return registerNode(node);
}

/** Even circular layout so hand-built models don't stack. */
export function layoutManualNodes(nodeIds = []) {
  const nodes = nodeIds.map((id) => NODES.find((n) => n.id === id)).filter(Boolean);
  if (!nodes.length) return;
  if (nodes.length === 1) {
    nodes[0].x = CENTER.x;
    nodes[0].y = CENTER.y;
    return;
  }
  nodes.forEach((node, i) => {
    const angle = (2 * Math.PI * i) / nodes.length - Math.PI / 2;
    node.x = Math.round(CENTER.x + RADIUS * Math.cos(angle));
    node.y = Math.round(CENTER.y + RADIUS * Math.sin(angle));
  });
}

function columnType(tableId, columnId) {
  return sourceTableById[tableId]?.columns.find((c) => c.name === columnId)?.type || 'Text';
}

/**
 * Promote the wizard's mappings onto the manual nodes: every mapped
 * target column becomes a schema field, the first mapped table
 * becomes the node's primary table, and the field → source-column
 * mapping is written to the ontology store (node panel reads it).
 *
 * @param {string[]} nodeIds
 * @param {Record<string, Array<{sourceColumnId:string,targetColumnId:string}>>} mappingsByPair
 *   keyed `${tableId}::${nodeId}`
 */
export function finalizeManualNodes(nodeIds = [], mappingsByPair = {}) {
  nodeIds.forEach((nodeId) => {
    const node = NODES.find((n) => n.id === nodeId);
    if (!node) return;

    const tables = [];
    const fields = new Map(); /* field name → { tableId, columnId } */

    Object.entries(mappingsByPair).forEach(([key, columnMappings]) => {
      const [tableId, pairNodeId] = key.split('::');
      if (pairNodeId !== nodeId || !columnMappings?.length) return;
      if (!tables.includes(tableId)) tables.push(tableId);
      columnMappings.forEach(({ sourceColumnId, targetColumnId }) => {
        if (!targetColumnId || fields.has(targetColumnId)) return;
        fields.set(targetColumnId, { tableId, columnId: sourceColumnId });
      });
    });

    if (tables.length) {
      node.table = tables[0];
      node.tables = tables;
      node.source = sourceTableById[tables[0]]?.source ?? node.source;
    }

    node.schema = [...fields.entries()].map(([name, src], i) => ({
      name,
      type: columnType(src.tableId, src.columnId),
      ...(i === 0 ? { key: 'PK' } : {}),
    }));

    /* Store mapping keeps the node panel's "Field mapping" table in
       sync with what the user drew in the mapper. */
    fields.forEach((src, name) => setMapping(nodeId, name, src.columnId));
  });

  layoutManualNodes(nodeIds);
}

/** Models created by hand (used by the wizard's Add models pane). */
export function manualNodes() {
  return NODES.filter((n) => n.manual);
}
