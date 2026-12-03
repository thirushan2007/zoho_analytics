/* ============================================================
   source-tables.js — Source tables endpoint (mock)

   Fetches data/source-tables.json once and exposes the same
   shape ontology-model.js used to define statically:
   SOURCES / SOURCE_TABLES / sourceTableById. The JSON is the
   single source of truth for raw tables — the Data → Tables
   list, the ontology create pane, and field mapping all read
   from here. Grouped by source in the JSON; Desk / Projects
   groups are placeholders until their real module lists land.

   Exports are live bindings: they start empty and are
   reassigned when the fetch resolves. Consumers read them at
   call time (inside functions), never at module-eval time.
   ============================================================ */

export let SOURCES = {};
export let SOURCE_TABLES = [];
export let sourceTableById = {};

let loadPromise = null;

function apply(data) {
  const sources = data?.sources ?? [];
  SOURCES = Object.fromEntries(
    sources.map((s) => [s.id, { id: s.id, label: s.label, fullLabel: s.fullLabel }]),
  );
  /* Labels render as stored — the JSON enforces uniqueness, carrying
     the source suffix only on cross-source name collisions
     ("Contacts (Zoho CRM)"); unique names stay bare. */
   SOURCE_TABLES = sources.flatMap((s) =>
     (s.tables ?? []).map((t) => ({
       id: t.id,
       source: s.id,
       label: t.label,
       rows: t.rows,
        /* Pass column objects through whole (key, lookup, priority,
           sortOrder, description…) so the model definer and field
           mapping can read them; only the type default is applied. */
        columns: (t.columns ?? []).map((c) => ({ ...c, type: c.type ?? 'Text' })),
     })),
   );
  sourceTableById = Object.fromEntries(SOURCE_TABLES.map((t) => [t.id, t]));
}

/** Fetch the JSON once (cached promise). Resolves whether or not
    the fetch succeeds — on failure the exports stay empty. */
export function loadSourceTables() {
  if (!loadPromise) {
    loadPromise = fetch('data/source-tables.json')
      .then((res) => {
        if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
        return res.json();
      })
      .then(apply)
      .catch((err) => {
        console.error('[source-tables] failed to load data/source-tables.json', err);
      });
  }
  return loadPromise;
}
