# Component registry

Multipurpose map of Zoho Analytics proto design-system controls: **what they are**, **where they live**, and **where they are used**. Agents should use this to find real examples before inventing markup.

Product **flows / panes** (e.g. Explorer > Share view > Pick users): [module-registry.md](module-registry.md).

Styling rules: [component-styling.md](component-styling.md) · skill `style-za-component`.  
DS overview: [design-system.md](design-system.md).  
Showcase: `#/components` (`pages/components.js`).

**How to use this doc**

| Goal | Do |
|------|----|
| Reuse a control | Find it below → open a **Product** usage file as the pattern |
| See composition | Check **Composed into** (e.g. dialog embeds button) |
| Know if it is prototype-only | **Showcase only** = only `#/components` so far |
| Add a new usage | Wire the helper, then add the path under **Used in** |
| Change look | Edit DS CSS / tokens — not page CSS (see styling playbook) |

Paths: helpers `js/components/<name>.js`, styles `css/za-design-system/<name>.css` (unless noted).

---

## By component

### button
- **Exports:** `button`, `buttonSplit`
- **Used in (product):** `pages/data.js`, `pages/org-settings.js`
- **Composed into:** `dialog.js`, `right-pane.js`, `feedback.js`
- **Showcase:** `pages/components.js`
- **Agents:** Prefer helper over raw `.za-btn` strings when adding CTAs.

### input (text / search / select / stepper)
- **Exports:** `textField`, `searchField`, `selectField`, `stepperField`, `initSteppers`
- **Used in (product):** `pages/home.js`, `pages/explorer.js`, `pages/reports.js`, `pages/import.js`, `pages/data.js`, `pages/data-sources.js`, `pages/org-settings.js`; explorer panes under `js/pages/explorer/` (contacts-list, share-view, shared-details, manage-share-details)
- **Composed into:** `topbar.js`, `tree-panel.js`, `side-pane.js`, `popup-menu.js` (search row), `filter-pane.js`, `slider.js`, `feedback.js`, `button.js` (shared chevron)
- **Showcase:** `pages/components.js`
- **Agents:** Highest-reuse control — copy search/select patterns from Explorer or Reports.

### toggle
- **Exports:** `toggle`
- **Used in (product):** `pages/org-settings.js`
- **Showcase:** `pages/components.js`

### checkbox
- **Exports:** `checkbox`
- **Used in (product):** `pages/explorer.js`, `pages/reports.js`, `pages/data.js`, `pages/org-settings.js`; `js/pages/explorer/share-view-pane.js`, `shared-details-pane.js`, `manage-share-details-pane.js`
- **Showcase:** `pages/components.js`

### radio
- **Exports:** `radio`
- **Used in (product):** — (showcase only so far)
- **Showcase:** `pages/components.js`
- **Agents:** Safe to introduce on product pages via helper; mirror `#/components`.

### link
- **Exports:** `link` / `linkText`
- **Used in (product):** `pages/explorer.js`, `pages/org-settings.js`; `js/pages/explorer/more-info-pane.js`, `share-view-pane.js`
- **Composed into:** `feedback.js`, `table.js`
- **Showcase:** `pages/components.js`

### note
- **Exports:** `note`
- **Used in (product):** `pages/org-settings.js`
- **Showcase:** `pages/components.js`

### status
- **Exports:** `status`
- **Used in (product):** — (via table composition)
- **Composed into:** `table.js`
- **Showcase:** `pages/components.js`

### tag
- **Exports:** `tag`
- **Used in (product):** — (via table composition)
- **Composed into:** `table.js`
- **Showcase:** `pages/components.js`

### token-field
- **Exports:** `token`, `tokenField`, `initTokenField`
- **Used in (product):** `pages/org-settings.js`
- **Showcase:** `pages/components.js`

### ribbon
- **Exports:** `ribbon`
- **Used in (product):** — (showcase / optional card prop)
- **Showcase:** `pages/components.js`

### slider
- **Exports:** `slider`, `initSliders`
- **Used in (product):** — (showcase only)
- **Showcase:** `pages/components.js`

### progress
- **Exports:** `progressBar`
- **Used in (product):** `pages/model-registry.js` (Details Performance · Explanation Feature Importance); `pages/model-registry-flows.js` (Compare page Feature Importance)
- **Showcase:** `pages/components.js`

### calendar
- **Exports:** `calendarMarkup`, `initCalendar`, `padDateKey`, `parseDateKey`, `formatLongDate`, `formatMonthLabel`
- **Used in (product):** `pages/model-registry.js` (version detail · Activity Log)
- **Showcase:** `pages/components.js`
- **Agents:** Day cells are buttons; pass `dayStatuses` map (`YYYY-MM-DD` → `success`|`failed`) and `onSelect`.

