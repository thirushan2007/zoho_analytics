# Zoho Analytics Proto

Interactive HTML/CSS/JS prototype of the Zoho Analytics product shell and design system. Built with Vite (vanilla modules — no React).

Figma source: **Design System — Zoho Analytics**. Screen mocks live in [Analytics Proto — Screens](https://www.figma.com/design/O6sOllstIKv6I927u1lsaf).

## Prerequisites

| Tool | Version |
|------|---------|
| **Node.js** | 18+ (Node 20 or 22 recommended) |
| **npm** | Comes with Node |

Check versions:

```bash
node -v
npm -v
```

### If Node is missing or outdated (Volta)

Install [Volta](https://volta.sh), then Node, and put Volta on your PATH:

```bash
curl https://get.volta.sh | bash
volta install node
ls ~/.volta
echo 'export VOLTA_HOME="$HOME/.volta"' >> ~/.bash_profile
echo 'export PATH="$VOLTA_HOME/bin:$PATH"' >> ~/.bash_profile
source ~/.bash_profile
```

Verify:

```bash
node -v
npm -v
```

If you use **zsh**, add the same two `export` lines to `~/.zshrc` (or `source ~/.bash_profile` from it), then open a new terminal.

## Setup & installation

1. **Clone the repo**

```bash
git clone https://zrepository.zohocorpcloud.in/zohocorp/user/vignesh.sankar/analytics_proto.git
cd analytics_proto
```

(If you already have the folder, skip clone and `cd` into it.)

2. **Install dependencies**

```bash
npm install
```

This installs Vite and other `devDependencies` into `node_modules/`. There is no backend or env file required for local UI work.

3. **Start the dev server**

```bash
npm run dev
```

Open the URL Vite prints — usually **http://localhost:5173/**. Default route is Explorer (`#/explorer`).

**Standalone Manage Organizations** (full page, no topbar/sidebar):

**http://10.69.151.246:5173/#/manage-organizations**

(Same machine: `npm run dev` with `host: true`; use your LAN IP if `10.69.151.246` changes.)

### Scripts

| Script | Purpose |
|--------|---------|
| `npm install` | Install dependencies |
| `npm run dev` | Dev server with HMR |
| `npm run build` | Production build → `dist/` (copies `images/`) |
| `npm run preview` | Serve the production build locally |

### Local production check

```bash
npm run build && npm run preview
```

## Deploy on Zoho Catalyst

This app is **vanilla Vite** (not React). In Catalyst **Create Deployment**, use:

| Field | Value |
|-------|--------|
| App Name | `analytics-proto` |
| Deployment Name | `default` |
| Framework | **React + Vite** (or **Static** if listed — build cmds are the same) |
| Node Runtime | **Node 22** |
| Root Path | `.` if the zip root is the project files; `./Analytics-proto` if the zip contains that folder |
| Message | `Initial Deployment` |
| Build Path | `dist` |
| Install Command | `npm install` |
| Build Command | `npm run build` |

If Catalyst fails with `vite: Permission denied`, the scripts already call Vite via `node` (no execute bit needed). Re-upload / redeploy after pulling this change.

Do **not** include `node_modules` or `dist` in the zip — let Catalyst run `npm install`.

Local check before deploy:

```bash
npm run build && npm run preview
```

## Agent / contributor docs

Start here for AI agents and contributors working on UI:

- **[AGENTS.md](AGENTS.md)** / **[CLAUDE.md](CLAUDE.md)** — agent entrypoints (Cursor / Claude)
- **[docs/](docs/)** — architecture, add-page, icons, routes, [module registry](docs/module-registry.md), QA, design system, [component styling](docs/component-styling.md), [component registry](docs/component-registry.md), [agent restrictions](docs/agent-restrictions.md)
- **`.cursor/rules/`** / **`.claude/rules/`** — always-on DS + a11y + **agent restrictions** (write only after approval)
- **`.cursor/skills/`** / **`.claude/skills/`** — workflows: add page, add DS component, style ZA component, Figma→proto, UI review, **stage AI components** (`npm run detect:ai-components`)

## Routes

Hash-based router (`js/router.js`). Full status table: **[docs/routes-inventory.md](docs/routes-inventory.md)**.

| Path | Page |
|------|------|
| `#/home` | Home / Workspaces |
| `#/explorer` | Explorer (default) |
| `#/dashboards` | Dashboards (prefix `#/dashboards/…` → same page) |
| `#/reports` | Report builder (prefix `#/reports/…` → same page) |
| `#/import` | Import Your Data |
| `#/data` | Data listing |
| `#/zia` | Ask Zia |
| `#/data-sources` | Manage data sources |
| `#/code-studio` | Code Studio |
| `#/auto-ml` | AutoML |
| `#/model-registry` | Model Registry (Models · Compare · Deployments) |
| `#/org-settings` | Organization Settings |
| `#/settings` | Settings stub |
| `#/trash` | Trash stub |
| `#/components` | **Design-system component showcase** |
| `#/ai-design-components` | **AI Design Components** (agent staging; not product nav) |

## Docs

| Doc | Description |
|-----|-------------|
| [docs/design-system.md](docs/design-system.md) | DS usage rules, helpers, tokens, menus, accessibility |
| [docs/model-registry.md](docs/model-registry.md) | Model Registry flow — Models · Compare · Deployments ([Figma proto](https://ready-shine-17384619.figma.site/)) |

## Project structure

```
Analytics-proto/
├── AGENTS.md                  # Agent / contributor entrypoint
├── index.html                 # Shell mount + CSS links
├── docs/                      # Architecture, add-page, icons, routes, QA, DS
├── css/
│   ├── base.css
│   ├── layout.css
│   ├── topbar.css
│   ├── sidebar.css
│   ├── pages/                 # Page layout CSS (tokens only)
│   └── za-design-system/      # Tokens + DS components (incl. themes, popup-menu, a11y, …)
├── js/
│   ├── main.js                # Bootstrap: theme, sprites, shell, routes
│   ├── router.js              # Hash router
│   ├── theme.js               # Dark / Light / Night / Auto
│   ├── icons.js               # SVG sprite loader + icon()
│   ├── components/            # DS helpers + shell (topbar, sidebar, panels, menus)
│   └── pages/                 # Page-local feature modules (e.g. explorer panes)
├── pages/                     # Route modules (render / init / destroy)
├── images/icons/              # Product SVG sprites
└── public/
```

## Design system

Tokens live in `css/za-design-system/` (`colors.css`, `spacing.css`, `typography.css`, `font.css`). Components use CSS variables — prefer tokens over raw hex.

**Usage rule:** always use DS components / shared helpers for interactive UI. See **[docs/design-system.md](docs/design-system.md)**.

Showcase: **`#/components`**. Markup helpers live in `js/components/` (`input.js`, `tabs.js`, `checkbox.js`) and demos in `pages/components.js`.

### Components

| Component | Prefix | CSS | Figma |
|-----------|--------|-----|-------|
| Input (text, select, search, copy, stepper, line) | `.za-input-field` | `input.css` | — |
| Large inputs (textarea) | `.za-input-field--large` | `input.css` | `6300:12205` |
| Toggle | `.za-toggle` | `toggle.css` | `2608:5626` |
| Checkbox | `.za-checkbox` | `checkbox.css` | `2608:6618` |
| Radio | `.za-radio` | `radio.css` | `2608:6600` |
| Button / Split button | `.za-btn` / `.za-btn-split` | `button.css` | `2608:4683` |
| Slider | `.za-slider` | `slider.css` | `6334:2580` |
| Note | `.za-note` | `note.css` | `6718:52737` |
| Link text | `.za-link` | `link.css` | `2610:3298` |
| Color picker | `.za-color-picker` / `.za-color-picker-panel` | `color-picker.css` | `879:611` · `6718:51471` |
| Notification (toast) | `.za-notification` | `notification.css` | `981:1372` |
| Tooltip | `.za-tooltip` | `tooltip.css` | `2442:3288` |
| Alert | `.za-alert` | `alert.css` | `2603:5058` |
| Right Pane | `.za-right-pane` | `right-pane.css` | `5662:833` |
| Dialog (Pop Up Default) | `.za-dialog` | `dialog.css` | `2610:3634` |
| Horizontal tabs | `.za-tabs` | `tabs.css` | `2621:5369` |
| Cards | `.za-card` | `card.css` | `847:380` |
| Wizard (Stepper) | `.za-wizard` | `wizard.css` | `6023:6761` |
| Widget | `.za-widget` | `widget.css` | `7484:1114` |
| Pie | `.za-pie-chart` | `pie-chart.css` | `8530:39864` |
| Line | `.za-line-chart` | `line-chart.css` | `8530:39881` |
| Combo | `.za-combo-chart` | `combo-chart.css` | `8530:39916` |
| Scatter Plot | `.za-scatter-chart` | `scatter-chart.css` | `8530:39812` |
| Tree Map | `.za-treemap-chart` | `treemap-chart.css` | `8530:39820` |
| Bubble | `.za-bubble-chart` | `bubble-chart.css` | `8530:40036` |
| Sankey | `.za-sankey-chart` | `sankey-chart.css` | `8530:39794` |
| Sun burst | `.za-sunburst-chart` | `sunburst-chart.css` | `8530:39849` |
| Funnel | `.za-funnel-chart` | `funnel-chart.css` | `8530:39617` |
| Area | `.za-area-chart` | `area-chart.css` | `8530:39744` |
| Status | `.za-status` | `status.css` | `5414:947` |
| Tag | `.za-tag` | `tag.css` | `5660:6936` |
| Table / List | `.za-table` | `table.css` | `6642:9734` |
| Column Types | `.za-table-col` | `table.css` | `6097:2508` |
| Pop up — Menu | `.za-popup-menu` | `popup-menu.css` | Menu Options |
| Side pane | `.za-side-pane` | `side-pane.css` | — |
| Feedback pane | `.za-feedback` | `feedback.css` | — |
| Profile menu | `.za-profile-menu` | `profile-menu.css` | — |
| Token field | `.za-token-field` | `token-field.css` | — |
| Ribbon | `.za-ribbon` | `ribbon.css` | — |
| Filter pane | `.za-filter-pane` | `filter-pane.css` | — |
| Themes | `data-za-theme` | `themes.css` | Dark / Light / Night / Auto |

### Shell

- **Topbar** — `js/components/topbar.js` + `css/topbar.css`
- **Sidebar** — `js/components/sidebar.js` + `css/sidebar.css`
- **Create / Reports / Dashboard / Data panels** — under `js/components/`
- **Appearance** — `js/theme.js` + profile menu (Dark / Light / Night / Auto)

## Conventions

1. **Entry** — `index.html`; new DS stylesheets are linked there after existing DS sheets.
2. **Tokens first** — add semantic tokens in `colors.css` / `spacing.css` before hardcoding values in a component sheet.
3. **Class prefix** — design-system classes use `za-` (e.g. `.za-alert`, `.za-btn--primary`).
4. **Showcase** — add a helper + section in `pages/components.js` when shipping a new component.
5. **Interactive demos** — export `init()` from the page module; the router calls it after `render()`.
6. **Figma → code** — treat MCP / design-context output as reference; adapt to vanilla HTML/CSS and existing tokens. Do not paste Tailwind.
7. **Right Pane height** — viewport-based (`100vh` / `100dvh`), not a fixed Figma artboard height.
8. **Icons** — prefer sprite symbols via `icon()` from `js/icons.js` / `images/icons/` (see [docs/icons.md](docs/icons.md)).

## Adding a component

1. Pull the Figma component set (node id) into design context.
2. Add tokens to `colors.css` if needed.
3. Create `css/za-design-system/<name>.css` and link it in `index.html`.
4. Add a render helper + showcase section in `pages/components.js`.
5. Verify visually on `#/components`.

## Notes

- This is a **prototype** for UI exploration and design-system parity — not production Analytics.
- Stub routes are placeholders so the shell nav can be exercised end-to-end.
- Font: Zoho Puvi (see `css/za-design-system/font.css`).
