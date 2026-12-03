---
name: style-za-component
description: >-
  Use or restyle Zoho Analytics proto za-* design-system controls (buttons,
  inputs, tabs, menus, panes, widgets, tables, dialogs, etc.). Prefer helpers
  and DS CSS; read source for API/variants. Use when building, styling,
  theming, or fixing any Analytics-proto DS component.
---

# Style a ZA component

Do **not** invent page-local lookalikes. Use existing helpers; change look only in the design system.

## Steps

1. **Identify** the control from the request, Figma, or existing `za-*` class.
2. **Look up** the helper in [docs/component-styling.md](../../../docs/component-styling.md) or [docs/design-system.md](../../../docs/design-system.md) (Shared helpers / Component map). For real usage examples, open [docs/component-registry.md](../../../docs/component-registry.md).
3. **Read source** before coding:
   - `js/components/<name>.js` — exports and options
   - `css/za-design-system/<name>.css` — variants, modifiers, `--za-*` tokens
   - A **Product** file from the registry — copy established patterns  
   Do not invent props or class names.
4. **Use the helper** in page/shell markup. Page CSS may only **place or size** the control.
5. **Restyle** only in `css/za-design-system/<name>.css` (or add tokens in `colors.css` / `spacing.css` / `typography.css`). Keep Dark / Light / Night working via semantic tokens.
6. **Menus** — only `createDropdownMenu` / `createPopupMenu` (`popup-menu.js`). No custom dropdown chrome.
7. **Missing control** — stop and use skill `add-ds-component` before shipping a page-local widget.
8. **A11y** — accessible name, keyboard path, `:focus-visible` + `var(--za-focus-ring)`.
9. **Verify** on `#/components` when the control is shared; smoke the page route for product use.

## Rules

- Tokens only (`--za-*`); no Tailwind; no raw hex for control chrome in `css/pages/`
- Prefer `#/components` + live helper/CSS over memorized APIs
- Truncated labels: truncate tooltip / `data-tooltip` — never native `title=`
- **Write only after user approval** — [docs/agent-restrictions.md](../../../docs/agent-restrictions.md)
