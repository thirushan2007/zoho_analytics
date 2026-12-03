---
name: figma-to-analytics-proto
description: >-
  Implement a Figma screen or component in the Zoho Analytics proto (vanilla
  Vite, za-* design system). Adapts Figma/MCP output to existing helpers and
  tokens — no Tailwind. Use when the user pastes a Figma URL, asks to implement
  a design, or build a screen from Figma in Analytics-proto.
---

# Figma → Analytics proto

## Instructions

1. If the Figma design-to-code skill / MCP is available, load it and fetch design context for the node — treat output as **reference**, not final code.
2. Locate an existing product flow via [docs/module-registry.md](../../../docs/module-registry.md) (hierarchy path → files / grep) before inventing a new pane structure.
3. Map controls to existing DS helpers ([docs/design-system.md](../../../docs/design-system.md)). For use/styling, follow skill `style-za-component` ([docs/component-styling.md](../../../docs/component-styling.md)); copy patterns from [docs/component-registry.md](../../../docs/component-registry.md).
4. If a control is missing, follow skill `add-ds-component` **before** page-local markup.
5. For a new screen, follow [docs/add-page.md](../../../docs/add-page.md) (route + page CSS + register); update [docs/module-registry.md](../../../docs/module-registry.md).
6. Map Figma colors/spacing to closest `--za-*` tokens. Page CSS = layout only.
7. Icons: reuse sprite ids via `icon()` ([docs/icons.md](../../../docs/icons.md)).
8. Themes: semantic surface tokens so Dark / Light / Night work.
9. Implement Figma empty / error / hover / action states from the design; do not invent adjacent out-of-scope screens (`.claude/rules/ui-states.md`).
10. Finish with [docs/qa-checklist.md](../../../docs/qa-checklist.md) (a11y + menus + UI states + no `title=` truncates).

## Never

- Paste Tailwind utility classes or MCP “ready” React/Tailwind trees
- Invent page-local buttons, menus, badges, or search fields
- Hardcode hex / design px in `css/pages/`
- Ship happy path only — skip empty, error, or hover states
- Invent flows outside the approved Figma/brief scope
- Write before user approval ([docs/agent-restrictions.md](../../../docs/agent-restrictions.md))
