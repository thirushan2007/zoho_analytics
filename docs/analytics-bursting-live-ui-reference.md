# Analytics Bursting — Live UI Inspection & Design System Reference

**Status:** Inspection only. No product UI was changed for this note. Wait for confirmation before implementing.

**Inspected:** 16 Oct 2026  
**Tool:** Chrome DevTools MCP (`evaluate_script` on computed CSS and bounding boxes)  
**Live page:** [Chat Overview Dashboard](https://analytics.zoho.in/workspace/466053000000036006/view/466053000000036178)  
**Live pane:** Share → Email → **Email as HTML** (IDC)  
**Visual reference:** user screenshot of the same live pane  
**Theme:** light (`theme_4`). Body background `rgb(255, 255, 255)`. Dark mode was not open, so those values were not measured.

This file records the request, the live measurements, and the proto design-system counterparts. Do not treat screenshot pixels as source of truth. The numbers below come from the live DOM.

---

## Request (do not implement until confirmed)

1. Inspect the live side pane with Chrome Browser MCP before any UI change.
2. Use the live Email as HTML screenshot as a visual check, and verify every style in the live DOM.
3. Do not estimate from screenshots.
4. Reuse existing live / proto design-system components. Do not invent new colours, type, spacing, or controls when a counterpart exists.
5. Analytics Bursting should look and behave like a native Zoho Analytics side pane.
6. Keep light and dark modes consistent (tokens, not hardcoded light-only values).

---

## 1. Side pane shell

Measured viewport: **1728 × 996**, device pixel ratio **2**.

| Property | Live computed value | Notes |
|---|---|---|
| Host | `.newUiDialog.sidepane.za-sidepanel-dialog.is-active` | Full-viewport layer, `z-index: 2010` |
| Overlay / dim | Host background `rgba(255, 255, 255, 0.5)`, opacity `1` | No separate `.ui-widget-overlay`. The dialog itself is the wash over the dashboard. |
| Drawer | `.sidepane-container.ZRSUnselectable.sec5.enable-transition` | Right-docked child of the dialog |
| Drawer size | **846 × 904** | `left: 874`, `top: 56` |
| Drawer position | `position: absolute` | Top edge sits under the 56px product topbar |
| Drawer background | `rgba(255, 255, 255, 0.9)` | |
| Backdrop filter | `blur(35px)` | Frosted drawer |
| Drawer border | none (`0px`) | |
| Drawer radius | **8px** | |
| Drawer margin | `0 8px 0 0` | 8px gap from the right edge of the viewport |
| Drawer shadow | `rgba(0, 0, 0, 0.2) 0 0 25px 0` | |
| Drawer overflow | `hidden` | |
| Font on drawer | `Lato`, 16px, weight 400 | |

Geometry check: `56 (top) + 904 (height) + 8 (bottom gap) = 968`, which matches the dialog height. Right gap is 8px (`1728 − 874 − 846 = 8`).

### Header

| Property | Live computed value |
|---|---|
| Element | `header` inside `.sidepane-container` |
| Size | **846 × 56** |
| Display | `flex`, `justify-content: space-between` |
| Padding | **17px 15px** |
| Border bottom | **2px solid #E8E8E8** (`rgb(232, 232, 232)`) |
| Background | transparent |
| Radius | 0 |

### Title

| Property | Live computed value |
|---|---|
| Element | `span[data-header-1]` |
| Text | `Email as HTML` |
| Font | **LatoBold**, **16px**, weight reported as 400 (bold comes from the LatoBold face) |
| Colour | `#000` / `rgb(0, 0, 0)` |
| Line height | `normal` (box height 20px) |
| Size | 612 × 20 |

The live pane can also host a title + description (`[data-title-1]`, `[data-desc-1]`). Both were `display: none` on Email as HTML.

### Header icons

| Control | Class / sprite | Box | Glyph | Colour | Gap |
|---|---|---|---|---|---|
| Help | `button.sidepane-helpicon.za-icon-button` · `#ZR-help` | 18 × 19 | SVG **18 × 18** | `#666` / `rgb(102, 102, 102)` | `margin-inline-end: 15px` |
| Close | `button.sidepane-closeicon.za-icon-button` | 16 × 19 | SVG **16 × 16** · `#ZR-close` | `#666` | no extra margin |

Help left edge 1656, close left edge 1689 → **15px** between the two icon boxes. Both are `za-icon-button`, no border, background transparent, radius 3px.

### Scroll body

| Property | Live computed value |
|---|---|
| Element | `section.font12` |
| Size | **846 × 785** |
| Overflow | `overflow-y: auto`, `overflow-x: hidden` |
| Padding | 0 |
| Font | Lato 14px / 400 / `#000` |

Form content sits inset from the drawer: first field left is **894**, drawer left is **874** → **20px** content inset. Field width ~806–818px inside the 846px drawer.

### Footer

| Property | Live computed value |
|---|---|
| Element | `footer` |
| Size | **846 × 64** |
| Position | `absolute` at `top: 896` |
| Display | `flex`, **`justify-content: center`**, `align-items: center` |
| Padding | **17px** |
| Border | none |
| Background | transparent |

Button order on screen: **Cancel** (left 1217) then **Send** (left 1297). DOM order is Send then Cancel; CSS places Cancel first.

| Button | Class | Size | Background | Text | Border | Radius | Font | Padding | Margin |
|---|---|---|---|---|---|---|---|---|---|
| Cancel | `za-secondary-dlg-btn` | 75 × 30 | transparent | `#000` | `1px solid #D8D8D7` | **3px** | Lato **13px** / 400 | `0 6px` | `0 5px 0 0` |
| Send | `za-primary-dlg-btn` | 75 × 30 | **`#2C66DD`** | `#FFF` | `1px solid #2C66DD` | **3px** | Lato **13px** / 400 | `0 6px` | `0 5px 0 0` |

---

## 2. Typography (live)

Live product chrome on this pane uses **Lato**, not Zoho Puvi.

| Role | Family | Size | Weight / face | Colour | Line height / box |
|---|---|---|---|---|---|
| Pane title | LatoBold | 16px | face-bold (computed 400) | `#000` | normal / 20px box |
| Body / labels | Lato | 14px | 400 | `#000` | normal / label box 17px |
| Tabs | LatoBold (active), Lato (idle) | 15px | 400 | active `#000`, idle `#666` | 20px box |
| Helper / link | Lato | 14px | 400 | `#006AFF` | normal |
| Radio label | Lato | 14px | 400 | `#404040` | — |
| Footer button | Lato | 13px | 400 | primary `#FFF`, secondary `#000` | — |
| Note | Lato | 14px | 400 | `#000` | — |

Label-to-field gap: **5px** (`margin-bottom: 5px` on `.explefttxt`).

---

## 3. Form controls (live)

### Text input (Subject)

| Property | Value |
|---|---|
| Class | `input.expinputel` |
| Height | **32px** |
| Width | 815px |
| Background | `#FFF` |
| Text | Lato 14px / 400 / `#000` |
| Border | **1px solid `#D1D1D1`** (`rgb(209, 209, 209)`) |
| Radius | **3px** |
| Padding | `1px 2px 1px 5px` |
| Rest / hover border | `#D1D1D1`, no shadow |
| Focus border | **`#2C66DD`**, no box-shadow |
| Focus outline | `rgb(0, 0, 0) none 3px` (browser default outline width; colour not painted as a ring) |

### Textarea (Message)

| Property | Value |
|---|---|
| Class | `textarea.exptxtarea` |
| Height | **114px** |
| Width | 818px |
| Border / radius / font | same as text input |
| Padding | **5px** |
| Background | `#FFF` |

### Select / dropdown (From)

| Property | Value |
|---|---|
| Class | `div.zselectbox.expselect` |
| Role | `combobox` |
| Height | **32px** |
| Width | 806px |
| Border | `1px solid #D1D1D1` |
| Radius | 3px |
| Padding | `7px 10px` |
| Font | Lato 14px / 400 / `#000` |
| Arrow | `i.zselectbox__icon.zselectbox__arrowicon` · SVG `#zc__svg--downarrow` |
| Arrow box | **16 × 30** |
| Arrow colour | `#000` |

### Checkbox

| Property | Value |
|---|---|
| Class | `span.ZACheckbox` / `.checkbox-bg` |
| Size | **15 × 15** |
| Unchecked border | `1px solid #666` (`rgb(102, 102, 102)`), transparent fill |
| Checked fill / border | **`#2C66DD`** |
| Label | Lato 14px / 400 / `#000` |

### Radio

| Property | Value |
|---|---|
| Input size | **15 × 15** |
| Label | Lato 14px / `#404040` |
| Sample | Mode: **As Attachment** (checked), **As Inline Message** |

### Tabs (Email / Report Options)

| Property | Value |
|---|---|
| Bar | `.za-tab-bar.font14` · 806 × 43 |
| Bar border | `1px solid #DDD` |
| Tab | `.za-tab.bold` · height 20 |
| Active | `.za-tab--active` · LatoBold 15px / `#000` |
| Idle | Lato 15px / `#666` |
| Underline | `.za-tab-underline` · **3px solid `#2C66DD`** |

### Link

| Property | Value |
|---|---|
| Sample | `Pick Users / Groups` · `.exprighttxt.inlineLinkStyle` |
| Colour | **`#006AFF`** |
| Font | Lato 14px / 400 |

### Helper / warning text

| Sample | Colour | Size |
|---|---|---|
| `Domain not validated` | `#006AFF` | 14px Lato |

### Note (footer of the form)

| Property | Value |
|---|---|
| Class | `.expfooternote.za-default-notes` |
| Size | 806 × 49 |
| Background | **`#F2F2F2`** |
| Padding | **16px** |
| Radius | **8px** |
| Font | Lato 14px / `#000` |
| Copy | `Emails cannot be sent if the report exceeds 15MB.` |

---

## 4. Proto design-system counterparts

Use these proto helpers. Do not invent page-local lookalikes.

| Live control | Proto helper / class | Token / file |
|---|---|---|
| Side pane drawer | `createRightPane()` · `.za-right-pane` | `js/components/right-pane.js`, `css/za-design-system/right-pane.css` |
| Title | `.za-right-pane__title` | `--za-text-lg` (16px), `--za-weight-bold` |
| Description | `.za-right-pane__desc` | `--za-text-md` (14px), `--za-text-secondary` |
| Help / close icons | `icon('ZR-help')`, `icon('ZR-close')` | `js/icons.js` · `images/icons/baseIcons.svg` |
| Text / select | `textField()`, `selectField()` | `js/components/input.js`, `css/za-design-system/input.css` |
| Textarea | `.za-input-field--large` | same input files |
| Checkbox | `checkbox()` | `js/components/checkbox.js` |
| Radio | `radio()` | `js/components/radio.js` |
| Primary / secondary button | `button({ primary })` · `.za-btn--primary` / `--secondary` | `js/components/button.js` |
| Link | `link()` · `.za-link` | `--za-link` (`#006AFF`) |
| Note | `note()` · `.za-note` | `js/components/note.js` |
| Tabs | `tabs()` + `initTabs()` | `js/components/tabs.js` |
| Stepper | `wizard()` · `.za-wizard` | `js/components/wizard.js` (already used in bursting) |
| Menu / dropdown list | `createDropdownMenu()` | `js/components/popup-menu.js` |

### Token map (live → proto)

| Live value | Closest proto token | Match? |
|---|---|---|
| `#2C66DD` primary | `--za-brand-primary` / `--za-color-blue` | Exact |
| `#006AFF` link | `--za-link` | Exact |
| 32px field height | `--za-control-h-md` | Exact |
| 16px title | `--za-text-lg` | Exact |
| 14px body | `--za-text-md` | Exact |
| 8px drawer radius | `--za-radius-m` | Exact |
| Lato | `--za-font-sans` is **Zoho Puvi** | Face differs. Proto shell uses Puvi by design. |
| `#000` text | `--za-text-primary` is `#0C0E11` | Near-black, not identical |
| `#666` icon / idle tab | `--za-text-secondary` is `#3D4653` | Different grey |
| `#D1D1D1` field border | `--za-border-3` is `#C6CED9` | Different grey |
| `#E8E8E8` header rule | `--za-border` (Stroke 1) | Different grey |
| 3px field / button radius | `--za-radius-xs` is 2px | Off by 1px |
| 17px 15px header pad | `--za-pad-m` 16px / `--za-gap-l` 12px | Live is 17 / 15 |
| 56px top offset | Live topbar 56px; proto `--za-topbar-h` is **48px** | Shell height differs |
| 846px drawer | proto L pane is **1000px** (`za-right-pane--l`) | Size variant differs |
| Footer buttons 30 × 13px | proto `.za-btn` is **32px** / `--za-text-md` | Size differs |
| Footer centered | proto bursting footer is currently `flex-end` | Alignment differs |

---

## 5. Light / dark

Only light was inspected. For dark, do not copy the light hex values above.

Use theme tokens from `css/za-design-system/themes.css` and `colors.css`:

- Surface: `--za-bg-surface` / `--za-right-pane-bg`
- Text: `--za-text-primary`, `--za-text-secondary`
- Border: `--za-border`, `--za-border-3`
- Brand: `--za-brand-primary`
- Link: `--za-link`
- Focus: `--za-focus-ring`

If a live hex has no token, prefer the nearest `--za-*` token over a hardcoded light colour so dark mode still works.

---

## 6. Current bursting pane vs this reference

Already aligned (from earlier work, not changed in this pass):

- Opens the **Create / Edit bursting schedule** wizard with the **stepper on the header divider**
- Heading + description copy
- Step 1 section titles (Bursting schedule details, Recipients)
- Field chrome approximated to live Email inputs (32px, `#D1D1D1`, 3px, 5px label gap)

Still different from live Email as HTML (do not change until confirmed):

| Area | Live Email pane | Current bursting pane |
|---|---|---|
| Drawer width | 846px | 1000px L pane |
| Drawer bg | `rgba(255,255,255,0.9)` + blur 35px | solid proto pane token |
| Overlay | `rgba(255,255,255,0.5)` | proto backdrop |
| Radius | 8px | proto override currently 0 on `.ab-pane` |
| Title face | LatoBold 16 / `#000` | Zoho Puvi / `--za-text-primary` |
| Footer | 64px, centered, 30px dlg buttons | proto footer, 32px `za-btn`, end-aligned |
| Field hover | border stays `#D1D1D1` | proto hover uses brand |
| Field focus | border `#2C66DD` | currently `#4190F2` in bursting CSS |
| Missing-email note | live uses `.za-default-notes` grey box | proto `za-note--error` |

---

## 7. Implementation gate

No Analytics Bursting files were edited for this inspection.

Next step after confirmation: apply only the approved subset of the live measurements, through existing `za-*` helpers and `--za-*` tokens. Do not restyle official DS files unless that is explicitly approved.
