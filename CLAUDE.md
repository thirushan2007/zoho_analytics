# Zoho Analytics Proto — Claude Instructions

Team-wide instructions for Claude when working in this repository.

**Canonical agent entrypoint:** [AGENTS.md](AGENTS.md) — follow that file for folder map, skills, and how-to links. This `CLAUDE.md` is the Claude-facing mirror.

## Project overview

Interactive HTML/CSS/JS **prototype** of the Zoho Analytics product shell and design system. Built with Vite (vanilla ESM — **no React**).

Figma: **Design System — Zoho Analytics**. Screens: [Analytics Proto — Screens](https://www.figma.com/design/O6sOllstIKv6I927u1lsaf).

## Rules

Coding and agent policies live in `.claude/rules/` (always apply). Cursor equivalents: `.cursor/rules/`.

| Rule file | Covers |
|-----------|--------|
| `agent-restrictions.md` | Read freely; **write only after user approval**; delete only with confirmation |
| `design-system-restrictions.md` | Official DS: **read yes, write no**; staging in `ai-design-components/` |
| `feature-css.md` | New features: `css/<feature>/` folders — not flat `css/pages/` |
| `design-system.md` | Use `za-*` / helpers; menus via popup-menu; tokens only in page CSS |
| `accessibility.md` | Keyboard, ARIA, `--za-focus-ring`, dialogs, tabs, toggles |
| `ui-states.md` | Empty, error, hover, action, edge cases, scope constraints |
| `component-behaviour.md` | List view, right pane, + Add new, popovers, Zia, NLP patterns |

## Hard rules (always apply)

1. **Design system everywhere** — `za-*` / `js/components/` helpers. If missing, add to the DS first (or stage under `ai-design-components/` then promote). See [docs/design-system.md](docs/design-system.md).
2. **Accessibility** — named controls, keyboard paths, `:focus-visible` via `--za-focus-ring`.
3. **Page CSS = layout only** — `--za-*` tokens only; no raw hex / design px. **New features:** use `css/<feature>/` (see [docs/add-page.md](docs/add-page.md)).
4. **Menus** — only `createDropdownMenu` / `createPopupMenu` (Menu Options). No page-local dropdown chrome.
5. **No Tailwind** from Figma MCP — adapt to `za-*` + `--za-*`.
6. **Read / write / delete** — Read freely (including DS). **Official DS: read yes, write no** unless user explicitly approves DS paths (see `.claude/rules/design-system-restrictions.md`). Other writes only after user approval. **Delete** (especially DS/shell) only after explicit confirmation. Full policy: [docs/agent-restrictions.md](docs/agent-restrictions.md).
7. **UI states coverage** — empty, error, hover, action, edge cases, and scope constraints — not only the happy path. See `.claude/rules/ui-states.md`.

## Docs map

| Need | Doc |
|------|-----|
| Architecture / router | [docs/architecture.md](docs/architecture.md) |
| Add a page | [docs/add-page.md](docs/add-page.md) |
| Product flows (Explorer > Share > …) | [docs/module-registry.md](docs/module-registry.md) |
| Where DS controls are used | [docs/component-registry.md](docs/component-registry.md) |
| Style a control | [docs/component-styling.md](docs/component-styling.md) |
| Routes | [docs/routes-inventory.md](docs/routes-inventory.md) |
| QA | [docs/qa-checklist.md](docs/qa-checklist.md) |
| Restrictions | [docs/agent-restrictions.md](docs/agent-restrictions.md) |
| AI Design Components (agent staging) | [`ai-design-components/`](ai-design-components/) · showcase `#/ai-design-components` — **components only**, never pages |

## Skills

Workflow skills live in `.claude/skills/` (Claude) and `.cursor/skills/` (Cursor):

| Skill | Use when |
|-------|----------|
| `add-analytics-page` | New hash route / screen |
| `add-ds-component` | Missing `za-*` control |
| `style-za-component` | Use or restyle a DS control |
| `figma-to-analytics-proto` | Figma URL → implement screen |
| `review-analytics-ui` | DS / a11y compliance review |
| `component-behaviour` | List/pane/add-row/popover/Zia/NLP interaction patterns |
| `stage-ai-components` | Merge / detect agent controls → `ai-design-components/` (notify wiring) |

Always respect [docs/agent-restrictions.md](docs/agent-restrictions.md): read freely; write only after approval.

## Do not

- Invent page-local lookalikes of DS controls
- Hardcode colors/spacing in `css/pages/`
- Use native `title=` for truncated labels
- Assume React / JSX
- Write files before user approval
- Delete DS / shell / shared assets without asking
- Commit or push unless the user asks

## Run locally

```bash
npm install
npm run dev
```

Default route: `#/explorer`. Setup: [README.md](README.md).
