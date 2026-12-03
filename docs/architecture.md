# Architecture — shell, bootstrap, router

## Boot sequence

```
index.html
  → early theme boot (localStorage / prefers-color-scheme)
  → CSS: base + layout + topbar + sidebar + za-design-system/* + css/<feature>/* + css/pages/* (legacy)
  → js/main.js (type=module)
       → initTheme()
       → await loadSprites()
       → mountTopbar() / mountSidebar()
       → initTruncateTooltips() / initA11y()
       → register(...) routes
       → initRouter()
```

Shell chrome lives outside the page: topbar (`#app-topbar`), sidebar (`#app-sidebar`), and content host `#pageShell`.

## Hash router

File: [`js/router.js`](../js/router.js).

| Behavior | Detail |
|----------|--------|
| URL | `location.hash` without `#` (e.g. `/explorer`) |
| Default | `/explorer` |
| Exact match | `routes[path]` |
| Prefix match | `/dashboards/chat-overview` → `/dashboards` page (longest prefix wins) |
| Lifecycle | `destroy?` → load module → `shell.innerHTML = render()` → `init?` → update nav · scroll top |

Page modules export:

```js
export function render() { return `…html…`; }
export function init() { /* wire events after DOM insert */ }
export function destroy() { /* optional cleanup */ }
```

Registration (in [`js/main.js`](../js/main.js)):

```js
register('/import', () => import('../pages/import.js'));
```

Stub routes use `pages/stub.js` via a factory in `main.js` (`/settings`, `/trash`).

## Shell & panels

| Piece | Files |
|-------|-------|
| Topbar | `js/components/topbar.js`, `css/topbar.css` |
| Sidebar rail | `js/components/sidebar.js`, `css/sidebar.css` |
| Create panel | `js/components/create-panel.js` |
| Module overlays | `dashboard-panel.js`, `reports-panel.js`, `data-panel.js` (open from sidebar without always navigating) |
| Tree panel | `js/components/tree-panel.js` |
| Profile / appearance | `js/components/profile-menu.js` |
| Panel dismiss state | `js/components/module-panel-state.js` |

Sidebar `NAV_ITEMS` define primary nav hrefs and icons. Router sets `.active` / `aria-current="page"` on matching `.sidebar-nav-item`. Home special-cases topbar dashboard tabs (disabled while on `#/home`).

## Themes

| Appearance | `data-za-theme` |
|------------|-----------------|
| Dark | `dark` (default) |
| Light | `light` |
| Night | `night` |
| Auto | `light` or `night` from `prefers-color-scheme` |

Controller: [`js/theme.js`](../js/theme.js). Persist: `localStorage['za-appearance']`. Primitives in `colors.css`; semantic remaps in `themes.css`. Surfaces must use semantic tokens (`--za-bg-canvas`, `--za-text-primary`, …) — never invent page-local dark styles.

## Page vs feature modules

| Put it in… | When |
|------------|------|
| `pages/<name>.js` | Route entry: `render` / `init` / `destroy` for one hash path |
| `js/pages/<feature>/` | Substantial sub-UI owned by a page (e.g. Explorer share panes) |
| `js/components/` | Reusable DS or shell chrome shared across pages |
| `css/<feature>/` | **New** feature layout CSS — one folder per feature; main + pane files |
| `css/pages/` | **Legacy** flat page CSS — do not add new files here |
| `css/za-design-system/` | Shared control styles (DS — read yes, write no by default) |

Feature hierarchy + grep keywords: [module-registry.md](module-registry.md).

### Feature CSS folders

**New features** use `css/<feature>/` (kebab-case):

```
css/explorer/              ← example target layout for new work
  explorer.css             ← main page
  share-view-pane.css      ← pane (pairs with js/pages/explorer/share-view-pane.js)
```

Link all sheets from `index.html` under a feature comment block. Layout-only rules and `--za-*` tokens apply — same as legacy `css/pages/`. See [add-page.md](add-page.md).

## Icons

Sprites load once via `loadSprites()` before shell markup. Use `icon(id, opts)` from [`js/icons.js`](../js/icons.js). Details: [icons.md](icons.md).
