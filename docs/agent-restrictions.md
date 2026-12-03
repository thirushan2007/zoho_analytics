# Agent read / write restrictions

Hard policy for agents working in Analytics-proto.

- Cursor: `.cursor/rules/agent-restrictions.mdc`
- Claude: `.claude/rules/agent-restrictions.md` · entrypoint [CLAUDE.md](../CLAUDE.md)

## Read (allowed anytime)

Agents **may read** any project file needed to do the job, including:

- Design system: `css/za-design-system/**`, `js/components/**`, `docs/design-system.md`, `#/components`
- Pages, shell, docs, registries, skills, rules
- Icons, themes, router, `index.html`

Prefer reading DS + [component-registry.md](component-registry.md) / [module-registry.md](module-registry.md) before inventing markup.

## Design system — read yes, write no

Official design-system paths are **read-only for agents by default**. See `.cursor/rules/design-system-restrictions.mdc`.

| Path | Read | Write |
|------|:----:|:-----:|
| `css/za-design-system/**` | Yes | **No** |
| `js/components/**` | Yes | **No** |
| `pages/components.js` (`#/components` showcase) | Yes | **No** |
| DS stylesheet links in `index.html` | Yes | **No** |
| `ai-design-components/js/**`, `ai-design-components/css/**` | Yes | Yes — after approval (staging) |
| `pages/ai-design-components.js` | Yes | Yes — staged registry only |

- **Read anytime** — use helpers, tokens, and showcase samples before inventing markup.
- **Write official DS — no** unless the user **explicitly** approves DS file changes (e.g. “add to design system”, “update `popup-menu.css`”, “promote staging”). General page approval (“implement”, “go ahead”) does **not** authorize edits under `css/za-design-system/` or `js/components/`.
- **New missing controls** → propose **`ai-design-components/`** staging first; promote to official DS only with explicit approval (`add-ds-component` / `style-za-component`).
- **Never** patch DS from page CSS or feature-page tasks to fix look-and-feel.

## Write (only after user approval)

**Do not create, edit, or overwrite files until the user has approved the plan or explicitly asked you to implement / apply changes.**

Typical flow:

1. **Read** and investigate.
2. **Propose** what will change (paths + brief intent) — plan mode, short summary, or ask.
3. **Wait** for approval (“yes”, “implement”, “go ahead”, “apply”, etc.).
4. **Then write** — only the approved scope.

| Area | After approval | Notes |
|------|----------------|--------|
| `pages/**`, `js/pages/**`, `css/<feature>/**`, `css/pages/**` (legacy) | Yes | Layout-only feature CSS; DS helpers for controls |
| `js/main.js`, `js/router.js`, shell | Yes | Keep patterns; update registries/routes |
| `docs/**`, `AGENTS.md`, `README.md` | Yes | Keep registries in sync |
| `.cursor/skills/**`, `.cursor/rules/**` | Yes | When improving agent guidance |
| **Design system** (`css/za-design-system/`, `js/components/`, `pages/components.js`) | **No by default** | Explicit DS approval only — see [design-system-restrictions](../.cursor/rules/design-system-restrictions.mdc). Staging: `ai-design-components/` |
| Tokens | Yes — additive | Prefer new semantic tokens over breaking renames |

Still never: rewrite DS look from page CSS; commit/push unless the user asks.

If the user says “implement the plan” / “do it” / “apply”, that **is** approval for the stated scope.

## Delete (ask the user first)

**Never delete** files or large chunks of DS/shell without explicit user confirmation.

Before deleting, **stop and ask** (list paths + why):

- `css/za-design-system/`
- Shared helpers in `js/components/`
- `images/icons/`
- Shell chrome (topbar, sidebar, panels, profile-menu, layout CSS)
- Shared routes / pages / registry docs wholesale

Exception: remove clear mistakes **you just created in the same approved write turn**. If unsure — **ask**.

## Quick checklist

1. Understand? → **Read** (no approval needed).
2. Change code/docs? → **Propose → get approval → then write**.
3. Remove DS / shell / shared assets? → **Ask** and wait for confirmation.
