#!/usr/bin/env node
/* ============================================================
   verify-table-data.mjs — Audit the generated table data

   Checks data/rows/ (output of scripts/generate-table-data.mjs)
   against the JSON registries that drive the client:

   1. Coverage — every source table in data/source-tables.json has
      data/rows/<tableId>.csv; every ontology node in
      data/ontology-models.json has data/rows/modules/<nodeId>.csv.
   2. Headers — each CSV header exactly matches the table columns /
      node schema (order included), so the datasheet grid at
      /data/table/<id> never renders misaligned cells.
   3. Rows — no empty CSVs.
   4. FK integrity — zero orphans across:
      a. source lookup chains, declared as column "lookup" metadata
         in data/source-tables.json;
      b. ontology module joins, declared as edges in
         data/ontology-models.json (same fkEdge resolution the
         generator's mapRow uses).

   Hooked into prebuild; run directly with `npm run verify:data`.
   Exits non-zero when any check fails.
   ============================================================ */

import fs from 'node:fs';
import { parseCsv } from '../js/pages/data/table-data.js';

const sourceTables = JSON.parse(fs.readFileSync('data/source-tables.json', 'utf8'));
const ontology = JSON.parse(fs.readFileSync('data/ontology-models.json', 'utf8'));

let failures = 0;
const fail = (msg) => { failures += 1; console.error(`  ✗ ${msg}`); };
const ok = (msg) => console.log(`  ✓ ${msg}`);

const readCsv = (path) => {
  if (!fs.existsSync(path)) return null;
  const [header, ...rows] = parseCsv(fs.readFileSync(path, 'utf8'));
  return { header, rows };
};

const tables = sourceTables.sources.flatMap((s) =>
  (s.tables ?? []).map((t) => ({ ...t, source: s.id })),
);
const nodes = ontology.nodes ?? [];

/* ── 1 + 2 + 3: coverage, headers, row counts ─────────────── */
console.log('\nRegistry ↔ CSV coverage:');

const data = new Map(); // id → { header, rows } for FK checks

for (const t of tables) {
  const csv = readCsv(`data/rows/${t.id}.csv`);
  if (!csv) { fail(`${t.id}: missing data/rows/${t.id}.csv`); continue; }
  data.set(t.id, csv);
  const schemaCols = (t.columns ?? []).map((c) => c.name);
  if (csv.header.join('') !== schemaCols.join('')) {
    fail(`${t.id}: header ${csv.header.length} cols ≠ schema ${schemaCols.length} cols`);
  } else if (!csv.rows.length) {
    fail(`${t.id}: no rows`);
  }
}

for (const n of nodes) {
  const csv = readCsv(`data/rows/modules/${n.id}.csv`);
  if (!csv) { fail(`module ${n.id}: missing data/rows/modules/${n.id}.csv`); continue; }
  data.set(n.id, csv);
  const schemaCols = (n.schema ?? []).map((f) => f.name);
  if (csv.header.join('') !== schemaCols.join('')) {
    fail(`module ${n.id}: header ${csv.header.length} cols ≠ schema ${schemaCols.length} cols`);
  } else if (!csv.rows.length) {
    fail(`module ${n.id}: no rows`);
  }
}

const expected = tables.length + nodes.length;
const loaded = data.size;
if (loaded === expected) ok(`all ${expected} CSVs present, headers match schemas, rows > 0`);

/* Stale files (registry shrank?) — warn only. */
const knownIds = new Set([...tables.map((t) => t.id), ...nodes.map((n) => n.id)]);
for (const f of fs.readdirSync('data/rows')) {
  if (f.endsWith('.csv') && !knownIds.has(f.replace('.csv', ''))) {
    console.warn(`  ⚠ stale file data/rows/${f} — no matching source table`);
  }
}
for (const f of fs.readdirSync('data/rows/modules')) {
  if (f.endsWith('.csv') && !knownIds.has(f.replace('.csv', ''))) {
    console.warn(`  ⚠ stale file data/rows/modules/${f} — no matching ontology node`);
  }
}

/* ── 4: FK integrity ──────────────────────────────────────── */
let chainsChecked = 0;

/**
 * @param childId   table/module id holding the FK
 * @param childCol  FK column on the child
 * @param parentId  referenced table/module id
 * @param parentCol referenced column on the parent
 * Empty child values are skipped (optional FKs); every non-empty
 * value must exist in the parent column's value set.
 */
function checkFk(childId, childCol, parentId, parentCol) {
  const child = data.get(childId);
  const parent = data.get(parentId);
  const label = `${childId}.${childCol} → ${parentId}.${parentCol}`;
  if (!child || !parent) { fail(`${label}: missing CSV`); return; }
  const ci = child.header.indexOf(childCol);
  const pi = parent.header.indexOf(parentCol);
  if (ci === -1 || pi === -1) {
    fail(`${label}: column missing (child ${ci === -1 ? childCol : 'ok'}, parent ${pi === -1 ? parentCol : 'ok'})`);
    return;
  }
  const values = new Set(parent.rows.map((r) => r[pi]));
  const orphans = child.rows.filter((r) => r[ci] && !values.has(r[ci])).length;
  chainsChecked += 1;
  if (orphans) fail(`${label}: ${orphans}/${child.rows.length} orphans`);
}

/* 4a. Source lookup chains — declared in source-tables.json. */
console.log('\nFK integrity — source lookups (source-tables.json):');
const sourceChains = tables.flatMap((t) =>
  (t.columns ?? []).filter((c) => c.lookup).map((c) => [t.id, c.name, c.lookup.table, c.lookup.column]),
);
for (const [childId, childCol, parentId, parentCol] of sourceChains) {
  checkFk(childId, childCol, parentId, parentCol);
}
if (!sourceChains.length) fail('source-tables.json declares no lookup metadata');

/* 4b. Ontology module joins — declared as edges in
   ontology-models.json. For each node field an edge joins on
   (mirrors the generator's fkEdge), the child module's values
   must exist in the parent module's join column. */
console.log('\nFK integrity — ontology module joins (ontology-models.json):');
const edges = ontology.edges ?? [];
for (const node of nodes) {
  for (const field of node.schema ?? []) {
    if (field.key === 'PK') continue;
    const edge = edges.find((e) =>
      (e.to === node.id && e.join.toField === field.name && e.from !== node.id) ||
      (e.from === node.id && e.join.fromField === field.name && e.to !== node.id));
    if (!edge) continue;
    const parentId = edge.to === node.id ? edge.from : edge.to;
    const parentField = edge.to === node.id ? edge.join.fromField : edge.join.toField;
    checkFk(node.id, field.name, parentId, parentField);
  }
}

/* ── Summary ──────────────────────────────────────────────── */
if (failures) {
  console.error(`\n${failures} check(s) failed (${chainsChecked} FK chains checked).`);
  process.exit(1);
}
ok(`all ${chainsChecked} FK chains clean — 0 orphans`);
console.log('\nTable data verified.');
