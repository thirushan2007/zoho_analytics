# Module registry

Product **feature hierarchy** for Zoho Analytics proto — find a flow by path, then grep keywords / open files.

Related: [routes-inventory.md](routes-inventory.md) (hash routes) · [component-registry.md](component-registry.md) (DS controls) · [architecture.md](architecture.md).

**CSS paths in tables below:** legacy flat `css/pages/*.css`. **New features** use `css/<feature>/` instead — see [add-page.md](add-page.md).

## How to use

| Goal | Do |
|------|----|
| Locate a flow | Ctrl-F a hierarchy path (e.g. `Share view > Pick users`) |
| Jump to code | Open **Files**, or grep the **Grep** column |
| Trace open path | Read **Entry** (menu → factory → pane) |
| Add a pane/subflow | Add a row here with path, files, entry, grep keywords |

Do not duplicate DS helper APIs here — use the component registry / styling playbook.

---

## Hierarchy index

```
Explorer
  > Shell / listing
  > Folders & categories
  > View actions
  > More Info
  > Dependency Details
  > Share menu
  > Share view
      > Recipients
      > Pick users
      > Permissions
      > Invite message
      > Submit
  > Shared details
  > Manage Share Details
      > By Users
      > By Views
  > Public Views
  > Share to Support
Home
Reports (+ Sidebar Reports panel)
Dashboards (+ Sidebar Dashboard panel)
Data (+ Sidebar Data panel)
Data Sources
Import
Org Settings
  > Side nav panels
  > Add Users
      > Pick users
Zia
Code Studio
AutoML
Model Registry
  > Models list
  > Versions pane
  > Model detail
  > Register / Compare / Deploy
Shell > Topbar
Shell > Sidebar
Shell > Stubs
Shell > Components showcase
```

---

## Explorer `#/explorer`

**Primary:** `pages/explorer.js` · `css/pages/explorer.css`  
**Entry:** `render()` / `init()` · default route · host `#explorerPage` · right panes in `#explorerFilterHost`  
**Pane exclusivity:** `closeOtherRightPanes` — only one of filter / share / shared-details / more-info / dependency / manage-share / public-views open at a time.

### Explorer > Shell / listing

| Path | Files | Entry | Grep |
|------|-------|-------|------|
| Explorer > Workspace header & toolbar | `pages/explorer.js`, `css/pages/explorer.css` | `render` → `#explorerShare`, `#explorerSearch`, fav/tags/filter/sort | `explorer__`, `explorerPage`, `explorerShare`, `explorerSearch` |
| Explorer > Card / list content | same | `#explorerFolderView` / `#explorerListView` | `data-card`, `data-list-row`, `explorer__section` |
| Explorer > View by | same | `#explorerViewBy` → `createDropdownMenu` → `setViewBy` | `explorerViewBy`, `VIEW_BY_SECTIONS`, `data-view-by` |
| Explorer > Card vs list mode | same | `[data-view=card\|list]` | `explorer__view-btn`, `data-view` |
| Explorer > Favourites filter | same | `#explorerFavFilter` | `explorerFavFilter`, `favouritesOnly` |
| Explorer > Tags filter | same | Tags btn → `createPopupMenu` | `explorer__tags-btn`, `Filter by Tag` |
| Explorer > Sort | same | `#explorerSort` → `sortMenu` | `explorerSort`, `ZR-sort` |
| Explorer > Expand / collapse sections | same | `#explorerExpandAll`, `[data-section-toggle]` | `explorerExpandAll`, `explorer__section--collapsed` |
| Explorer > Multi-select | same | card/list checkboxes | `is-selected`, `setAllVisibleSelected` |

### Explorer > Folders & categories

| Path | Files | Entry | Grep |
|------|-------|-------|------|
| Explorer > New Folder | `pages/explorer.js` | `#explorerNewFolder` → folder dialog | `explorerNewFolder`, `explorer-folder-title`, `data-explorer-folder-backdrop` |
| Explorer > Show/Hide/Reorder Categories | same | `#explorerCategories` → `createDialog` | `explorerCategories`, `explorerCatList`, `explorer-cat-dialog` |
| Explorer > Classified filter pane | `js/components/filter-pane.js` + explorer host | `#explorerFilter` → `createFilterPane` | `explorerFilterPane`, `explorerFilterHost`, `explorer--filter-open` |

### Explorer > View actions

