# AI Design Components

Staging area for **controls** designed and developed by agents. Not the official Zoho Analytics design system.

## Hard rules

- **Components only** — helpers in `js/`, styles in `css/`. Never put pages, panes, or feature flows here (`pages/`, `js/pages/` stay elsewhere).
- Showcase: `#/ai-design-components` (`pages/ai-design-components.js`).
- Official product DS stays in `css/za-design-system/` + `js/components/` + `#/components`.

## Detect while merging (auto)

Agents (and you) can detect non-core / merge-added components and optionally move them here:

```bash
# Report only — preferred first step
npm run detect:ai-components
npm run detect:ai-components -- --base origin/default

# After approval — relocate candidates into this folder
npm run detect:ai-components -- --base origin/default --move
```

The script:

1. Finds new or non-allowlisted controls under `js/components/` / `css/za-design-system/`
2. Skips core DS and **never** touches pages
3. With `--move`, relocates helpers/CSS into `ai-design-components/`
4. Prints a **“You still need to add”** checklist (index.html link, `COMPONENTS` registry, import fixes)

Agent skill: `stage-ai-components` (Cursor / Claude).

## Add a component (manual)

1. Create `js/<name>.js` (markup / helper) and `css/<name>.css` (tokens / `--za-*` where possible).
2. Link the CSS from `index.html`.
3. Register a sample in the `COMPONENTS` registry in `pages/ai-design-components.js`.
4. Cover empty / error / hover / action / edge states for the control.

## Promote to design system

When approved as product DS:

1. Move styles → `css/za-design-system/<name>.css`
2. Move helper → `js/components/<name>.js`
3. Link CSS from `index.html` (DS section)
4. Add a sample on `#/components`
5. Remove from this folder and from the AI showcase registry

## Empty folder

`js/` and `css/` hold staged controls (e.g. `progress`, `upload-dropzone`, `segmented-control`, `type-card`, `calendar`, `choose-organization`, `manage-organizations-dialog`, `org-details-dialog`, `alert-dialog`). Add more as agents build them.
