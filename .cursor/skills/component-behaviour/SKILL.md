---
name: component-behaviour
description: >-
  Apply Zoho Analytics proto product interaction behaviours: list view editing
  in right pane, hover-revealed delete, nested pane replace+back, + Add new
  link rows, anchored popovers, Ask Zia responsiveness, shared NLP flows. Use
  when building or editing pages, panes, lists, Zia, or NLP features.
---

# Component behaviour

Reuse product interaction patterns consistently across modules. If a behaviour is defined here, do not invent a parallel pattern unless the user approves an exception.

## When to use

- New or edited **list + detail** flows
- **Right pane** settings, share, manage, edit
- Repeatable **row lists** (conditions, factors, fields)
- **Select / popover** pickers on inputs
- **Zia** surfaces (full page or embedded)
- **NLP** features: Forecast, Trendline, Clustering, Anomaly / Outlier

## DS mapping (proto)

| Behaviour | Use |
|-----------|-----|
| Right pane shell | `rightPane()` / `createRightPane()` — `js/components/right-pane.js`, `css/za-design-system/right-pane.css` |
| Back in pane | `showBack: true` or `.za-right-pane__back` (see `share-view-pane.js`) |
| List + row actions | `table.js` + `za-table` — hover row chrome in `table.css` |
| + Add new | `link({ label: '+ Add new' })` → `za-link` — not `button({ primary })` |
| Anchored menu | `createPopupMenu()` / `createDropdownMenu()` — `popup-menu.js` |
| 2px anchor gap | `var(--za-gap-xs)` below trigger (flip when clipped) |

Reference panes: `js/pages/explorer/manage-share-details-pane.js`, `shared-details-pane.js`, `more-info-pane.js`, `share-view-pane.js` (back).

---

## Common behaviours

### List view

1. **Editing:** selecting a list item for edit/settings opens the **right pane** with that item’s form or detail — not a modal stack on top of another pane.
2. **Deletion:** destructive row actions (delete, remove) are **hidden by default** and shown on **row hover** (or keyboard focus within the row). Wire with DS table row hover classes; do not leave delete icons always visible in dense lists.
3. **Design view / list mode:** some modules offer canvas vs list. **Ask the user** whether both modes are in scope before adding toggle chrome.

### Right pane

1. **Single pane slot:** one right pane at a time. Deeper steps **replace** body content (slide L→R forward, R→L back) — never render pane-on-pane.
2. **Back:** when drilling into sub-settings, show **Back** in the pane header and restore the previous pane content (title + body) on back — do not close the whole pane unless the user dismisses it.
3. **Layout:** pick one primary form layout per pane (horizontal label+control pairs **or** vertical stacks). Mix only when Figma / brief shows mixed fields for a reason.
4. **Scrolling:** `overflow` on `.za-right-pane__body`, not the page shell. Long lists inside the pane get a **masked scroll region** (fade or fixed header/footer) so header/actions stay put.

### Add new (repeatable rows)

At the end of a list of similar rows:

```js
import { link } from '../components/link.js';

// ✅ GOOD — text link at list end
`${rowsHtml}
 <div class="my-pane__add-row">${link({ label: '+ Add new' })}</div>`

// ❌ BAD — button for repetitive add
button({ label: 'Add new', primary: true })
```

Append a new empty row template on click; support empty/error states for zero rows if the flow allows starting empty.

### Input popover / dropdown

- Open via `createPopupMenu()` / `createDropdownMenu()` positioned from the **trigger element** (input, select field, or icon button).
- **Default:** 2px below the trigger (`--za-gap-xs`).
- **Flip:** if bottom space is insufficient, or pane width/height changes, reposition above or to the left with the same 2px gap.
- Do not use page-local absolutely positioned `<div>` menus outside popup-menu helpers.

---

## Module behaviours

### Ask Zia

- UI must work at **all breakpoints** and contexts: `#/zia`, copilot strip, inline Ask Zia on dashboard/editor, supporting widgets on other pages.
- Reuse `zaZiaCopilot` sprites/helpers and existing Zia page CSS; test narrow right pane and collapsed sidebar.
- Cover empty, loading, and error states for prompts/responses (see `ui-states` rule).

### NLP — shared interaction pattern

These features **share one interaction shell**:

- Forecast
- Trendline
- Clustering
- Anomaly / Outlier

When adding or editing any NLP flow:

1. Start from the closest existing NLP or analytics pane in the repo.
2. Use the same list → right-pane edit, **+ Add new** link, and anchored pickers as other NLP screens.
3. Do not fork a one-off wizard or modal chain for a single NLP type unless the user explicitly requests it.

---

## Checklist (before shipping UI)

- [ ] List edit opens in right pane (not stacked panes)
- [ ] Delete hidden until row hover/focus
- [ ] Repeatable adds use `+ Add new` `za-link`
- [ ] Popovers anchored with 2px gap; flip when clipped
- [ ] Pane body scrolls internally; long lists masked/scrolled
- [ ] Back navigation for nested pane steps
- [ ] Zia / NLP tested in narrow layout if in scope
- [ ] DS helpers only — no page-local interaction chrome

See also: [docs/qa-checklist.md](../../docs/qa-checklist.md) · [docs/design-system.md](../../docs/design-system.md)
