---
description: Accessibility is required on every design-system component and product UI
alwaysApply: true
---

# Accessibility (hard rule)

Every DS component and product surface must be usable with keyboard and assistive tech. This applies to **all** pages, panels, dialogs, and new components — not a one-off.

Helpers: `js/components/a11y.js` · tokens `--za-focus-ring` · styles `css/za-design-system/a11y.css`

## Required

- Native controls (`button`, `a`, `input`) over clickable `div`s
- Accessible name: visible label, or `aria-label` when icon-only
- `:focus-visible` uses `var(--za-focus-ring)` — never `outline: none` with no replacement
- Dialogs / alerts: `role="dialog|alertdialog"`, `aria-labelledby`, focus trap, Escape, restore focus
- Menus: `createDropdownMenu` / `createPopupMenu` — arrow keys, `aria-expanded` on the trigger
- Tabs: roving `tabindex`, arrow keys via `initTabs()`
- Toggles: `role="switch"` + `aria-checked`
- Errors: `aria-invalid` + `aria-describedby` on the field
- Decorative icons: `aria-hidden="true"` (`icon()` default)

```js
// ❌ BAD
<button class="icon-btn"></button>
<div onclick="…">Open</div>

// ✅ GOOD
button({ ariaLabel: 'More options', ariaHaspopup: 'menu', ariaExpanded: false })
```

Do not invent page-local focus rings or custom `title=` tooltips — use DS tokens and truncate tooltips.