| Path | Files | Entry | Grep |
|------|-------|-------|------|
| Explorer > Card more menu | `pages/explorer.js` | `.za-card__more` / `.explorer__list-more` → `cardMenu` | `cardMenu`, `za-card__more`, `renameContextEl` |
| Explorer > Rename / Tag | same | menu → `openRenameDialog` | `explorerRenameName`, `explorer-rename-form` |
| Explorer > Delete view | same | menu → `openDeleteAlert` | `deleteAlert`, `View deleted successfully` |
| Explorer > Favourite toggle | same | `.za-card__fav` / `.explorer__list-fav` | `Unfavourite`, `za-card__fav` |
| Explorer > Move to Folder | same | card menu submenu | `Move to Folder`, `moveToFolderItems` |
| Explorer > More Info | `js/pages/explorer/more-info-pane.js`, `css/pages/explorer-more-info-pane.css` | menu / list info → `openMoreInfoPane` → `createMoreInfoPane` | `explorerMoreInfoPane`, `explorer-more-info-pane`, `explorer--more-info-open` |
| Explorer > Dependency Details | `js/pages/explorer/dependency-details-pane.js`, `css/pages/explorer-dependency-details-pane.css` | menu / More Info → `openDependencyDetailsPane` | `explorerDependencyDetailsPane`, `explorer-dependency`, `explorer--dependency-open` |

### Explorer > Share / collaborate

Toolbar `#explorerShare` → `shareMenu`. Per-view share from card menu / More Info.

| Path | Files | Entry | Grep |
|------|-------|-------|------|
| Explorer > Share menu | `pages/explorer.js` | `#explorerShare` → `shareMenu.toggle` | `explorerShare`, `Share Views`, `Make Views Public` |
| Explorer > Share view | `js/pages/explorer/share-view-pane.js`, `css/pages/explorer-share-view-pane.css` | “Share this View” → `openShareViewPane` → `createShareViewPane` | `explorerShareViewPane`, `explorer-share-view-pane`, `data-share-*`, `explorer--share-open` |
| Explorer > Share view > Recipients | same | form `#…-recipients` | `recipients`, `Enter email addresses` |
| Explorer > Share view > Pick users | `js/pages/explorer/contacts-list.js`, `css/pages/explorer-contacts-list.css` | “Pick Users / Groups” → `openContacts` / `initContactsList` | `explorer-contacts-list`, `zaContactsList`, `data-contact-add`, `is-contacts-open`, `DEFAULT_CONTACTS` |
| Explorer > Share view > Permissions | `share-view-pane.js` | “Apply Permissions & Filters” → `showPermissions` | `data-perm-group`, `sharePerm`, `permissionsViewMarkup`, `data-share-view-panel` |
| Explorer > Share view > Invite message | same | “Edit Message” → `[data-share-msg]` | `data-share-edit-msg`, `sendInvite`, `inviteMessageMarkup` |
| Explorer > Share view > Submit | same | `[data-share-submit]` → `onShare` | `data-share-submit`, `View shared successfully` |
| Explorer > Shared details | `js/pages/explorer/shared-details-pane.js`, `css/pages/explorer-shared-details-pane.css` | “Edit Shared Details” / Share pane link → `openSharedDetailsPane` | `explorerSharedDetailsPane`, `explorer-shared-details-pane`, `explorer--shared-details-open`, `data-share-group-toggle` |
| Explorer > Manage Share Details | `js/pages/explorer/manage-share-details-pane.js`, `css/pages/explorer-manage-share-details-pane.css` | Share menu → `openManageShareDetailsPane` | `explorerManageShareDetailsPane`, `explorer-manage-share`, `explorer--manage-share-open` |
| Explorer > Manage Share Details > By Users | same | tab `data-manage-share-panel="0"` | `data-user-toggle`, `explorer-manage-share__user` |
| Explorer > Manage Share Details > By Views | same | tab `data-manage-share-panel="1"` | `data-view-toggle`, `data-manage-share-views` |
| Explorer > Public Views | `js/pages/explorer/public-views-pane.js`, `css/pages/explorer-public-views-pane.css` | Share menu → `openPublicViewsPane` | `explorerPublicViewsPane`, `explorer-public-views`, `explorer--public-views-open` |
| Explorer > Share to Support | `pages/explorer.js` | Share menu → `shareSupportAlert.open()` | `shareSupportDays`, `shareSupportAlert`, `Access Validity` |
| Explorer > Manage Groups / Workspace Admins | stub nav | menu → `#/settings/groups` | `#/settings/groups` |

---

## Home `#/home`

**Primary:** `pages/home.js` · `css/pages/home.css` · `#homePage`

