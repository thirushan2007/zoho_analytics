# GenAI PM — Authentication Mode → Mode column

Source: [genai-settings.vercel.app](https://genai-settings.vercel.app/) (`#/org-settings` → **GenAI Configuration** → **Authentication** → **Edit Configuration**)

Captured from PM bundle `assets/org-settings-*.js` (vendor data + `gc-edit-config` pane). Use this as the reference for the Mode column and Edit Config right pane.

---

## How Mode column is driven

| Edit Config — Authentication Mode (radio) | Radio `value` | Mode column badge |
|---|---|---|
| **Zoho Key Service (ZKS)** | `zks` | **ZKS** |
| **Bring Your Own Key (BYOK)** | `byok` | **BYOK** |

PM table render rule:

```text
mode === 'byok'  →  badge "BYOK"
anything else    →  badge "ZKS"
```

So internal values like `zks` and `managed` (Zoho LLM) both display as **ZKS** in the list.

Saving a mode in Edit Config is what updates the list **Mode** column for that vendor row.

---

## Authentication tab (list)

**Tab desc**

> Authenticate and manage access to your connected AI Vendors

**Table columns**

| Column | Content |
|---|---|
| AI Vendor | Avatar initials + name |
| Total Tokens Consumed (This Month) | Formatted tokens + **View Usage Dashboard** link |
| Mode | Badge: `BYOK` or `ZKS` |
| Status | `Enabled` (static in PM) |
| (actions) | **Edit Configuration** link |

**Below table**

- Link: **GenAI Logs**
- Note:
  - The prompt and required contextual data will be shared with the selected AI Vendor.
  - Personally identifiable information (PII) is never shared with the selected AI Vendor.

**Token format** (`O()`): `≥1e6` → `x.xM`, `≥1e3` → `x.xK`, else raw number.

---

## Vendor seed data (PM)

| id | Name | Initials | Tokens | Credits used | `mode` (data) | Mode badge | Capabilities |
|---|---|---|---:|---:|---|---|---|
| `openai` | OpenAI | OA | 575.8K | 7.0K | `byok` | **BYOK** | Report Creation & Actions |
| `zoho-llm` | Zoho LLM | ZL | 87.1K | 5.0K | `managed` | **ZKS** | Data Insights, Formula Assistance |
| `anthropic` | Anthropic | AN | 106.2K | 420 | `zks` | **ZKS** | Dashboard Creation, Slideshow Actions |
| `google` | Google | GO | 6.1K | 80 | `zks` | **ZKS** | Code Suggestion, Debug Assistance |

Also on each vendor (not shown in Mode column): `creditsTotal: 10000`, `status: active`, `exposure` (`data` \| `metadata`).

---

## Edit Configuration right pane

**Chrome**

- Title: **Edit Configuration**
- Size: `m` right pane (`gc-edit-pane`)
- Footer: **Cancel** (secondary) · **Save** (primary)

### 1. Vendor header (always)

- Avatar initials + vendor name
- Enable toggle (`aria-label`: `Enable {Vendor}`) — default on

### 2. Authentication Mode (always) — drives Mode column

Heading: **Authentication Mode**

Horizontal radios (`name`: `gc-auth-mode-{vendorId}`):

1. **Zoho Key Service (ZKS)** — `value="zks"`
2. **Bring Your Own Key (BYOK)** — `value="byok"`

Initial selection: `checked` when vendor `mode === 'byok'` → BYOK; otherwise ZKS.

**On change**

- `zks` → show ZKS block, hide BYOK block
- `byok` → show BYOK block, hide ZKS block

### 3a. ZKS content (`.gc-edit-config__zks`)

Visible when mode is ZKS. Two widgets (no icons):

| Widget | Value | Description |
|---|---|---|
| Cornflower | Formatted `creditsUsed` | Total Credits Consumed |
| Teal | Formatted `tokens` | Total Tokens Consumed |

Example (OpenAI): **7.0K** Total Credits Consumed · **575.8K** Total Tokens Consumed.

### 3b. BYOK content (`.gc-edit-config__byok`)

Visible when mode is BYOK.

- Hint: `Enter your {Vendor} credentials to access the assistant.` + **Learn More**
- Action link: **Remove Credentials**
- Fields (password + eye reveal):
  - **`{Vendor} Org ID`** (e.g. OpenAI Org ID) — demo value `demoorgid123`
  - **Secret Key** — demo value `demosecretkey`

### 4. Capabilities (always, both modes)

Heading: **GenAI capabilities used by integrated AI vendors**

Tags from vendor `capabilities[]` (e.g. `Report Creation & Actions`).

---

## Interaction map (PM)

```text
Authentication list
  └─ Mode badge  ←── vendor.mode (byok → BYOK, else ZKS)
  └─ Edit Configuration
        └─ Authentication Mode radios
              ├─ ZKS  → widgets (credits + tokens); Mode stays / becomes ZKS
              └─ BYOK → Org ID + Secret Key (+ Remove / Learn More); Mode becomes BYOK
        └─ Save / Cancel
```

---

## Proto gap (this repo vs PM)

Current proto Edit pane (`createGenaiConfigPane`) has vendor header, BYOK-style credentials, Remove Credentials, capabilities, Cancel/Save — but **does not yet include the Authentication Mode (ZKS | BYOK) radio section** or the ZKS credit/token widgets. Mode column exists on the list from seed data only.

When implementing parity:

1. Add **Authentication Mode** radios to the edit pane.
2. Toggle ZKS widgets vs BYOK credential fields.
3. On **Save**, write `vendor.mode` (`zks` \| `byok`) and refresh the Mode badge (`BYOK` vs `ZKS`).
4. Keep Zoho LLM display rule: non-`byok` → **ZKS** (PM uses `managed` internally).

---

## GenAI tabs (context)

`Agents & Capabilities` · `Optimization` · `Authentication` · `Usage`
