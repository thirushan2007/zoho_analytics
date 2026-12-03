---
name: add-ds-component
description: >-
  Add a missing Zoho Analytics design-system (za-*) control to the Analytics
  proto. Creates css/za-design-system styles, links index.html, optional
  js/components helper, and registers a sample on #/components. Use when a
  control is missing, the user asks for a new DS component, or page work would
  otherwise invent a page-local lookalike.
---

# Add design-system component

## Instructions

1. Confirm no existing match in `#/components`, `css/za-design-system/`, or `js/components/` — see [docs/design-system.md](../../../docs/design-system.md).
2. Add tokens to `colors.css` / `spacing.css` / `typography.css` if needed (`--za-*` only).
3. Create `css/za-design-system/<name>.css` and **link it from `index.html`** after existing DS sheets.
4. Add a shared helper in `js/components/<name>.js` when markup is non-trivial; export from the barrel if other helpers do.
5. Register a showcase section in `pages/components.js` so `#/components` demos it (include `init()` wiring if interactive).
6. Only then consume the control from product pages.
7. Menus must stay on `popup-menu` Menu Options variants — do not create parallel menu chrome.
8. Meet a11y: named controls, keyboard, `--za-focus-ring` (see `.claude/rules/accessibility.md`).
9. Update the helper lookup in [docs/design-system.md](../../../docs/design-system.md) and [docs/component-styling.md](../../../docs/component-styling.md), and add **Used in** paths in [docs/component-registry.md](../../../docs/component-registry.md).

## Never

- Ship a one-off page class that duplicates DS look
- Paste Tailwind from Figma MCP
- Write before user approval ([docs/agent-restrictions.md](../../../docs/agent-restrictions.md))
