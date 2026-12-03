# Design system usage

**Hard rule:** every product UI surface must use Zoho Analytics design-system components (`za-*` / shared helpers). Custom CSS is for **layout and page chrome only** — never reinvent buttons, inputs, tabs, links, widgets, badges, or other controls at the page level.

If a needed control does not exist yet, **create it in the design system** (`css/za-design-system/` + optional `js/components/` helper + showcase on `#/components`), then consume it from the page. Do not ship page-local lookalikes.

### AI Design Components (agent staging)

Agent-built **controls** that are not yet official product DS live under [`ai-design-components/`](../ai-design-components/) (`js/` + `css/`) and are showcased on `#/ai-design-components`. **Components only** — never put pages or feature panes there. When approved, promote into `css/za-design-system/` + `js/components/` and register on `#/components`. See [`ai-design-components/README.md`](../ai-design-components/README.md).

**While merging:** run `npm run detect:ai-components -- --base <merge-base>` (skill `stage-ai-components`). After approval, `--move` relocates candidates and the script notifies what still needs wiring (`index.html` link, `COMPONENTS` registry, import updates).

**Hard rule for page CSS:** every color, type size, weight, spacing, radius, and shadow in feature layout CSS (`css/<feature>/**` for new work; legacy `css/pages/*.css`) must use `--za-*` tokens from `css/za-design-system/`. Do not hardcode hex or design px values. Follow `data.css`, `import.css`, and `data-sources.css` as the pattern.

## Rule

When building or editing any screen (Reports, Dashboards, Explorer, panels, dialogs, feature mocks, etc.):

1. **Use an existing DS component** if one matches the Figma / product control.
2. **Reuse shared helpers** under `js/components/` instead of inlining the same markup.
3. **If no DS component exists — create one** in `css/za-design-system/` (and a helper if needed), link it from `index.html`, and add it to `#/components`. Then use it.
4. **Do not** invent parallel classes (`rp-link`, `sm-stat`, custom search fields, etc.) that duplicate DS styles.
5. Page CSS may size, place, or lightly theme a DS control — it must not redefine its look from scratch.
6. **Tokens only** in page CSS — map Figma values to the closest `--za-*` token (`--za-text-base`, `--za-pad-m`, `--za-border`, `--za-bg-canvas`, `--za-radius-m`, `--za-shadow-m`, etc.).

## Shared helpers

Import individually from `js/components/<name>.js`, or from the barrel `js/components/index.js`.

| Helper | File | Renders |
|--------|------|---------|
| Input / search / select / stepper | `input.js` | `za-input-field` |
| Button / split button | `button.js` | `za-btn`, `za-btn-split` |
| Toggle | `toggle.js` | `za-toggle` |
| Checkbox | `checkbox.js` | `za-checkbox` |
| Radio | `radio.js` | `za-radio` |
| Link text | `link.js` | `za-link` |
| Note | `note.js` | `za-note` |
| Status pill | `status.js` | `za-status` |
| Tag | `tag.js` | `za-tag` |
| Token field | `token-field.js` | `za-token-field` + `za-token` |
| Ribbon | `ribbon.js` | `za-ribbon` |
| Slider | `slider.js` | `za-slider` |
| Progress | `progress.js` | `za-progress` / `progressBar()` |
| Calendar | staged → `ai-design-components/js/calendar.js` | `za-calendar` / `calendarMarkup()` + `initCalendar()` |
| Tabs | `tabs.js` | `za-tabs` + `initTabs()` |
| Card | `card.js` | `za-card` |
| Widget / KPI | `widget.js` | `za-widget` |
| Pie chart | `pie-chart.js` | `za-pie-chart` |
| Line chart | `line-chart.js` | `za-line-chart` |
| Combo chart | `combo-chart.js` | `za-combo-chart` |
| Scatter plot | `scatter-chart.js` | `za-scatter-chart` |
| Tree map | `treemap-chart.js` | `za-treemap-chart` |
| Bubble chart | `bubble-chart.js` | `za-bubble-chart` |
| Sankey chart | `sankey-chart.js` | `za-sankey-chart` |
| Sunburst chart | `sunburst-chart.js` | `za-sunburst-chart` |
| Funnel chart | `funnel-chart.js` | `za-funnel-chart` |
| Area chart | `area-chart.js` | `za-area-chart` |
| Wizard | `wizard.js` | `za-wizard` |
| Tooltip (static) | `tooltip.js` | `za-tooltip` |
| Truncate tooltip | `truncate-tooltip.js` | floating tip on overflow |
| Color picker | `color-picker.js` | `za-color-picker` · `za-color-picker-panel` |
| Dialog | `dialog.js` | `za-dialog`, `createDialog()` |
| Feedback | `feedback.js` | `za-feedback` in `za-right-pane` · `createFeedbackPane()` / `mountFeedback()` — At Your Service, 698px |
| Alert | `alert.js` | `za-alert`, `createAlertDialog()` |
| Notification / toast | `notification.js` | `za-notification`, `showNotification()` |
| Right pane | `right-pane.js` | `za-right-pane`, `createRightPane()` |
| Side pane | `side-pane.js` | `za-side-pane`, `initSidePane()` — Tree / Grouped / Category; Secondary text Default · Hover · Select |
| Table cells | `table.js` | `za-table` helpers |
| List view | `list-view.js` | `za-list-view` + `za-list-table`, `createListFilter()` |
| Popup / dropdown menu | `popup-menu.js` | `createPopupMenu()`, `createDropdownMenu()` |
| Profile / account panel | `profile-menu.js` | `za-profile-menu` |
| Icons | `js/icons.js` | Sprite `<use>` via `icon()` |
| Accessibility | `a11y.js` | `initA11y()`, focus trap, `nextId()` |