| Path | Files | Entry | Grep |
|------|-------|-------|------|
| Home > Workspace tabs & search | `pages/home.js` | `tabs()` + `searchField` in `init` | `home-panel`, `data-home-panel`, `home__` |
| Home > Card / list grids | same | `home-grid` / `home-list` | `home-grid`, `home-list__row`, `home-thumb` |
| Home > Workspace card menu | same | `createActionMenu` | `createActionMenu`, `data-list-action` |

---

## Reports `#/reports`

**Primary:** `pages/reports.js` · `css/pages/reports.css`  
**Overlay:** `js/components/reports-panel.js` (+ `tree-panel.js`)

| Path | Files | Entry | Grep |
|------|-------|-------|------|
| Reports > Report builder shell | `pages/reports.js` | `render` / `init` | `rp-`, `rp-col`, `rp-shelf`, `data-shelf` |
| Reports > Column drag-drop | same | `initDragDrop` | `DRAG_MIME`, `data-drop-zone`, `rp-chip` |
| Reports > Sidebar Reports panel | `js/components/reports-panel.js`, `js/pages/explorer/view-types-data.js` | rail `data-panel="/reports"` → `openModulePanel` | `module-panel`, `tree-group` — charts + Pivots / Query Tables / Summary Views / Tabular Reports groups; Query Tables → `#/query-table-view` (`qt-selected-view`) |

---

## Query table view `#/query-table-view`

**Primary:** `pages/query-table-view.js` · `css/query-table-view/query-table-view.css`  
**Data:** `js/pages/query-table-view/activities-data.js`

| Path | Files | Entry | Grep |
|------|-------|-------|------|
| Query table view > Activities shell | `pages/query-table-view.js` | `render` / `init` | `qt-page`, `qt-header`, `qt-toolbar`, `qt-table` |
| Query table view > Entry from Explorer Types | `js/pages/explorer/view-types-data.js`, `pages/explorer.js` | card/list click → `qt-selected-view` + `#/query-table-view` | `type-query-tables`, `data-href` |
| Query table view > Entry from Data Create | `pages/data.js` | Create menu → `#/query-table-view` | `New Query Table` |

---

## Dashboards `#/dashboards`

**Primary:** `pages/dashboard.js` · `css/pages/dashboard.css`  
**Overlay:** `js/components/dashboard-panel.js`

| Path | Files | Entry | Grep |
|------|-------|-------|------|
| Dashboards > Dashboard editor | `pages/dashboard.js` | `render` / `init` · `currentViewId()` | `db-editor__`, `data-rail`, `DASHBOARDS` |
| Dashboards > Tool rail | same | `[data-rail=reports\|elements\|widgets]` | `db-editor__rail-item` |
| Dashboards > Sidebar Dashboard panel | `js/components/dashboard-panel.js` | `data-panel="/dashboards"` | `dashboard-panel`, `module-panel` |
| Dashboards > Share > Analytics Bursting | `pages/dashboard.js`, `js/pages/analytics-bursting/` | `#dbShareBtn` → pane | `Analytics Bursting`, `ab-pane` |

---

## Data `#/data`

**Primary:** `pages/data.js` · `css/pages/data.css`  
**Overlay:** `js/components/data-panel.js`

| Path | Files | Entry | Grep |
|------|-------|-------|------|
| Data > Table listing | `pages/data.js` | `render` / `init` | `dl-`, `dl-icon-btn`, `COLUMNS`, `VENDORS` |
| Data > Toolbar menus | same | `createDropdownMenu` / `buttonSplit` | `buttonSplit` |
| Data > Sidebar Data panel | `js/components/data-panel.js` | `data-panel="/data"` | `data-panel`, `module-panel` |

---

## Data Sources `#/data-sources`

**Primary:** `pages/data-sources.js` · `css/pages/data-sources.css`

| Path | Files | Entry | Grep |
|------|-------|-------|------|
| Data Sources > Datasource list | `pages/data-sources.js` | `tabs` + search | `SOURCES`, `za-status` |

---

## Import `#/import`

**Primary:** `pages/import.js` · `css/pages/import.css`

| Path | Files | Entry | Grep |
|------|-------|-------|------|
| Import > Connector chooser | `pages/import.js` | category sidebar + tiles | `imp-tile`, `CATEGORIES`, `CONNECTORS` |

---

## Org Settings `#/org-settings`

**Primary:** `pages/org-settings.js` · `css/pages/org-settings.css`  
**Note:** Reuses Explorer contacts list for Pick Users.

