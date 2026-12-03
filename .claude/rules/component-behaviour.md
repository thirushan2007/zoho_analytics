# Component behaviour

Cursor mirror: `.cursor/rules/component-behaviour.mdc` · skill: `.claude/skills/component-behaviour/SKILL.md`

**Principle:** prefer existing product patterns over new interaction models.

## List view

- Edit/settings → **right pane** (`rightPane()` / `createRightPane()`).
- Delete actions **hidden by default**, shown on **row hover**.
- Design view + list mode only when required — **ask user**.

## Right pane

- **No stacked panes** — replace content; use **Back** for deeper steps (`za-right-pane__back`).
- Consistent input layout (L→R or T→B) per pane.
- Scroll inside `.za-right-pane__body`; mask long lists.

## Add new

Repeatable rows → **`+ Add new`** via **`za-link`**, not a button.

## Input popover

`createPopupMenu()` / `createDropdownMenu()` anchored to trigger; **2px** gap (`--za-gap-xs`), flip when clipped.

## Ask Zia

Responsive in all contexts (Zia pages + embedded/supporting UI).

## NLP

Forecast, Trendline, Clustering, Anomaly/Outlier share the **same interaction shell**.
