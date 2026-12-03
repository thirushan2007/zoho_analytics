/* extract-finepick.mjs — one-off extractor (intermediary stage)

   Reads temp/finepick_source_and_conformed_schema.html, pulls the
   embedded schema literals (D, SRC, CON, S, RS, M) out of the
   inline <script type="module"> block, and writes:

     temp/finepick-tables-summary.txt   human-readable table list
     temp/finepick-extracted.json       structured intermediate

   Read-only against the rest of the project: it only *reads*
   data/source-tables.json to report overlap — nothing is modified.
   Run: node temp/extract-finepick.mjs                                    */

import { readFileSync, writeFileSync } from 'node:fs';

const ROOT = new URL('..', import.meta.url).pathname;
const html = readFileSync(ROOT + 'temp/finepick_source_and_conformed_schema.html', 'utf8');

/* --- slice the literal block: `const D=` … up to (not incl.) `const T=` --- */
const start = html.indexOf('const D=');
const end = html.indexOf('const T=');
if (start < 0 || end < 0) throw new Error('schema literals not found in HTML');
const block = html.slice(start, end);

const { D, SRC, CON, S, RS, M } = new Function(`${block}; return { D, SRC, CON, S, RS, M };`)();

/* --- rebuild tables: name -> { domain, cols:[{name,type,key}] } --- */
const T = {};
for (const k in S) {
  T[k] = {
    d: S[k][0],
    cols: S[k][1].split(',').map((x) => {
      const [name, type, key] = x.split(':');
      return { name, type, key: key ?? null };
    }),
  };
}
const JOINS = RS.split(';').map((x) => {
  const [a, col] = x.split(':');
  const [parent, child] = a.split('>');
  return { parent, child, column: col };
});

const isSrc = (t) => SRC.includes(T[t].d);

/* type map: ERD shorthand -> Analytics-style type */
const TYPE = { str: 'Text', int: 'Number', dec: 'Decimal', date: 'Date', ts: 'DateTime', bool: 'Boolean' };
const ty = (t) => TYPE[t] ?? t;

/* --- lineage: conformed -> sources is M; sources -> conformed via token match --- */
const toks = (s) => s.split(/[\s,()+]+/);
const landsIn = (t) => Object.keys(M).filter((k) => toks(M[k]).includes(t));

/* --- overlap with the app's existing raw tables (read-only) --- */
const existing = JSON.parse(readFileSync(ROOT + 'data/source-tables.json', 'utf8'));
const existingNames = new Map(); // normalized label -> [src:id, …]
for (const src of existing.sources) {
  for (const t of src.tables) {
    const k = t.label.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!existingNames.has(k)) existingNames.set(k, []);
    existingNames.get(k).push(`${src.id}:${t.id}`);
  }
}
/* FinePick prefix -> app source family, so the "real" same-system match
   can be called out ahead of cross-source name collisions. */
const FAMILY = { CRM_: 'crm', DESK_: 'helpdesk', HS_: 'hs', SAP_: 'sap', SF_: 'sf', AZ_: 'az' };
const stripPrefix = (n) => n.replace(/^(CRM_|DESK_|HS_|SAP_|SF_|AZ_)/, '');
const norm = (n) => n.toLowerCase().replace(/[^a-z0-9]/g, '');
const overlap = (name) => {
  const hits = existingNames.get(norm(stripPrefix(name))) ?? [];
  if (!hits.length) return null;
  const fam = FAMILY[name.match(/^(CRM_|DESK_|HS_|SAP_|SF_|AZ_)/)?.[1]];
  const same = fam ? hits.filter((h) => h.startsWith(fam + ':')) : [];
  return { sameSystem: same, nameCollision: hits.filter((h) => !same.includes(h)) };
};

/* --- assemble structured JSON --- */
const out = { sourceSystems: [], conformedAreas: [], joins: JOINS, overlap: [] };
for (const id of SRC) {
  const tables = Object.keys(T).filter((t) => T[t].d === id);
  out.sourceSystems.push({
    id, label: D[id], tableCount: tables.length,
    tables: tables.map((t) => ({
      name: t,
      columnCount: T[t].cols.length,
      pk: T[t].cols.filter((c) => c.key?.startsWith('PK')).map((c) => c.name),
      columns: T[t].cols.map((c) => ({ name: c.name, type: ty(c.type), key: c.key })),
      landsIn: landsIn(t),
      existingAppMatch: overlap(t),
    })),
  });
}
for (const id of CON) {
  const tables = Object.keys(T).filter((t) => T[t].d === id);
  out.conformedAreas.push({
    id, label: D[id], tableCount: tables.length,
    tables: tables.map((t) => ({
      name: t,
      columnCount: T[t].cols.length,
      pk: T[t].cols.filter((c) => c.key?.startsWith('PK')).map((c) => c.name),
      columns: T[t].cols.map((c) => ({ name: c.name, type: ty(c.type), key: c.key })),
      sourcedFrom: M[t] ?? null,
      isGap: (M[t] ?? '').startsWith('GAP'),
    })),
  });
}
for (const sys of out.sourceSystems) {
  for (const t of sys.tables) if (t.existingAppMatch) out.overlap.push({ finepick: t.name, app: t.existingAppMatch });
}

