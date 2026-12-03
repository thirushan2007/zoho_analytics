# Agent guide — Zoho Analytics Proto

Vite **vanilla** HTML/CSS/JS prototype of the Zoho Analytics product shell and design system. Not the production Analytics app. No React.

Claude: use [CLAUDE.md](CLAUDE.md) (same hard rules and [agent restrictions](docs/agent-restrictions.md)).

Figma: **Design System — Zoho Analytics**. Screen mocks: [Analytics Proto — Screens](https://www.figma.com/design/O6sOllstIKv6I927u1lsaf).

## Hard rules

1. **Design system everywhere** — use `za-*` / helpers under `js/components/`. If missing, add to the DS first (or stage under `ai-design-components/` then promote). See [docs/design-system.md](docs/design-system.md) and `.cursor/rules/design-system-components.mdc`.
2. **Accessibility** — named controls, keyboard paths, `:focus-visible` via `--za-focus-ring`. See `.cursor/rules/accessibility.mdc`.
3. **Page CSS = layout only** — tokens (`--za-*`) only; no raw hex / design px. **New features:** `css/<feature>/` folder (see [docs/add-page.md](docs/add-page.md)). Legacy flat files remain in `css/pages/`.
4. **Menus** — only `createDropdownMenu` / `createPopupMenu` (Menu Options variants). No page-local dropdown chrome.
5. **No Tailwind** from Figma MCP — adapt to `za-*` + `--za-*`.
6. **Read / write / delete** — Read freely (including DS). **Official DS: read yes, write no** unless user explicitly approves DS paths (see `.cursor/rules/design-system-restrictions.mdc`). Other writes only after user approval. **Delete** (especially DS) only with explicit confirmation. See [docs/agent-restrictions.md](docs/agent-restrictions.md).
7. **UI states coverage** — empty, error, hover, action, edge cases, and scope constraints — not only the happy path. See `.cursor/rules/ui-states.mdc`.

## Where things live

| Need | Location |
|------|----------|
| Route page modules | `pages/*.js` |
| Page-local feature JS | `js/pages/<feature>/` (e.g. explorer panes) |
| Page layout CSS | **New:** `css/<feature>/*.css` · **Legacy:** `css/pages/*.css` (link from `index.html`) |
| DS styles | `css/za-design-system/*.css` |
| DS + shell helpers | `js/components/` |
| Bootstrap / routes | `js/main.js` |
| Hash router | `js/router.js` |
| Icons | `js/icons.js` + `images/icons/*.svg` |
| Themes | `js/theme.js` + `data-za-theme` |
| Showcase | `#/components` → `pages/components.js` |
| AI Design Components (agent staging) | `#/ai-design-components` → `pages/ai-design-components.js`; helpers in `ai-design-components/js/` + `css/` — **components only**, never pages |

## How to…

| Task | Doc / skill |
|------|-------------|
| Understand shell & router | [docs/architecture.md](docs/architecture.md) |
| Add a new screen / route | [docs/add-page.md](docs/add-page.md) · skill `add-analytics-page` · rule `feature-css.mdc` |
| Add a DS control | [docs/design-system.md](docs/design-system.md) · skill `add-ds-component` |
| Style a DS control | [docs/component-styling.md](docs/component-styling.md) · skill `style-za-component` |
| Find a product flow / pane | [docs/module-registry.md](docs/module-registry.md) |
| Find where a control is used | [docs/component-registry.md](docs/component-registry.md) |
| Icons / sprites | [docs/icons.md](docs/icons.md) |
| Route inventory | [docs/routes-inventory.md](docs/routes-inventory.md) |
| Verify UI work | [docs/qa-checklist.md](docs/qa-checklist.md) · skill `review-analytics-ui` |
| List / pane / NLP interaction patterns | skill `component-behaviour` · `.cursor/rules/component-behaviour.mdc` |
| Read / write / delete policy | [docs/agent-restrictions.md](docs/agent-restrictions.md) · DS: `.cursor/rules/design-system-restrictions.mdc` |
| Figma → this repo | skill `figma-to-analytics-proto` |
| Detect / stage AI components (merge) | skill `stage-ai-components` · `npm run detect:ai-components` |

## Figma → code

Treat MCP / design-context output as **reference**. Rebuild with existing helpers and tokens. Do not paste Tailwind or invent parallel page widgets.

## Do not

- Invent page-local lookalikes of buttons, inputs, tabs, badges, menus, etc.
- Hardcode colors/spacing in `css/pages/`
- Use native `title=` for truncated labels — use truncate tooltips
- Assume React / JSX
- Write or edit files before the user approves the change ([agent-restrictions.md](docs/agent-restrictions.md))
- Commit or push unless the user explicitly asks
- Delete design-system / shell / shared assets without asking the user first

## Run locally

```bash
npm install
npm run dev
```

Default route: `#/explorer`. Setup details: [README.md](README.md).
