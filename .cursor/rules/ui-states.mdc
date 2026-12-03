---
description: Cover empty, error, hover, action, edge-case, and scope-constraint UI states
alwaysApply: true
---

# UI states coverage (hard rule)

When creating or editing product UI (pages, panels, dialogs, DS controls), cover the full state set — not only the happy path. Reuse DS helpers and tokens; do not invent page-local empty/error/hover chrome. If a shared control is missing, add it to the design system first (`add-ds-component`).

## Required

| State | Expectation |
|---|---|
| Empty | No-data / no-results / first-use empty (message + CTA when the flow needs one); reuse empty illustrations via `icon()` / `emptyStates.svg` when appropriate |
| Error | Inline field errors (`aria-invalid` + `aria-describedby`), page/panel failure, destructive confirm; use `za-alert` / `za-note` / dialog patterns — no silent failure |
| Hover | Interactive controls show DS hover (buttons, rows, menu options, links); no page-local hover chrome |
| Action | Default · hover · active/pressed · selected · focus-visible · disabled · loading/busy where the control supports them |
| Edge cases | Long labels (truncate + tooltip), zero/one/many items, filtered-to-empty, overflow menus, keyboard-only paths |
| Scope constraints | Stay inside approved Figma/brief/feature scope; do not invent adjacent flows; still cover in-scope limits (disabled actions, permissions, max selection, no-match search) |

```js
// ❌ BAD — only happy-path list
renderList(items) // crashes or blank when items.length === 0

// ✅ GOOD — empty + error + interaction states planned
if (error) return errorPanel(...)
if (!items.length) return emptyState(...)
return listWithRowHoverAndActions(items)
```

Verify with [docs/qa-checklist.md](../../docs/qa-checklist.md) → **UI states**.
