---
description: Agent read/write/delete restrictions — DS readable; write only after approval; delete with confirmation
alwaysApply: true
---

# Agent restrictions (read / write / delete)

Full policy: [docs/agent-restrictions.md](../../docs/agent-restrictions.md)

## Read

Allowed anytime, including the **design system** (`css/za-design-system/`, `js/components/`, docs, registries). Read before inventing UI.

## Write — only after user approval

**Do not write, create, or edit files until the user approves** (e.g. “implement”, “yes”, “go ahead”, “apply”) or explicitly requests the change.

1. Read / investigate
2. Propose paths + intent
3. Wait for approval
4. Then write (approved scope only)

Design system: **read yes, write no** on official paths — see `.claude/rules/design-system-restrictions.md`. Staging (`ai-design-components/`) only after approval. Never restyle DS from `css/pages/`. No commit/push unless asked.

## Delete — ask the user

**Do not delete** DS files, shared helpers, icons/sprites, shell chrome, or shared pages/docs without asking first and waiting for confirmation.

Only remove without a new ask: clear mistakes from the same approved write turn. If unsure, ask.
