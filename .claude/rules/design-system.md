---
description: Hard rule — use ZA design-system components everywhere; create missing ones in the DS
alwaysApply: true
---

# Design-system components (hard rule)

**Every** product UI surface in this repo must use Zoho Analytics design-system components (`za-*` / shared helpers under `js/components/`). This applies to all pages, panels, dialogs, mocks, and feature prototypes — including new screens like Semantic Model / Metrics.

Full guidance: [docs/design-system.md](../../docs/design-system.md) · showcase `#/components`

## Required workflow

1. **Find** — Check `#/components`, `css/za-design-system/`, and `js/components/` for an existing control.
2. **Reuse** — Use the DS class / helper. Page CSS may only layout or lightly place it.
3. **If missing — stage or promote with explicit approval**, do not invent a page-local lookalike:
   - **Default:** propose **`ai-design-components/`** (staging after user approval)
   - **Official DS** (`css/za-design-system/`, `js/components/`, `pages/components.js`): **read yes, write no** unless user explicitly approves — see [design-system-restrictions.md](./design-system-restrictions.md)
   - When approved for official DS: styles in `css/za-design-system/<name>.css`, helper in `js/components/`, sample in `pages/components.js`, link from `index.html`
4. **Only then** consume it from the page.

## Never

- One-off page classes that duplicate DS look (`sm-stat`, `rp-link`, custom badges, custom search fields, custom tabs, etc.)
- Hardcoded hex / raw design px in `css/pages/*.css` — tokens only
- Tailwind pasted from Figma MCP — adapt to `za-*` + `--za-*`
- Native `title=` for truncated labels — use truncate tooltip
- Custom dropdown / help / overflow menus — use `popup-menu` helpers (Menu Options only; no custom context-menu / select-list chrome)
- Missing accessibility — every control needs a name, keyboard path, and `:focus-visible` via `--za-focus-ring` (see accessibility rule)

```js
// ❌ BAD — page invents its own “widget”
`<div class="sm-stat"><span class="sm-stat__value">12</span>…</div>`

// ✅ GOOD — use DS widget (or create za-widget helper if markup should be shared)
`<div class="za-widget za-widget--cornflower">…</div>`
```

```css
/* ❌ BAD */
.foo { padding: 16px; color: #666; border-radius: 8px; }

/* ✅ GOOD */
.foo {
  padding: var(--za-pad-m);
  color: var(--za-text-secondary);
  border-radius: var(--za-radius-m);
}
```

## Component map (start here)

| Need | Use |
|------|-----|
| Button | `za-btn` / `--primary` / `--secondary` |
| Link / text action | `za-link` |
| Status pill | `za-status` |
| Widget / KPI card | `za-widget` / `za-widget--*` |
| Input / search / select | `searchField()` / `textField()` / `selectField()` |
| Tabs | `tabs()` + `initTabs()` |
| Checkbox | `checkbox()` |
| Dialog | `za-dialog` |
| Right pane | `za-right-pane` |
| Side pane | `za-side-pane` / `initSidePane()` |
| Table | `za-table` |
| **Menus / dropdowns** | `popup-menu` via `createPopupMenu()` / `createDropdownMenu()` / `menuOption()` |
| Tag / note / alert / toast | `za-tag` / `za-note` / `za-alert` / `za-notification` |
| Icons | `icon()` from `js/icons.js` |

## Menus (hard rule)

**All** dropdown menus, select pickers, overflow/more menus, help menus, and workspace switchers **must** use the Pop up — Menu component with Figma Menu Options constraints only:

- Styles: `css/za-design-system/popup-menu.css`
- Helpers: `js/components/popup-menu.js`
  - `createDropdownMenu(items)` — simple lists (Data / Line / Link rows)
  - `createPopupMenu({ heading?, items, … })` — search / checkbox / Ok·Cancel lists
  - `menuOption({ variant })` — Heading · Data · Data Hover · Search · Font · Line · Link · Link Hover
- Showcase: `#/components` → **Pop up — Menu** (includes **no-heading** variants)

Do **not** invent page-local menu markup, context-menu chrome, or dropdown-select lists outside these options.

```js
// ❌ BAD
`<div class="my-dropdown"><a>Item</a></div>`

// ✅ GOOD
import { createDropdownMenu } from '../js/components/popup-menu.js';
const menu = createDropdownMenu([
  { label: 'Open', onClick: () => {} },
  'divider',
  { label: 'Delete', onClick: () => {} },
]);
btn.addEventListener('click', (e) => menu.toggle(e.currentTarget));
```

## Allowed page-only CSS

Layout chrome only: grids, split panes, scroll regions, structural `calc` / `minmax` / fixed column widths. Still tokenized for color, type, space, radius, shadow.
