# Design system file restrictions

Cursor: `.cursor/rules/design-system-restrictions.mdc`

**Read yes · Write no** on official design-system paths unless the user **explicitly** approves DS edits.

## Official DS (read yes, write no)

- `css/za-design-system/**`
- `js/components/**`
- `pages/components.js`
- DS stylesheet links in `index.html`
- `docs/design-system.md`, `docs/component-registry.md`

Read freely before building UI. Do not create, edit, or overwrite these paths during a normal page/feature task — even after “implement” / “go ahead” — unless the approval **names DS files**.

## Staging (read yes, write after approval)

- `ai-design-components/js/**`, `ai-design-components/css/**`
- `pages/ai-design-components.js` (registry entries for staged components only)

Use for new agent-built controls before promotion. Skill: `stage-ai-components`.

## Missing control workflow

1. Read DS + `#/components`.
2. Propose staging vs official DS promotion.
3. Wait for approval that specifies paths.
4. Write only approved scope.

Never restyle DS from `css/pages/`.
