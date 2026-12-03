# Component styling playbook

How agents should use or restyle Zoho Analytics proto `za-*` controls. Details live in **source** and `#/components` — do not copy full APIs into skills.

Skill: `style-za-component`. New missing control: `add-ds-component`. Overview: [design-system.md](design-system.md).  
Where used / examples: [component-registry.md](component-registry.md).

## Rules

1. Prefer the helper under `js/components/` — no page-local lookalikes.
2. Change look only in `css/za-design-system/<name>.css` with `--za-*` tokens (or add tokens in `colors.css` / `spacing.css` / `typography.css`).
3. Page CSS may **place/size** the control — never redefine its colors, radii, shadows, or type.
4. Themes: semantic tokens so Dark / Light / Night work — no page-local dark CSS.
5. Menus: `createDropdownMenu` / `createPopupMenu` only.
6. Verify on `#/components`; keep a11y (name, keyboard, `--za-focus-ring`).
7. No Tailwind from Figma MCP.

## Lookup (need → helper → CSS)

| Need | Helper file | CSS |
|------|-------------|-----|
| Button / split | `button.js` | `button.css` |
| Text / search / select / stepper | `input.js` | `input.css` |
| Toggle | `toggle.js` | `toggle.css` |
| Checkbox | `checkbox.js` | `checkbox.css` |
| Radio | `radio.js` | `radio.css` |
| Link text | `link.js` | `link.css` |
| Note | `note.js` | `note.css` |
| Status pill | `status.js` | `status.css` |
| Tag | `tag.js` | `tag.css` |
| Token field | `token-field.js` | `token-field.css` |
| Ribbon | `ribbon.js` | `ribbon.css` |
| Slider | `slider.js` | `slider.css` |
| Progress | `progress.js` | `progress.css` |
| Calendar | `ai-design-components/js/calendar.js` | `ai-design-components/css/calendar.css` |
| Tabs | `tabs.js` | `tabs.css` |
| Card | `card.js` | `card.css` |
| Widget / KPI | `widget.js` | `widget.css` |
| Pie chart | `pie-chart.js` | `pie-chart.css` |
| Line chart | `line-chart.js` | `line-chart.css` |
| Combo chart | `combo-chart.js` | `combo-chart.css` |
| Scatter plot | `scatter-chart.js` | `scatter-chart.css` |
| Tree map | `treemap-chart.js` | `treemap-chart.css` |
| Bubble chart | `bubble-chart.js` | `bubble-chart.css` |
| Sankey chart | `sankey-chart.js` | `sankey-chart.css` |
| Sunburst chart | `sunburst-chart.js` | `sunburst-chart.css` |
| Funnel chart | `funnel-chart.js` | `funnel-chart.css` |
| Area chart | `area-chart.js` | `area-chart.css` |
| Wizard | `wizard.js` | `wizard.css` |
| Tooltip / truncate | `tooltip.js`, `truncate-tooltip.js` | `tooltip.css` |
| Color picker | `color-picker.js` | `color-picker.css` |
| Dialog | `dialog.js` | `dialog.css` |
| Alert | `alert.js` | `alert.css` |
| Notification / toast | `notification.js` | `notification.css` |
| Right pane | `right-pane.js` | `right-pane.css` |
| Side pane | `side-pane.js` | `side-pane.css` |
| Feedback | `feedback.js` | `feedback.css` |
| Table | `table.js` | `table.css` |
| List view | `list-view.js` | `list-view.css` |
| Pop up — Menu | `popup-menu.js` | `popup-menu.css` |
| Filter pane | `filter-pane.js` | `filter-pane.css` |
| Profile / appearance | `profile-menu.js` | `profile-menu.css` |

Paths: helpers in `js/components/`, styles in `css/za-design-system/`.

## After looking up

Read the helper + CSS files for options, variants, and tokens. For real product examples, open a path from [component-registry.md](component-registry.md). Then implement. Do not invent props or classes not present in source.