Styles live in `css/za-design-system/*.css` and are linked from `index.html`.

### Appearance / day & night (hard rule)

Themes are design-system token remaps — never invent page-local dark styles.

| Appearance (Profile menu) | Resolved `data-za-theme` | Look |
|---|---|---|
| Dark | `dark` | Dark sidebar + light content (default) |
| Light | `light` | Light sidebar + light content (day) |
| Night | `night` | Dark content surfaces (night) |
| Auto | `light` or `night` | Follows `prefers-color-scheme` |

- Tokens: primitives in `colors.css`; semantic overrides in `themes.css`
- Controller: `js/theme.js` (`initTheme`, `setAppearance`, `getAppearance`)
- Persist: `localStorage['za-appearance']`; early boot script in `index.html`
- Surfaces must use semantic roles (`--za-bg-canvas`, `--za-text-primary`, `--za-border`, …) — not `--za-color-white` / raw hex

### Menus & dropdowns (hard rule)

Use **Pop up — Menu** (`popup-menu`) for every menu surface. Rows must be Menu Options only: Heading · Data · Data Hover · Search · Font · Line · Link · Link Hover (+ Cancel/Ok when needed). Do **not** invent context-menu or dropdown-select chrome outside these variants.

| Need | Helper |
|------|--------|
| Help / workspace / overflow / picker lists | `createDropdownMenu(items, { heading?, width? })` |
| Filter / multi-select with search + Ok/Cancel | `createPopupMenu({ heading?, showSearch, items, actionButtons })` |
| Static showcase / composed rows | `menuOption({ variant: 'heading' \| 'data' \| 'search' \| … })` |

**No heading is valid** — omit `heading` / don’t render a Heading option for plain dropdown lists.

Do not ship page-local dropdown CSS or markup. See `#/components` → Pop up — Menu.

### Truncated text tooltips

Bootstrapped once via `initTruncateTooltips()` in `js/main.js`. Any element with `text-overflow: ellipsis` or `-webkit-line-clamp` that is actually overflowing shows a `za-tooltip` on hover.

- Alignment is dynamic from viewport thirds: **start** (left) · **center** · **end** (right)
- Arrow is **bottom** or **top** based on available space
- Optional overrides: `data-tooltip` / `data-truncate-tooltip` for custom tip text; class `za-truncate` for single-line clip

Do **not** rely on native `title=` for truncated labels.

### Label + field layout

| Layout | When | Label | Spacing |
|--------|------|-------|---------|
| **Stacked** (default) | Dialogs, forms — label above control | 14px regular (`.za-input-label`) | 4px gap below label (`--za-gap-s`) |
| **Inline** | Toolbars, filter rows — label left of control | Same 14px regular | 8px horizontal gap (`--za-gap-m`); no bottom margin on label |

Use `.za-field` / `.za-field--inline` wrappers or `fieldGroup({ label, layout, control })`. Bold labels only when requested: `.za-input-label--bold` or `bold: true`.

List rows with hover-revealed actions: `.za-table__td--hover-actions` — icons in-flow; title truncates; never overlays text.

## Component map

| Need | Use |
|------|-----|
| Primary / secondary CTA | `button({ primary })` / `buttonSplit()` |
| Text link / text action | `link()` / `linkText()` |
| Status pill | `status({ status: 'success' })` |
| Widget / KPI card | `widget({ type: 'teal' })` |
| Pie / ring chart | `pieChart({ variant: 'pie' \| 'semi-pie' \| 'ring' \| 'semi-ring' })` |
| Line chart | `lineChart({ line: 'line' \| 'smooth' \| 'step', point: boolean })` |
| Combo chart | `comboChart({ bar, point, line, bubble, area })` or `presetId: '8530:…'` |
| Scatter plot | `scatterChart({ points? })` |
| Tree map | `treemapChart({ cells? })` — `{ x, y, width, height, tone: 'purple' \| 'orange' }` |
| Bubble chart | `bubbleChart({ variant: 'bubble' \| 'geo-pie' })` |
| Sankey chart | `sankeyChart({ ariaLabel? })` |
| Sunburst chart | `sunburstChart({ ariaLabel? })` |
| Funnel chart | `funnelChart({ stages?, ariaLabel? })` |
| Area chart | `areaChart({ smooth?, point?, stacked? })` |
| Search / text / select field | `searchField()` / `textField()` / `selectField()` |
| Label + field layout | `fieldGroup()` + `.za-field` / `.za-field--inline` + `.za-input-label` |
| Tabs | `tabs()` + `initTabs()` |
| Checkbox / radio / toggle | `checkbox()` / `radio()` / `toggle()` |
| Card | `card({ title, media })` |
| Ribbon badge | `ribbon({ label, variant })` |
| Note / tag / tooltip | `note()` / `tag()` / `tooltip()` |
| Dialog / alert / toast | `createDialog()` / `createAlertDialog()` / `showNotification()` |
| Right pane | `rightPane({ size: 'm' })` |
| Slider | `slider({ level })` |
| Progress | `progressBar({ value })` |
| Calendar (AI staged) | `calendarMarkup()` + `initCalendar()` |
| Wizard | `wizard({ labels, active })` |
| Table cells | `tableTh()` / `tableCellText()` / … from `table.js` |
| List view (search / sort / filter) | `listView()` + `listTable()` + `createListFilter()` from `list-view.js` |
| Popup / dropdown menu | `createDropdownMenu()` / `createPopupMenu()` |
| Color picker | `colorPicker({ color })` / `colorPickerPanel()` / `createColorPicker()` |