| Path | Files | Entry | Grep |
|------|-------|-------|------|
| Org Settings > Side nav | `pages/org-settings.js` | `sidePane` / `initSidePane` · `NAV_SECTIONS` | `os-side-pane`, `data-os-panel`, `os-page` |
| Org Settings > Organization Details | same | `data-os-panel="org-details"` | `os-details`, `os-profile`, `os-locale` |
| Org Settings > Plan | same | `data-os-panel="plan"` | `os-plan` |
| Org Settings > Manage Users | same | `data-os-panel="users"` | `os-users`, `data-os-user-row` |
| Org Settings > Manage Roles | same | `data-os-panel="roles"` · Create Role `rightPane` | `os-roles`, `os-create-role` |
| Org Settings > Logo Rebrand | same | Controls → `data-os-panel="logo-rebrand"` | `os-logo-rebrand`, `initLogoRebrand` |
| Org Settings > Feature Controls | same | Controls → `data-os-panel="feature-controls"` | `os-feature-controls`, `initFeatureControls` |
| Org Settings > Security Controls | same | Controls → `data-os-panel="security-controls"` | Live-aligned: Access matrix + Edit right pane, IP ranges/table, Code Studio empty state — `os-security-controls`, `initSecurityControls` |
| Org Settings > GenAI Configuration | same | Controls → `data-os-panel="genai"` | Live-aligned: Skills accordion (bold title + inline Note) · Access checkboxes · Optimization · Authentication logos + Note box — `os-genai`, `initGenai` |
| Org Settings > Notifications | same | Controls → `data-os-panel="notifications"` | Live-aligned: Row Usage + User count toggles/thresholds — `os-notifications`, `initNotifications` |
| Org Settings > Email Settings | same | Controls → `data-os-panel="email-delivery"` (nav: Email Delivery) | Live-aligned: Deliverability + Organization Email tabs, empty states + Add Domain / Add Email dialogs — `os-email-settings`, `initEmailSettings` |
| Org Settings > Portal | same | Controls → `data-os-panel="portal"` | Live-aligned: Manage Portal Settings intro, Create New Portal, portal list table — `os-portal`, `initPortal` |
| Org Settings > Manage Third Party Apps | same | Controls → `data-os-panel="third-party-apps"` | Live-aligned: intro + empty (`noDataSourcesLight` / No integration available) — `os-third-party` |
| Org Settings > Audit Logs | same | Data Administration → `data-os-panel="audit-logs"` | Live-aligned: Access / Activity / API / GenAI log toggles + Note — `os-audit-logs`, `initAuditLogs` |
| Org Settings > Add Users | same | Add Users → `rightPane` | `os-add-users`, `Add Users` |
| Org Settings > Add Users > Pick users | `js/pages/explorer/contacts-list.js`, `css/pages/explorer-contacts-list.css` | “Pick Users” → `initContactsList` | `os-add-users-contacts`, `is-contacts-open`, `explorer-contacts-list` |
| Org Settings > Change role | same | row → `createDialog` | `os-users-role-dialog`, `CHANGE_ROLE_OPTIONS` |

---

## Zia `#/zia`

**Primary:** `pages/zia.js` · `css/pages/zia.css`

| Path | Files | Entry | Grep |
|------|-------|-------|------|
| Zia > Ask Zia landing | `pages/zia.js` | `render` / `init` | `zia-skill-col`, `SKILLS`, `RECENTS` |
| Zia > Conversation | same | prompt / compose | `MOCK_ANSWER`, `zia-` |

---

## Code Studio `#/code-studio`

**Primary:** `pages/code-studio.js` · `css/pages/code-studio.css`

| Path | Files | Entry | Grep |
|------|-------|-------|------|
| Code Studio > Type picker | `pages/code-studio.js` | `TYPES` cards | `Data Transformation`, `ML Model` |
| Code Studio > IDE editor | same | after type select | `renderCodeLines`, `SAMPLE_CODE` |

---

## AutoML `#/auto-ml`

**Primary:** `pages/auto-ml.js` · `css/pages/auto-ml.css`

| Path | Files | Entry | Grep |
|------|-------|-------|------|
| AutoML > Listing / empty | `pages/auto-ml.js` | `render` | `aml-page`, `aml-header` |
| AutoML > New Analysis | same | New Analysis → type dialog | `aml-type-dialog`, `data-aml-type`, `data-aml-backdrop` |

---

## Model Registry `#/model-registry`

**Primary:** `pages/model-registry.js` · `pages/model-registry-flows.js` · `css/pages/model-registry.css`  
**Entry:** `render()` / `init()` · sidebar / home workspace / topbar tab

