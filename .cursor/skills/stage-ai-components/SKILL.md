---
name: stage-ai-components
description: >-
  Detect and stage agent-built UI controls into ai-design-components/ (merge
  or new-control review). Moves components only — never pages. Notifies where
  to register samples and link CSS. Use when merging branches, reviewing new
  components, or user asks to stage AI design components.
---

# Stage AI Design Components

## When to use

- Merging a branch that added controls under `js/components/` or `css/za-design-system/`
- Reviewing agent-built controls that are not yet official product DS
- User asks to detect / move / stage AI design components

## Hard rules

- **Components only** — helpers + CSS. **Never** move `pages/` or `js/pages/`.
- **Do not move core DS** (allowlist in `scripts/detect-ai-components.mjs`).
- **Write / move only after user approval** ([docs/agent-restrictions.md](../../../docs/agent-restrictions.md)).
- Official product DS stays in `za-design-system` + `js/components/` + `#/components`.

## Procedure

1. **Detect** (read-only):
   ```bash
   # Against merge base (preferred while merging)
   node scripts/detect-ai-components.mjs --base origin/default

   # Or scan tree for anything outside the core allowlist
   node scripts/detect-ai-components.mjs
   ```
2. **Report** candidates to the user (script prints them). Ask before moving.
3. **Move** (after approval):
   ```bash
   node scripts/detect-ai-components.mjs --base origin/default --move
   ```
4. **Notify** the user with the script’s “You still need to add” checklist. Typical items:
   - Link `ai-design-components/css/<name>.css` in `index.html`
   - Add `{ id, title, description, render }` to `COMPONENTS` in `pages/ai-design-components.js`
   - Fix imports that still point at `js/components/<name>.js`
   - Remove mistaken samples from `pages/components.js`
5. Smoke-check `#/ai-design-components`.

## Notify template (include in the reply)

```markdown
### Staged to AI Design Components
- `<name>` → `ai-design-components/js/<name>.js` (+ css if present)

### You still need to add
1. `index.html` — stylesheet link for `ai-design-components/css/<name>.css`
2. `pages/ai-design-components.js` — `COMPONENTS` registry entry `id: '<name>'`
3. Update product imports if anything still loads `js/components/<name>.js`
```

## Do not

- Auto-move core DS (button, input, popup-menu, token-field, feedback, …)
- Stage Explorer panes or any page module
- Skip the user-facing wiring notification after a move