/* --- human-readable summary --- */
const L = [];
const line = (s = '') => L.push(s);
line('FINEPICK SCHEMA — extracted from temp/finepick_source_and_conformed_schema.html');
line(`Extracted: ${new Date().toISOString()}`);
line('='.repeat(78));
const nSrc = Object.keys(T).filter(isSrc).length;
const nCon = Object.keys(T).length - nSrc;
const nGap = out.conformedAreas.flatMap((a) => a.tables).filter((t) => t.isGap).length;
line(`OVERVIEW: ${nSrc} source tables (${SRC.length} systems) · ${nCon} conformed FinePick tables (${CON.length} subject areas) · ${JOINS.length} joins · ${nGap} conformed tables flagged GAP (no source yet)`);
line('');
line('PART 1 — SOURCE SYSTEM TABLES (raw)');
line('-'.repeat(78));
for (const sys of out.sourceSystems) {
  line('');
  line(`■ ${sys.label} [${sys.id}] — ${sys.tableCount} tables`);
  for (const t of sys.tables) {
    const pk = t.pk.length ? `PK ${t.pk.join('+')}` : 'no PK';
    const dup = t.existingAppMatch?.sameSystem.length
      ? `  [app already has: ${t.existingAppMatch.sameSystem.join(', ')}]`
      : '';
    line(`  ${t.name} — ${t.columnCount} cols (${pk})${dup}`);
    line(`    cols: ${t.columns.map((c) => `${c.name}:${c.type}${c.key ? ':' + c.key : ''}`).join(', ')}`);
    if (t.landsIn.length) line(`    lands in → ${t.landsIn.join(', ')}`);
  }
}
line('');
line('PART 2 — CONFORMED FINEPICK MODEL (star-schema subject areas)');
line('-'.repeat(78));
for (const a of out.conformedAreas) {
  line('');
  line(`■ ${a.label} [${a.id}] — ${a.tableCount} tables`);
  for (const t of a.tables) {
    const pk = t.pk.length ? `PK ${t.pk.join('+')}` : 'no PK';
    line(`  ${t.name} — ${t.columnCount} cols (${pk})`);
    line(`    cols: ${t.columns.map((c) => `${c.name}:${c.type}${c.key ? ':' + c.key : ''}`).join(', ')}`);
    line(`    sourced from ← ${t.sourcedFrom ?? '—'}`);
  }
}
line('');
line('PART 3 — JOINS (parent ||--o{ child on column)');
line('-'.repeat(78));
for (const j of JOINS) line(`  ${j.child}.${j.column} → ${j.parent}`);
line('');
line('PART 4 — OVERLAP WITH EXISTING APP data/source-tables.json');
line('-'.repeat(78));
const sameSys = out.overlap.filter((o) => o.app.sameSystem.length);
const collOnly = out.overlap.filter((o) => !o.app.sameSystem.length);
line('Same-system matches (already represented in the app, different shape):');
if (sameSys.length) for (const o of sameSys) line(`  ${o.finepick}  ≈  ${o.app.sameSystem.join(', ')}`);
else line('  none');
line('Name collisions only (different source system — same table name, different data):');
if (collOnly.length) for (const o of collOnly) line(`  ${o.finepick}  ≠  ${o.app.nameCollision.join(', ')}`);
else line('  none');

writeFileSync(ROOT + 'temp/finepick-extracted.json', JSON.stringify(out, null, 2));
writeFileSync(ROOT + 'temp/finepick-tables-summary.txt', L.join('\n') + '\n');
console.log(`OK — ${Object.keys(T).length} tables (${nSrc} src / ${nCon} conformed), ${JOINS.length} joins, ${out.overlap.length} overlaps`);
console.log('wrote temp/finepick-tables-summary.txt and temp/finepick-extracted.json');
