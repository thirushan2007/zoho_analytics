# Model Registry — product flow

Interactive reference for the Model Registry feature in the Zoho Analytics prototype.  
Updated to match the current codebase (list · detail · FigJam-style compare canvas).

| | |
|---|---|
| **Design reference** | [Model Registry Dashboard (Figma proto)](https://ready-shine-17384619.figma.site/) · [Modal Registry Figma](https://www.figma.com/design/rVvUGQEoYxeAfBfVUvs51K/Modal-Registry?node-id=21-32014) |
| **Prototype routes** | `#/model-registry` · `#/model-registry/models/:id` · `#/model-registry/compare/new` · `#/model-registry/compare/:slug` |
| **Page module** | `pages/model-registry.js` |
| **Flows** | `pages/model-registry-flows.js` |
| **Page styles** | `css/pages/model-registry.css` (layout only; controls use DS) |

---

## Overview

Model Registry lets workspace users **register**, **compare**, and **deploy** machine learning models. The page sits inside the standard Analytics shell (topbar + sidebar) and is organized as three primary tabs:

- **Models** — registered models and their versions
- **Compare Models** — saved side-by-side comparisons (opens full compare pages in topbar tabs)
- **Deployments** — live deployment endpoints

Page header (outside the canvas card):

- **Title:** Model Registry
- **Subtitle:** Manage, deploy and monitor your models

---

## Entry flows

```mermaid
flowchart TD
  Home["#/home — Workspaces tab"] -->|Click workspace row or card| MR["#/model-registry"]
  Sidebar["Sidebar — Model Registry"] --> MR
  TopbarTab["Topbar tab — Model Registry"] --> MR
  MR --> ModelsTab[Models tab]
  MR --> CompareTab[Compare Models tab]
  MR --> DeployTab[Deployments tab]
  CompareTab -->|row or New Comparison| ComparePage["#/model-registry/compare/..."]
  ComparePage -->|Back| CompareTab
```

### Primary path (workspace context)

1. User lands on **Home** (`#/home`).
2. **Workspaces** tab is selected by default.
3. User clicks a workspace row or card.
4. Shell updates:
   - Topbar workspace label → workspace name (`enterWorkspace()` in `js/components/topbar-tabs.js`)
   - New topbar tab opens: **Model Registry** (`openTopbarTab()`)
   - Route navigates to `#/model-registry` (`pages/home.js`)

### Direct path

- Sidebar link **Model Registry** → `#/model-registry`
- Does **not** set workspace name or open a topbar tab unless that was done earlier in the session.

### Topbar tab sync

- Router syncs against the **full hash path** (`js/router.js` → `syncTopbarTabForRoute(currentPath())`).
- Exact match preferred, then longest route prefix (`js/components/topbar-tabs.js`).
- Compare pages keep the **Compare Models** tab selected while on `#/model-registry/compare/...`.

---

## Page shell (list)

```
┌─────────────────────────────────────────────────────────┐
│ Model Registry                                          │
│ Manage, deploy and monitor your models                  │
├─────────────────────────────────────────────────────────┤
│ [ Models ]  [ Compare Models ]  [ Deployments ]         │
├─────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────┐ │
│ │ Section title + subtitle    [ Search ] [ + CTA ]    │ │
│ │ Table content (.mr-card canvas)                     │ │
│ └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

| Element | Models | Compare Models | Deployments |
|---------|--------|----------------|-------------|
| Section title | Models | Compare Models | Deployments |
| Subtitle | Manage Models and Versions that are registered | Analyze and compare your machine learning models side by side | Configure and manage your deployments |
| Search | Search models | Search comparisons | Search deployments |
| Primary CTA | + Register Model | + New Comparison | + New Deployment |

---

## Models tab

### List view

**Columns:** expand · MODEL NAME · VERSIONS · TARGET · CREATED BY · LAST MODIFIED · row menu

**Mock data (5 rows):** Customer Churn Predictor, Sales Forecast Engine, Product Recommendation ML, Fraud Detection System, Inventory Optimizer.

**Row menu:** Open · Edit · Delete (actions are proto notifications).

### Expand → versions

Nested version sub-table. Churn has seeded version rows; others may show empty state.

**Version row menu:** View Details → `#/model-registry/models/:id` · Deploy · Retrain · …

### Register Model

**+ Register Model** opens a right pane wizard (`initRegisterModelFlow` in `model-registry-flows.js`): source cards → trained model table → registration details.

---

## Model detail

**Route:** `#/model-registry/models/:id` (optional `/:version`)

**Shell:** left Models nav (`za-side-pane`) + workspace with tabs:

| Tab | Content |
|-----|---------|
| Details | Overview KV + performance widgets |
| Explanation | Feature importance progress bars + PDP |
| Performance | Metrics / confusion-style content |
| What-If Analysis | Input features + Process Prediction + donut output |
| Deployments | Version-scoped deployment table + more-actions |
| Activity Log | `za-calendar` + activity `za-table` |

---

## Compare Models tab

### List view

**Columns:** Comparison name · Models included (`za-tag` + `+N` overflow tooltip) · Created by · Created at · Last opened · hover delete

**Mock comparisons:**

| Name | Slug |
|------|------|
| Churn Models Performance Analysis | `churn-models-performance-analysis` |
| Sales Forecast Comparison | `sales-forecast-comparison` |
| Recommendation Algorithm Analysis | `recommendation-algorithm-analysis` |

- Whole row click (except delete) opens compare page + topbar tab.
- Delete uses `createAlertDialog`.

### Routes and topbar

| Action | Route | Topbar tab id | Tab label |
|--------|-------|---------------|-----------|
| New Comparison | `#/model-registry/compare/new` | `mr-compare-new` | Compare Models |
| Open saved | `#/model-registry/compare/:slug` | `mr-compare-<slug>` | Compare Models |

**Back** → `#/model-registry` with Compare tab selected (`sessionStorage` key `mr-open-compare-tab`).

### Compare page UI

**Header:** back · title (comparison name or “New Comparison”) · subtitle “Compare model performance side by side” · Zia Insights · Run Prediction · Save Comparison.

**Canvas (`.mr-card.mr-compare-canvas`):**

- Dotted grid background (FigJam-like).
- **Pan / zoom:** drag empty canvas (or Space+drag / middle-click); wheel pans; Ctrl/Cmd+wheel zooms.
- **Floating zoom toolbar** (bottom-right): zoom out · percent · zoom in (no `+` add button on toolbar).
- **Stage:** columns + **Add Model** `za-link` to the right of columns (new compare only; max 3 cards).

**Per card (Model A / B / C):**

- Chrome header: slot title + **ZR-close** (removes card; keeps ≥1; re-labels A/B/C).
- Caption “Select a Model to compare” + `selectField` (model name only — **no version badge in the input**).
- Empty: `za-note` “No Model Selected”.
- Filled:
  - **Overview** — `Label : Value` (Accuracy emphasized; Status = Deployed pill).
  - **Performance Metrics** — 2×2 **gray** cards (value + label; no `za-widget`).
  - **Feature Importance** — Cost Count bar chart shell.

**Run Prediction** opens a sliding **right pane** (What-If–style inputs + Process Prediction).

**Zia Insights** opens a large sliding **right pane** (Figma Modal Registry `69:4840`): Mode select (Low/Medium/High), text/visual toggle, Recommended Model note, Performance snapshot cards, Key Insights, collapsible Recommendations, Why this model leads (+ Know more), Predictive Outlook; footer Cancel · OK. Empty when fewer than two models are selected. Mutually exclusive with Run Prediction.

**Data:** `COMPARE_SLOT_DETAILS` / `COMPARE_MODEL_OPTIONS` in `model-registry-flows.js`.

```mermaid
flowchart LR
  list[Compare list]
  tab[Topbar Compare Models]
  page[Compare page canvas]
  list -->|row or New Comparison| tab
  tab --> page
  page -->|Back| list
  page -->|Run Prediction| pane[Right pane]
  page -->|Zia Insights| zia[Zia Insights pane]
```

---

## Deployments tab

**Columns:** Deployment name · Model · Version · Type · Source · Status · Last run · Created by · row menu

**+ New Deployment** → Create Deployment right pane (`initDeployPaneFlow`): name, model, version, environment radios, server size, credits hint.

---

## Implementation status

| Area | Status |
|------|--------|
| List tabs + search | Yes |
| Register Model wizard (right pane) | Yes |
| Model detail + version tabs | Yes |
| Compare list + delete alert | Yes |
| Compare routes + topbar | Yes |
| FigJam canvas pan/zoom + zoombar | Yes |
| Add Model link beside columns | Yes |
| Column close (ZR-close) | Yes |
| Gray metric cards | Yes |
| Run Prediction right pane | Yes |
| Zia Insights right pane | Yes |
| Create Deployment pane | Yes |
| Persist new comparisons | No (out of scope) |

---

## Related files

| Concern | Path |
|---------|------|
| Page logic + mock data | `pages/model-registry.js` |
| Register · compare · deploy flows | `pages/model-registry-flows.js` |
| Layout CSS | `css/pages/model-registry.css` |
| Topbar tabs | `js/components/topbar-tabs.js` |
| Router (full-path tab sync) | `js/router.js` |
| Route registration | `js/main.js` |
| Module registry | `docs/module-registry.md` |
| Routes inventory | `docs/routes-inventory.md` |

### Design-system components used

`za-tabs` · `za-table` · `za-btn` · `za-link` · `za-status` · `za-tag` · `za-note` · `za-widget` · `za-right-pane` · `za-side-pane` · `za-calendar` · `searchField()` · `selectField()` · `textField()` · `createDropdownMenu()` · `createAlertDialog()` · `icon()` · `tabs()`

---

## Running locally

```bash
npm install
npm run dev
```

**Quick paths:**

- List: `http://localhost:5173/#/model-registry`
- Compare (saved): `http://localhost:5173/#/model-registry/compare/churn-models-performance-analysis`
- Compare (new): `http://localhost:5173/#/model-registry/compare/new`
- Detail: `http://localhost:5173/#/model-registry/models/<model-id>`
- Workspace entry: `#/home` → Workspaces → click a workspace
