# Add a page (route module)

Checklist for a new Analytics-proto screen. Follow DS + a11y rules; page CSS is layout-only.

## Steps

1. **Create** `pages/<name>.js` with `render()` and usually `init()` (optional `destroy()`).
2. **Register** the route in [`js/main.js`](../js/main.js):
   ```js
   register('/my-page', () => import('../pages/my-page.js'));
   ```
3. **Page CSS** (if needed): create a **feature folder** `css/<feature>/` (kebab-case, same name as the route/feature). Add layout files there — **do not** add new flat files under `css/pages/`.

   | File | Purpose |
   |------|---------|
   | `css/<feature>/<feature>.css` | Main page shell / layout |
   | `css/<feature>/<pane>.css` | Sub-panes or sub-flows (shorter names — folder is the namespace) |

   Use only `--za-*` tokens. Link from [`index.html`](../index.html), grouped under a `<!-- <feature> -->` comment.

   **Legacy:** existing screens still use `css/pages/*.css` — leave them unless migrating with user approval.
4. **Nav** (if it belongs in the rail): add an entry to `NAV_ITEMS` in [`js/components/sidebar.js`](../js/components/sidebar.js) (and topbar if required). Use an existing sprite id from [icons.md](icons.md).
5. **UI** — import helpers from `js/components/` (`button`, `searchField`, `tabs` + `initTabs`, `createDropdownMenu`, etc.). Do not invent page-local controls.
6. **Inventory** — add a row to [routes-inventory.md](routes-inventory.md).
7. **Verify** — `npm run dev` → open `#/my-page` → run [qa-checklist.md](qa-checklist.md).

Prefix routes work automatically: registering `/dashboards` also serves `/dashboards/...` via the same module.

## Minimal template

```js
/* pages/my-page.js */
import { icon } from '../js/icons.js';
import { button } from '../js/components/button.js';
import { searchField } from '../js/components/input.js';
import { initTabs, tabs } from '../js/components/tabs.js';

export function render() {
  return `
    <div class="my-page">
      <header class="my-page__header">
        <h1 class="my-page__title">My page</h1>
        ${searchField({ placeholder: 'Search', label: 'Search' })}
        ${button({ label: 'Primary action', variant: 'primary' })}
      </header>
      <div class="my-page__body">
        ${tabs({ items: [{ id: 'a', label: 'Tab A', active: true }, { id: 'b', label: 'Tab B' }] })}
        <!-- panel content -->
      </div>
    </div>
  `;
}

export function init() {
  initTabs(document.getElementById('pageShell'));
  // querySelector + addEventListener — no inline onclick
}

export function destroy() {
  // remove listeners / close menus if needed
}
```

Example page CSS (`css/my-feature/my-feature.css`):

```css
/* css/my-feature/my-feature.css — layout only; tokens only */
.my-feature {
  display: flex;
  flex-direction: column;
  gap: var(--za-pad-m);
  padding: var(--za-pad-l);
}

.my-feature__title {
  font-size: var(--za-text-xl);
  color: var(--za-text-primary);
  margin: 0;
}
```

Sub-pane example: `css/my-feature/settings-pane.css` + `js/pages/my-feature/settings-pane.js`.

## Stub instead of a full page

For nav placeholders only:

```js
// in main.js
register('/settings', stubPage('Settings', 'ZR-settings', '…'));
```

Uses [`pages/stub.js`](../pages/stub.js).

## Complex pages

Split heavy panes into `js/pages/<feature>/` and import from the page module (see Explorer under `js/pages/explorer/`). Keep the route file as the orchestrator.