### tabs
- **Exports:** `tabs`, `initTabs`
- **Used in (product):** `pages/home.js`, `pages/reports.js`, `pages/data-sources.js`, `pages/org-settings.js`, `pages/model-registry.js`; explorer panes `share-view-pane.js`, `manage-share-details-pane.js`, `dependency-details-pane.js`
- **Composed into:** `feedback.js`
- **Showcase:** `pages/components.js`
- **Agents:** Always call `initTabs()` after `render()`. Optional `helps[]` adds tooltip help icons on tab labels.

### card
- **Exports:** `card`
- **Used in (product):** `js/pages/explorer/dependency-details-pane.js`
- **Showcase:** `pages/components.js`

### widget
- **Exports:** `widget`
- **Used in (product):** — (showcase only)
- **Showcase:** `pages/components.js`
- **Agents:** Prefer for KPI / metric tiles instead of page-local stat cards.

### pie-chart
- **Exports:** `pieChart`
- **Used in (product):** — (showcase only)
- **Showcase:** `pages/components.js`
- **Agents:** Figma 8530:39864 — variants `pie`, `semi-pie`, `ring`, `semi-ring`; default geometry matches DS demo data.

### line-chart
- **Exports:** `lineChart`
- **Used in (product):** — (showcase only)
- **Showcase:** `pages/components.js`
- **Agents:** Figma 8530:39881 — `line` / `smooth` / `step` + `point`; demo paths from DS export. `step` + `point: false` supported in helper though not a separate Figma variant tile.

### combo-chart
- **Exports:** `comboChart`, `COMBO_CHART_PRESET_IDS`
- **Used in (product):** — (showcase only)
- **Showcase:** `pages/components.js`
- **Agents:** Figma 8530:39916 — boolean axes Bar / Point / Line / Bubble / Area; six preset tiles match Figma variant nodes (`8530:39917` … `8530:40008`).

### scatter-chart
- **Exports:** `scatterChart`, `SCATTER_DEMO_POINTS`
- **Used in (product):** — (showcase only)
- **Showcase:** `pages/components.js`
- **Agents:** Figma 8530:39812 — pass custom `points` as `{ x, y }` top-left in 642×223 plot frame, or use default demo layout.

### treemap-chart
- **Exports:** `treemapChart`, `TREEMAP_DEMO_CELLS`
- **Used in (product):** — (showcase only)
- **Showcase:** `pages/components.js`
- **Agents:** Figma 8530:39820 — 26 demo cells; custom `cells` use 670×300 coordinates and `tone` purple/orange.

### area-chart
- **Exports:** `areaChart`, `AREA_CHART_VARIANTS`
- **Used in (product):** — (showcase only)
- **Showcase:** `pages/components.js`
- **Agents:** Figma 8530:39744 — `smooth`, `point`, `stacked` booleans; reference SVGs in `images/design-system/area/`.

### funnel-chart
- **Exports:** `funnelChart`, `FUNNEL_STAGES`, `DEFAULT_LABEL_TOP`, `DEFAULT_LABEL_BOTTOM`
- **Used in (product):** — (showcase only)
- **Showcase:** `pages/components.js`
- **Agents:** Figma 8530:39617 — 634×360 frame; six stages with Figma demo labels.

### sunburst-chart
- **Exports:** `sunburstChart`, `DEFAULT_ARIA`
- **Used in (product):** — (showcase only)
- **Showcase:** `pages/components.js`
- **Agents:** Figma 8530:39849 — dual-ring demo; segment colors reuse pie palette.

### sankey-chart
- **Exports:** `sankeyChart`, `DEFAULT_ARIA`
- **Used in (product):** — (showcase only)
- **Showcase:** `pages/components.js`
- **Agents:** Figma 8530:39794 — fixed demo topology; reference SVGs in `images/design-system/sankey/`.

### bubble-chart
- **Exports:** `bubbleChart`, `BUBBLE_DEMO`, `GEO_PIE_DEMO`
- **Used in (product):** — (showcase only)
- **Showcase:** `pages/components.js`
- **Agents:** Figma 8530:40036 — variants `bubble` (labeled circles) and `geo-pie` (mini pie tiles); reuses pie segment tokens.

### wizard
- **Exports:** `wizard`
- **Used in (product):** — (showcase only)
- **Showcase:** `pages/components.js`

### tooltip (+ truncate)
- **Exports:** `tooltip`; `initTruncateTooltips` (boot in `js/main.js`)
- **Used in (product):** global truncate tips via `main.js`
- **Showcase:** `pages/components.js`
- **Agents:** Never use native `title=` for truncated labels.

### color-picker
- **Exports:** `colorPicker`, `colorPickerPanel`, `createColorPicker`, `COLOR_PICKER_PRESET_COLORS`, `COLOR_PICKER_RECENT_COLORS`, `COLOR_PICKER_PALETTES`
- **Used in (product):** — (showcase only)
- **Showcase:** `pages/components.js`
- **Agents:** Swatch trigger opens panel via `createColorPicker()`. Palette list uses `createDropdownMenu()`. Do not invent page-local color grids.

