# Icons & SVG sprites

Safari does not support external `<use href="file.svg#id">`, so sprites are **fetched once and inlined** into a hidden host (`#za-icon-sprites`) before shell markup.

## API

```js
import { loadSprites, icon } from './icons.js';

await loadSprites(); // already called in main.js — safe to call again
el.innerHTML = icon('ZA-search', { size: 16 });
el.innerHTML = icon('ZR-explorer', { size: 18, title: 'Explorer' }); // named
```

| Option | Default | Notes |
|--------|---------|--------|
| `size` | `16` | Square width/height |
| `width` / `height` | — | Override size |
| `cls` | `''` | Extra classes on the `<svg>` |
| `title` | omit | If set → `role="img"` + `aria-label`; if omit → decorative (`aria-hidden="true"`) |

Helper lives in [`js/icons.js`](../js/icons.js). Output class: `za-icon`.

## Sprite files

Directory: `images/icons/`. Load order in `SPRITES` is **precedence**: first sprite wins when symbol ids collide; later duplicates are stripped.

| File | Typical symbols |
|------|-----------------|
| `sideNavBarIcons.svg` | `ZR-explorer`, `ZR-dashboards`, `ZR-reports`, `ZR-data`, `ZR-zia`, `ZR-dataSocure`, `ZR-settings`, `ZR-trash` |
| `commonIcons.svg` | `ZA-search`, `ZA-notification`, `ZA-settings`, `ZA-help`, `ZA-AutoML_nav`, `ZA-collapse` |
| `baseIcons.svg` | `ZR-dropDown`, `ZR-close`, `ZR-user` |
| `shellIcons.svg` | `ZA-appLauncher` |
| `navBarIcons.svg` | `ZA-dashboard-tab`, `ZA-codestudioDefault` |
| `zaCommonIcons.svg` | `ZR-createNew` |
| `ZALogos.svg` | `ZA-prodLogo` |
| `zaExplorerIcons.svg` | `ZA-Tag`, `ZA-Copy`, `ZA-Paste`, `ZA-Undo`, … |
| `ProfileSlider.svg` | `ZA-Dark`, `ZA-Light`, `ZA-Night`, `ZA-System`, … |
| `datatype.svg` | `DT-dataTypeText`, `DT-dataTypeNumber`, … |
| `chartchooser.svg` | Chart type glyphs |
| `zaZiaCopilot.svg` | Zia / send / speak |
| `logo.svg` | Import connector marks |
| `emptyStates.svg` | Empty illustrations |
| `dialogueIcons.svg` | Discussion / comment |

## Adding a symbol

1. Prefer an **existing** symbol id already used in the product / Figma set.
2. Add a `<symbol id="…">` to the appropriate sprite SVG under `images/icons/`.
3. If the file is new, append it to the `SPRITES` array in `js/icons.js` (order = precedence).
4. Reference via `icon('Your-Id', { size, title? })`.
5. Decorative icons in buttons that already have an accessible name: omit `title` (default `aria-hidden`).

## Help / tooltip affordance

**`ZA-help`** (`commonIcons.svg`) is the canonical icon for inline help buttons that open tooltips. Pair it with `data-tooltip` (truncate tooltip system in `js/components/truncate-tooltip.js`) — do **not** use native `title=` for tooltip text.

```js
`<button type="button" class="mr-register-field-help"
        data-tooltip="Register this trained model as a new model in the registry."
        aria-label="About New Model">
  ${icon('ZA-help', { size: 16 })}
</button>`
```

When the help control sits next to visible label text, the icon stays decorative (`aria-hidden` via default `icon()` behavior). Icon-only help buttons **must** include `aria-label`.

## Do not

- Invent large inline SVG sets for shell chrome when a sprite exists
- Rely on external `<use href="images/icons/….svg#id">` (breaks Safari)
- Put conflicting ids in earlier sprites without intending them to win

---

## Grid tiers

Normalize UI icons to a **square** viewBox tier. Illustrations and connector logos keep intrinsic aspect ratio (`logo` tier).

| Tier | viewBox | Typical use |
|------|---------|-------------|
| **xs** | `0 0 12 12` | Status glyphs, compact badges |
| **sm** | `0 0 16 16` | Default UI (`icon()` default `size: 16`) |
| **md** | `0 0 20 20` | Toolbar, datatype |
| **lg** | `0 0 24 24` | Side nav, primary actions |
| **xl** | `0 0 32 32` | Large shell icons |
| **logo** | intrinsic | Import connectors, empty states — `preserveAspectRatio="xMidYMid meet"` only |

**UI-tier rules:** square integer viewBox · never `preserveAspectRatio="none"` · monochrome paths use `currentColor` · ~1 unit optical inset · strip Figma export cruft.

---

## Semantic naming

Sprite **symbol ids stay unchanged** (`ZR-settings`, `ZA-search`, …). Each symbol or standalone file also carries:

| Attribute | Example | Purpose |
|-----------|---------|---------|
| `data-za-name` | `settings` | Semantic slug for search/tooling |
| `data-za-label` | `Settings` | Display name |
| `data-za-category` | `nav` | Grouping |

Standalone files: `{domain}-{slug}.svg` — e.g. `table-copy.svg`, `dashboard-settings.svg`.

Catalog: [`data/icon-registry.json`](../data/icon-registry.json)

### Nav icons (side bar)

| Semantic name | Symbol id | Label |
|---------------|-----------|-------|
| `explorer` | `ZR-explorer` | Explorer |
| `dashboards` | `ZR-dashboards` | Dashboard |
| `reports` | `ZR-reports` | Reports |
| `data` | `ZR-data` | Data |
| `zia` | `ZR-zia` | Zia |
| `data-source` | `ZR-dataSocure` | Data Sources |
| `code-studio` | `ZA-codestudioDefault` | Code Studio |
| `auto-ml` | `ZA-AutoML_nav` | Auto ML |
| `settings` | `ZR-settings` | Settings |
| `trash` | `ZR-trash` | Trash |

---

## Audit & normalize

```bash
npm run audit:icons              # report alignment + naming issues
npm run audit:icons -- --strict  # exit 1 if violations remain
npm run normalize:icons -- --dry-run
npm run normalize:icons -- --path images/za-ds
npm run normalize:icons -- --all-sprites          # annotate only
npm run normalize:icons -- --all-sprites --fit    # annotate + grid alignment
npm run normalize:icons -- --all
```

Scripts: [`scripts/audit-icons.mjs`](../scripts/audit-icons.mjs) · [`scripts/normalize-icons.mjs`](../scripts/normalize-icons.mjs)

When adding a symbol: register in `data/icon-registry.json`, run normalize on the sprite file, then audit.

## Do not (alignment)

- Export UI icons with `preserveAspectRatio="none"` or fractional viewBoxes from Figma without normalizing
- Hardcode `#494949` / `#006AFF` on monochrome UI icons — use `currentColor`
