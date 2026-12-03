---
name: review-analytics-ui
description: >-
  Review Analytics proto UI for design-system compliance, token usage, menus,
  and accessibility. Use when the user asks to review a page, check DS
  compliance, a11y check, or audit za-* usage in Analytics-proto.
---

# Review Analytics proto UI

## Instructions

1. Scope the review to the files/routes the user named (or the current diff).
2. Walk [docs/qa-checklist.md](../../../docs/qa-checklist.md) item by item.
3. Cross-check hard rules in `.claude/rules/design-system.md`, `.claude/rules/accessibility.md`, and `.claude/rules/ui-states.md`. For DS controls, follow [docs/component-styling.md](../../../docs/component-styling.md) / skill `style-za-component` (helper + DS CSS as source of truth).
4. Report **actionable findings only**, each with file path and line when possible.
5. Group by severity: blocker (wrong control / a11y break / missing empty or error) → should-fix (tokens, menus, hover/action) → nit.
6. Do not rewrite large areas unless the user asked for fixes — review first, then offer to patch. **Write fixes only after user approval** ([docs/agent-restrictions.md](../../../docs/agent-restrictions.md)).

## Look specifically for

- Page-local lookalikes of DS controls
- Custom dropdown / context-menu chrome outside `popup-menu`
- Raw hex or design px in `css/pages/`
- Missing `aria-label` on icon-only buttons; `outline: none` without `--za-focus-ring`
- Native `title=` on truncated labels
- Routes/CSS not registered or linked
- Missing empty / no-results / first-use empty; silent failures without error UI
- Missing DS hover or action states (disabled, selected, loading) on interactive controls
- Out-of-scope invented flows, or in-scope limits not reflected (permissions, max selection, no-match)
