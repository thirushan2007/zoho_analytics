# Field Mapper Component (Proto)

> Standalone visual column mapping component ported from the live DataModelMapping product component.

## What Changed from the Live Code

| Layer | Live Product | Proto |
|-------|-------------|-------|
| **Connection engine** | Lyte Connect framework (`lyte-connect.js` + `app.js`) | Vanilla SVG bezier paths (`lyte-connect-helper.js` rewritten) |
| **Template** | Lyte Component template (`data-model-mapping.html`) | Vanilla DOM generation inside `insertShape()` |
| **Module system** | ES modules (`import`/`export`) | IIFEs with `window` globals |
| **Styles** | SCSS (`main.scss`) | Plain CSS (`field-mapper.css`) |
| **Icons** | SVG sprite `<use xlink:href>` | `ZfIcons` inline SVGs from the proto's design system |

## What Stayed Identical

- `DataModelMapping` class — all ~1,400 lines of business logic
- All `.zdp_dm_*` CSS class names
- All `data-*` attributes on DOM elements
- The full public API (see `API.md`)
- `utils.js`, `enums.js`, `version-history.js` — logic unchanged
- Click-to-connect, section collapse/expand, search filtering, undo/redo, new column creation, datatype mismatch prevention

## Files

```
libs/field-mapper/
├── enums.js              — Constants (node types, task types, datatype colors)
├── version-history.js    — Undo/redo state management
├── utils.js              — Pure utility functions
├── lyte-connect-helper.js — SVG connection engine (replaces Lyte Connect wrapper)
├── main.js               — DataModelMapping class (core component)
├── field-mapper.css       — Component styles (ported from SCSS)
├── API.md                — API reference (from live product)
├── README.md             — This file
└── TODO.md               — Integration checklist
```

## Load Order (in index.html)

```html
<link rel="stylesheet" href="libs/field-mapper/field-mapper.css">

<script src="libs/field-mapper/enums.js"></script>
<script src="libs/field-mapper/version-history.js"></script>
<script src="libs/field-mapper/utils.js"></script>
<script src="libs/field-mapper/lyte-connect-helper.js"></script>
<script src="libs/field-mapper/main.js"></script>
```

## Drop-in Replacement Path

When adopting the real product component later:

1. Delete `lyte-connect-helper.js` (our SVG engine)
2. Drop in the real Lyte Connect wrapper
3. Replace DOM generation with the Lyte Component template
4. Load `lyte-connect.js` + `app.js` framework
5. Everything else works unchanged
