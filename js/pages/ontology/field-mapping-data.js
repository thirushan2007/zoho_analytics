/* ============================================================
   field-mapping-data.js — Assemble field-mapper lib data from
   the ontology model.

   The zdf field-mapper was built for activation: normalized
   canonical models on the left exporting to a flat destination
   table on the right. Here the flow is inverted — one
   denormalized source table (left, frozen as the primary
   "source") is normalized into 2+ canonical models (right,
   stacked targets). No lib edits: the flip is purely in how
   we populate `sources` / `targets`.
   ============================================================ */

import {
  NODES,
  SOURCE_TABLES,
  sourceTableById,
  nodeTables,
  FIELD_MULTI_SOURCE,
} from './ontology-model.js';
import { getMapping } from './ontology-store.js';

/* Ontology column types → field-mapper datatype ids
   (see libs/field-mapper/enums.js / ZfIcons.datatype). */
const TYPE_MAP = {
  Text: 'text',
  Number: 'number',
  Currency: 'currency',
  Date: 'date',
  DateTime: 'datetime',
  Boolean: 'boolean',
};

function datatype(type) {
  return { type: TYPE_MAP[type] || 'text', name: type || 'Text' };
}

function tableIcon() {
  return window.ZfIcons?.table ? window.ZfIcons.table('', 16) : '';
}

/* Canonical models use the table glyph too, tinted blue via CSS
   (.ont-fm__model-icon) to read as model cards vs the raw source. */
function modelIcon() {
  return window.ZfIcons?.table ? window.ZfIcons.table('ont-fm__model-icon', 16) : tableIcon();
}

function trashIcon() {
  return window.ZfIcons?.trash ? window.ZfIcons.trash('', 13) : '';
}

/* Lazy lookup — NODES is a live binding populated when
   data/ontology-models.json resolves, so it cannot be snapshotted
   at module-eval time. */
const nodeById = (id) => NODES.find((n) => n.id === id);

/** Canonical models fed by a source table (primary or stitched).
    `included` gates stitched feeds to tables included in the
    ontology — see nodeTables(). */
export function modelsFedBy(tableId, included = null) {
  return NODES.filter((n) => nodeTables(n, included).includes(tableId));
}

/** Mapper source-table object for a raw source table. */
export function mapperSourceFor(tableId) {
  const table = sourceTableById[tableId];
  if (!table) return null;
  return {
    id: table.id,
    name: table.label,
    iconContent: tableIcon(),
    columns: table.columns.map((c) => ({
      id: c.name,
      name: c.name,
      datatype: datatype(c.type),
    })),
  };
}

/** Mapper target-table object for a canonical model. `extraColumns`
    are user-created columns from a previous session (getData fields
    not present in the node schema). */
export function mapperTargetFor(nodeId, extraColumns = []) {
  const node = nodeById(nodeId);
  if (!node) return null;
  const schemaIds = new Set(node.schema.map((f) => f.name));
  const extras = extraColumns.filter((c) => !schemaIds.has(c.id));
  return {
    id: node.id,
    name: node.label,
    iconContent: modelIcon(),
    allowNewColumns: true,
    /* Trash affordance in the node header → onActionClick({action:{type:'remove'}}) */
    actions: [{ type: 'remove', iconContent: trashIcon() }],
    columns: [
      ...node.schema.map((f) => ({
        id: f.name,
        name: f.name,
        datatype: datatype(f.type),
        isPrimaryKey: f.key === 'PK',
      })),
      ...extras.map((c) => ({
        id: c.id,
        name: c.name,
        datatype: c.datatype || datatype('Text'),
        isPrimaryKey: false,
      })),
    ],
  };
}

/** Seed mappings between a source table and a set of target models.
    Primary-table fields come from the ontology store (AI proposal +
    user edits); stitched fields come from FIELD_MULTI_SOURCE entries
    that reference this table. */
export function seedMappings(tableId, nodeIds) {
  const mappings = [];
  nodeIds.forEach((nodeId) => {
    const node = nodeById(nodeId);
    if (!node) return;
    const columnMappings = [];

    if (node.table === tableId) {
      node.schema.forEach((field) => {
        const column = getMapping(nodeId, field.name);
        if (column && sourceTableById[tableId]?.columns.some((c) => c.name === column)) {
          columnMappings.push({ sourceColumnId: column, targetColumnId: field.name });
        }
      });
    }

    const multi = FIELD_MULTI_SOURCE[nodeId] || {};
    Object.entries(multi).forEach(([field, entries]) => {
      entries.forEach((m) => {
        if (m.table !== tableId) return;
        if (columnMappings.some((cm) => cm.sourceColumnId === m.column && cm.targetColumnId === field)) return;
        columnMappings.push({ sourceColumnId: m.column, targetColumnId: field });
      });
    });

    if (columnMappings.length) {
      mappings.push({ sourceTableId: tableId, targetTableId: nodeId, columnMappings });
    }
  });
  return mappings;
}

/** Full mapper data payload for a source table + target models.
    `newColumnsByNode`: nodeId → extra columns created in the mapper. */
export function buildMapperData({ tableId, targetNodeIds, newColumnsByNode = {} }) {
  const source = mapperSourceFor(tableId);
  const targets = targetNodeIds
    .map((id) => mapperTargetFor(id, newColumnsByNode[id] || []))
    .filter(Boolean);
  return {
    sources: source ? [source] : [],
    targets,
    mappings: seedMappings(tableId, targetNodeIds),
  };
}

/** Tables offered by the source selector. When a node context is
    known, only that model's source tables (stitched ones gated to
    the ontology's included tables); otherwise every table. */
export function selectableTables(nodeId, included = null) {
  if (nodeId && nodeById(nodeId)) return nodeTables(nodeById(nodeId), included).map((id) => sourceTableById[id]).filter(Boolean);
  return SOURCE_TABLES;
}

export { sourceTableById };