## Creating a missing component

1. Add `css/za-design-system/<name>.css` using only `--za-*` tokens (follow `button.css`, `widget.css`, `status.css`).
2. Link it from `index.html` with the other DS stylesheets.
3. If markup is reused in more than one place, add `js/components/<name>.js`.
4. Wire accessibility: accessible name, keyboard, `:focus-visible` via `--za-focus-ring`, ARIA for custom widgets. Reuse `js/components/a11y.js`.
5. Add a showcase row in `pages/components.js` so `#/components` documents it.
6. Use the new `za-*` control from the page — layout-only classes in `css/<feature>/` (new work) or legacy `css/pages/`.

## Page CSS token map

| Need | Prefer |
|------|--------|
| Body text | `--za-text-base` (15px) |
| Titles | `--za-text-lg` / `--za-text-xl` / `--za-text-2xl` |
| Secondary copy | `--za-text-md` + `--za-text-secondary` |
| Padding / gaps | `--za-pad-*` / `--za-gap-*` / `--za-space-*` |
| Borders / surfaces | `--za-border*` / `--za-bg-canvas` / `--za-bg-subtle` / `--za-bg-hover` |
| Radius / elevation | `--za-radius-*` / `--za-shadow-*` |
| Brand / status | `--za-brand-*` / `--za-status-*` |

Allowed raw values: layout math (`calc`, `minmax`) and fixed structural column widths only.

## Reports editor example (`#/reports`)

| UI | Component |
|----|-----------|
| Column search | `searchField()` |
| Field checkboxes | `checkbox()` |
| View Mode / Sort / … | `za-btn` |
| Graph / Filters / User Filters | `tabs({ tier: 'primary' })` |
| Reset All / Zia Suggestions / Add Aggregate Formula | `za-link` |
| Icons | `icon('…')` from sprites |

Layout-only (OK as page CSS): columns pane, shelves, chart preview frame, icon-only chrome buttons when no DS icon-button exists yet — still tokenized.

## Accessibility (hard rule)

Accessibility is part of every component — not an optional page-level pass. Helpers live in `js/components/a11y.js`; focus tokens in `colors.css` (`--za-focus-ring`); global skip-link / reduced-motion / focus ring in `css/za-design-system/a11y.css`.

| Need | Do |
|------|----|
| Keyboard focus | `:focus-visible` + `var(--za-focus-ring)` — never remove outline with no replacement |
| Icon-only control | `aria-label` (and `aria-expanded` / `aria-haspopup` when it opens a menu) |
| Dialog / alert | `createDialog()` / `createAlertDialog()` — labelled, focus trap, Escape, restore focus |
| Menu | `createDropdownMenu()` / `createPopupMenu()` — arrow keys, `aria-expanded` on trigger |
| Tabs | `tabs()` + `initTabs()` — roving tabindex, arrows / Home / End |
| Toggle | `toggle()` — `role="switch"` + `aria-checked` |
| Field error | `aria-invalid` + `aria-describedby` pointing at `.ZAErrormsg` |
| Decorative icon | omit `title` on `icon()` so it ships `aria-hidden` |
| Hidden content | `hidden` (and `aria-expanded` on the disclosure) |

Skip link: “Skip to main content” → `#mainContent`. Call `initA11y()` from `js/main.js` (already wired).

## Showcase

Open `#/components` to verify tokens and markup for inputs, tabs, buttons, links, checkboxes, widgets, and the rest of the system.

## Per-component styling

How to use or restyle a control: [component-styling.md](component-styling.md) · skill `style-za-component` (read helper + DS CSS; do not invent APIs).  
Where each control is used (examples by page): [component-registry.md](component-registry.md).

## Figma

Map Figma components to these classes — do not paste Tailwind from MCP output. Adapt to existing `za-*` patterns and tokens (`--za-*`). If Figma shows a control we do not have, create the DS component first.
