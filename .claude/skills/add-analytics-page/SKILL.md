---
name: add-analytics-page
description: >-
  Add a new hash-routed screen to the Zoho Analytics proto (Vite vanilla).
  Creates pages/*.js with render/init, registers the route in js/main.js,
  optional css/<feature>/ layout CSS and sidebar nav. Use when the user asks for a
  new page, new route, new screen, or new Analytics proto view.
---

# Add Analytics proto page

## Instructions

1. Read [docs/add-page.md](../../../docs/add-page.md) and follow its checklist end-to-end.
2. Create `pages/<name>.js` exporting `render()` and `init()` (optional `destroy()`).
3. Register in `js/main.js`: `register('/path', () => import('../pages/<name>.js'))`.
4. If layout CSS is needed: create **`css/<feature>/`** (kebab-case folder) with `<feature>.css` (+ pane CSS as needed). **Only** `--za-*` tokens; link from `index.html`. Do **not** add new files under `css/pages/`.
5. If primary nav should show it: update `NAV_ITEMS` in `js/components/sidebar.js` with an existing sprite id ([docs/icons.md](../../../docs/icons.md)).
6. Use DS helpers from `js/components/` — never invent page-local controls or menus.
7. Cover UI states: empty / no-results, error, hover, action (disabled/selected/loading), edge cases, and stay in approved scope (`.claude/rules/ui-states.md`).
8. Add a row to [docs/routes-inventory.md](../../../docs/routes-inventory.md).
9. Add hierarchy rows to [docs/module-registry.md](../../../docs/module-registry.md) (path, files, entry, grep keywords) for the page and any panes/subflows.
10. Smoke-check `#/<path>` and run [docs/qa-checklist.md](../../../docs/qa-checklist.md) (include **UI states**).

## Hard constraints

- Vanilla ESM only (no React).
- Menus: `createDropdownMenu` / `createPopupMenu` only.
- No Tailwind; no raw hex in page CSS.
- Empty and error paths required — not happy path only.
- **Write only after user approval** — see [docs/agent-restrictions.md](../../../docs/agent-restrictions.md).