| Path | Files | Entry | Grep |
|------|-------|-------|------|
| Model Registry > Models / Compare / Deployments | `pages/model-registry.js` | primary tabs | `mr-tabs`, `MODELS`, `COMPARISONS`, `DEPLOYMENTS` |
| Model Registry > Versions pane | same | model row / version link → `createVersionsPane` | `mr-versions-pane`, `openVersions` |
| Model Registry > Versions > View Details | `model-registry-flows.js` → detail page | row menu **View Details** → `#/model-registry/models/:id` | `viewDetails`, `getDetailModelId`, `mr-detail` |
| Model Registry > Model detail | `pages/model-registry.js` | `renderModelDetailPage` / `initModelDetailPage` | `mr-page--detail`, `mr-detail__nav`, `DETAIL_TABS` |
| Model Registry > Compare list | same | Compare Models tab table | `compareTable`, `wireCompareList` |
| Model Registry > New Comparison | same + flows | CTA → topbar tab + `#/model-registry/compare/new` | `openCompareInTopbar`, `mr-compare-new` |
| Model Registry > Open comparison | same + flows | row click → topbar tab + `#/model-registry/compare/:slug` | `slugifyComparisonName`, `comparePageHtml`, `wireComparePage` |
| Model Registry > Register / Deploy / Retrain | `pages/model-registry-flows.js` | CTAs / version actions | `initRegisterModelFlow`, `initDeployPaneFlow`, `initVersionActionFlows` |

---

## Shell (global)

**Boot:** `js/main.js` → topbar / sidebar · `js/theme.js` · `js/router.js`

### Shell > Topbar

| Path | Files | Entry | Grep |
|------|-------|-------|------|
| Shell > Topbar chrome | `js/components/topbar.js`, `css/topbar.css` | `mount` / `init` | `topbar`, `topbarWorkspaceBtn`, `topbar-tab` |
| Shell > Workspace menu | same | `#topbarWorkspaceBtn` | `topbar-workspace` |
| Shell > Help / Profile | `popup-menu.js`, `profile-menu.js` | help & avatar | `createProfileMenu`, `data-za-theme` |
| Shell > Feedback | `js/components/feedback.js` | `#topbarFeedbackBtn` → `mountFeedback` | `topbarFeedbackBtn` |
| Shell > Org Settings shortcut | topbar | `href="#/org-settings"` | `data-topbar="org-settings"` |

### Shell > Sidebar

| Path | Files | Entry | Grep |
|------|-------|-------|------|
| Shell > Primary rail | `js/components/sidebar.js` | `NAV_ITEMS` | `sidebar-nav-item`, `sidebarPrimary` |
| Shell > Create panel | `js/components/create-panel.js` | `#sidebarAddBtn` → `#sidebarCreate` | `create-panel`, `create-item`, `sidebarCreate` |
| Shell > Module overlays | `dashboard-panel.js`, `reports-panel.js`, `data-panel.js`, `module-panel-state.js`, `tree-panel.js` | `data-panel` → `openModulePanel` | `sidebarModule`, `module-panel`, `openModulePanel` |
| Shell > Viewer / collapse | `sidebar.js` | `#sidebarViewerToggle`, `#sidebarCollapseBtn` | `sidebar-viewer` |

### Shell > Stubs / showcase

| Path | Files | Entry | Grep |
|------|-------|-------|------|
| Shell > Settings / Trash stubs | `pages/stub.js` via `main.js` | `#/settings`, `#/trash` | `stub(` |
| Shell > Components showcase | `pages/components.js` | `#/components` | DS demos (not product nav) |
| Shell > AI Design Components | `pages/ai-design-components.js`, `ai-design-components/` | `#/ai-design-components` | Agent-staged controls (not product nav; components only) |

---

## Cross-links

| Shared piece | Used by |
|--------------|---------|
| `js/pages/explorer/contacts-list.js` | Explorer > Share view > Pick users · Org Settings > Add Users > Pick users |
| Explorer right panes | Mutually exclusive via `closeOtherRightPanes` in `pages/explorer.js` |
| Pane factories | `create*Pane({ host, id, onOpenChange })` → `{ open, close, toggle, isOpen, … }` |
| Page contract | `render` + `init` (+ optional `destroy`) — see [add-page.md](add-page.md) |

## Maintenance

When you add a page, pane, or subflow: add a hierarchy row (path, files, entry, grep). Keep [routes-inventory.md](routes-inventory.md) in sync for new hash routes.
