/* ============================================================
   ontology-model.js — Customer 360 ontology model

   The model itself (NODES / EDGES / FIELD_MAPPING_OVERRIDES /
   FIELD_MULTI_SOURCE) is NOT defined here — it comes from
   data/ontology-models.json via ontology-models.js (the JSON is
   the single source of truth; a static stand-in for the
   AI-generated common ontology across CRM, Desk, and Projects).

   Source tables (SOURCES / SOURCE_TABLES / sourceTableById)
   likewise come from data/source-tables.json via
   source-tables.js. Both are re-exported here so existing
   consumers keep a single import site.

   Live bindings: the re-exported bindings start empty and are
   reassigned when the fetches resolve — read them at call time
   (inside functions), never at module-eval time.
   ============================================================ */

import { sourceTableById } from './source-tables.js';
import { FIELD_MAPPING_OVERRIDES, FIELD_MULTI_SOURCE } from './ontology-models.js';

export { SOURCES, SOURCE_TABLES, sourceTableById } from './source-tables.js';
export { NODES, EDGES, FIELD_MAPPING_OVERRIDES, FIELD_MULTI_SOURCE } from './ontology-models.js';

/** Default (AI-proposed) field → source-column mapping for a node. */
export function defaultFieldMapping(node) {
  const table = sourceTableById[node.table];
  const overrides = FIELD_MAPPING_OVERRIDES[node.id] || {};
  const mapping = {};
  node.schema.forEach((field) => {
    if (overrides[field.name]) mapping[field.name] = overrides[field.name];
    else if (table?.columns.some((c) => c.name === field.name)) mapping[field.name] = field.name;
    else mapping[field.name] = table?.columns[0]?.name ?? field.name;
  });
  return mapping;
}

/** All source tables feeding a node: the primary `table` (or explicit
    `tables` list) plus every table referenced by stitched fields.
    `included` (a Set of table ids, usually the active ontology's
    tables) gates stitched tables to those whose data actually flows
    into the ontology — base tables always count toward the model's
    existence, stitched enrichment only once its table is included.
    Pass null to skip gating (no ontology context). */
export function nodeTables(node, included = null) {
  const base = node.tables || [node.table];
  const stitched = Object.values(FIELD_MULTI_SOURCE[node.id] || {})
    .flat()
    .map((m) => m.table)
    .filter((id) => !included || included.has(id));
  return [...new Set([...base, ...stitched])];
}
