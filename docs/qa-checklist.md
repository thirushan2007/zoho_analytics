# QA checklist — Analytics proto UI

Run after building or editing a page, DS component, or shell surface. Prefer file:line findings when reviewing.

## Design system

- [ ] Interactive UI uses `za-*` / helpers from `js/components/` — no page-local lookalikes
- [ ] New controls were added to the DS (CSS → `index.html` link → helper → `#/components`) before page use
- [ ] Menus use `createDropdownMenu` / `createPopupMenu` only (Menu Options variants)
- [ ] No Tailwind classes or pasted MCP utility CSS

## Tokens & themes

- [ ] Feature layout CSS in `css/<feature>/` (new work) or legacy `css/pages/` uses only `--za-*` for color, type, space, radius, shadow
- [ ] Surfaces use semantic tokens (`--za-bg-canvas`, `--za-text-primary`, …), not raw hex / `--za-color-white` for chrome
- [ ] Smoke Dark / Light / Night (and Auto if touched) — no broken contrast or page-local dark hacks

## Accessibility

- [ ] Native `button` / `a` / `input` over clickable `div`s
- [ ] Icon-only controls have `aria-label` (or visible text)
- [ ] `:focus-visible` uses `var(--za-focus-ring)` — no bare `outline: none`
- [ ] Dialogs: `role="dialog|alertdialog"`, labelled, focus trap, Escape, restore focus
- [ ] Tabs: `initTabs()` / roving tabindex; toggles: `role="switch"` + `aria-checked`
- [ ] Decorative icons: `aria-hidden` (default `icon()`); no `title=` for truncated labels — truncate tooltip instead

## UI states

- [ ] Empty: no-data / no-results / first-use empty (message + CTA when needed); reuse `icon()` / `emptyStates.svg` when appropriate
- [ ] Error: inline field errors (`aria-invalid` + `aria-describedby`), page/panel failure, destructive confirm — no silent failure (`za-alert` / `za-note` / dialog)
- [ ] Hover: interactive controls use DS hover — no page-local hover chrome
- [ ] Action: default · hover · active/pressed · selected · focus-visible · disabled · loading/busy where supported
- [ ] Edge cases: long labels (truncate + tooltip), zero/one/many items, filtered-to-empty, overflow menus, keyboard-only paths
- [ ] Scope constraints: stay inside approved Figma/brief/feature scope; cover in-scope limits (disabled actions, permissions, max selection, no-match search)

## Page / router

- [ ] Route registered in `js/main.js`; hash `#/<path>` renders
- [ ] `init()` runs after `render()` for interactive wiring; `destroy()` cleans up if listeners/menus persist
- [ ] Page CSS linked from `index.html` when a new sheet was added
- [ ] Nav entry updated if the screen belongs in the sidebar/topbar
- [ ] [routes-inventory.md](routes-inventory.md) updated for new routes

## Icons

- [ ] Product chrome icons use `icon()` + sprites — not ad-hoc external `<use>` files