### dialog
- **Exports:** `dialog`, `createDialog`, `positionAnchoredDialog`
- **Used in (product):** `pages/explorer.js`, `pages/org-settings.js`
- **Showcase:** `pages/components.js`
- **Agents:** Use `createDialog` for focus trap / Escape / restore.

### alert
- **Exports:** `createAlertDialog`, `alertMarkup`
- **Used in (product):** `pages/explorer.js`
- **Showcase:** (via components / explorer patterns)
- **Agents:** Confirmations / destructive prompts — `role="alertdialog"`.

### notification
- **Exports:** `showNotification`, `notificationMarkup`
- **Used in (product):** `pages/explorer.js`, `pages/org-settings.js`
- **Showcase:** `pages/components.js`

### right-pane
- **Exports:** `rightPane`, `createRightPane`
- **Used in (product):** `pages/org-settings.js`
- **Composed into:** `feedback.js`
- **Showcase:** `pages/components.js`

### side-pane
- **Exports:** `sidePane`, `initSidePane`
- **Used in (product):** `pages/org-settings.js`
- **Showcase:** `pages/components.js`

### feedback
- **Exports:** `mountFeedback`, `createFeedbackPane`, …
- **Used in (product):** `js/components/topbar.js` (shell trigger)
- **Showcase:** `pages/components.js`

### table
- **Exports:** `table`, `tableTh`, `tableCell*`, `tableCol`, …
- **Used in (product):** `pages/org-settings.js`; explorer `manage-share-details-pane.js`, `shared-details-pane.js`, `public-views-pane.js`
- **Showcase:** `pages/components.js`

### list-view
- **Exports:** `listView`, `listTable`, `listRow`, `listEmptyRow`, `listRowMenuBtn`, `initListView`, `createListFilter`, `testListDate`
- **Used in (product):** `js/pages/ontology/ontology-list.js` (Ontology list view)
- **Composed into:** composes `input.js` (search), `button.js`, `checkbox.js`, `radio.js`; row menus via `popup-menu.js`
- **Showcase:** `pages/components.js`
- **Agents:** Module listing pages (title + search + filter + table) — reuse the shell; only tbody re-renders on search/sort/filter so the search input keeps focus.

### popup-menu
- **Exports:** `createDropdownMenu`, `createPopupMenu`, `menuOption`
- **Used in (product):** `pages/home.js`, `pages/explorer.js`, `pages/data.js`, `pages/org-settings.js`
- **Composed into:** `topbar.js`, `side-pane.js`, `feedback.js`
- **Showcase:** `pages/components.js`
- **Agents:** Hard rule — every menu/overflow/picker list uses this; no page-local menus.

### filter-pane
- **Exports:** `createFilterPane`, `initFilterPane`, …
- **Used in (product):** `pages/explorer.js`
- **Showcase:** `pages/components.js`

### profile-menu
- **Exports:** `createProfileMenu`, `profileMenuMarkup`
- **Used in (product):** `js/components/topbar.js`
- **Showcase:** `pages/components.js`
- **Agents:** Appearance / theme UI — do not invent a second theme panel.

### icons
- **API:** `js/icons.js` — `icon()`, `loadSprites()`
- **Used in:** shell (`topbar`, `sidebar`, panels) + most `pages/*.js` + explorer panes
- **Docs:** [icons.md](icons.md)

---

## By surface (reverse lookup)

| Surface | Components commonly used |
|---------|---------------------------|
| `#/components` | All DS controls (canonical demos) |
| `#/home` | input (search), tabs, popup-menu, icons |
| `#/explorer` | input, checkbox, link, dialog, alert, notification, popup-menu, filter-pane, icons + explorer panes |
| Explorer panes (`js/pages/explorer/`) | input, checkbox, tabs, link, card, table, icons |
| `#/reports` | input, checkbox, tabs, icons |
| `#/data` | button, input, checkbox, popup-menu, icons |
| `#/data/ontology` | list-view, button, input, status, popup-menu, icons |
| `#/data-sources` | input, tabs, icons |
| `#/import` | input, icons |
| `#/org-settings` | button, input, toggle, checkbox, link, note, token-field, tabs, dialog, notification, right-pane, side-pane, table, popup-menu, icons |
| `#/model-registry` | tabs, input, button, table, status, widget, note, progress, calendar, side-pane, right-pane, popup-menu, icons |
| `#/model-registry/compare/*` | button, input (select), status, widget, note, progress, popup-menu |
| `#/auto-ml`, `#/code-studio`, `#/dashboard`, `#/zia`, stubs | mostly icons (+ page layout) |
| Shell topbar | input (search), popup-menu, profile-menu, feedback, icons |
| Shell sidebar / panels | icons, create/tree/module panels |

---

## Maintenance

When you wire a DS helper into a new page or pane, add that path under the component’s **Used in** (and under **By surface** if it is a new route pattern). Do not duplicate helper API docs here — read the `.js` / `.css` files.
