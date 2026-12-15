# Bigcapital → Benextai Documents UI unification: agent handover

> **Audience:** a coding agent (Claude Code) continuing this work in the user's repo.
> **Owner:** Hakam (Benextai). **Written:** 2026-11-13 (Phase 0, 1a to 1e). **Status refreshed 2026-11-26** (patch 1f, Projects findings, open decisions).
> **Read this whole file before touching code.** **§0 is the live status board and decision list.** Sections 1 to 3 orient you, 4 to 6 say where we are, 7 to 9 say what to do next.

---

## 0. Status board (refreshed 2026-11-26): read this first

**One-line state:** foundation, dark theme bridge, sidebar, Preferences, customer/vendor forms and all ten transaction forms are restyled into the Documents panel pattern and delivered as patches 1a to 1f. **No patch after Phase 0 has been confirmed in the running app yet.** Lists, top bar, page panel, dialogs, auth screens, templates and light mode are not started.

| Area | Status | Notes |
|---|---|---|
| Phase 0 foundation (tokens, fonts, bridge, Blueprint skin) | Built and run by the user | Staged, not committed (git identity missing) |
| 1a colour specificity, USD shift, customer trim, Preferences | Delivered, **unverified** | |
| 1b sidebar (font, icons, org tile, flyout) | Delivered, **unverified** | |
| 1c customer form panels | Delivered, **unverified** | |
| 1d vendor form + 10 transaction forms in panels | Delivered, **unverified** | `!important` resets are the riskiest part |
| 1e panel header icons transparent/white | Delivered, **unverified** | |
| **1f "Import from quotation" picker on the invoice form** | Delivered 2026-11-26; logic covered by 13 jsdom tests, **never run in the real app** | See §6.4 |
| Top bar, rounded page panel, branding config | Not started | Layer 3 |
| Component library (Button, Field, Badge, Table, Dialog) | Only panels so far | Layer 4 |
| All list screens | Not started | Layer 5, next in the user's priority order |
| Dialogs, sign-in pages, PDF/email templates | Not started | Layer 7 |
| Light mode, visual regression tests, Phase 2 embed | Not started | Layers 8, 9, Phase 2 |

### Decisions still open (need the user)

| # | Decision | Options | Recommendation |
|---|---|---|---|
| Q1 | **Projects feature.** The invoice form has no Project field, so the server feature flag is probably off, and the sidebar entry is commented out in `constants/sidebarMenu.tsx` (route `/projects` still exists) | (a) leave off; (b) enable flag + restore sidebar entry + restyle project dialog/pages; (c) skip projects, track by customer reference | Ask what he wants projects for. For vendors there is **no project-per-vendor** in Bigcapital: bills/expenses carry a `project_id`, projects belong to a customer. Enabling needs the `dashboard/boot` response to return `Projects: true` (server side; not inspected) |
| Q2 | Home page "empty box on the right of the grid" (red box in an early screenshot) | Fresh screenshot, then decide | Ask for a new screenshot; never answered |
| Q3 | Vendor form still has Shipping, State, ZIP (customer lost them) | Trim to match, or keep | Keep unless he asks |
| Q4 | Sidebar bottom "Get set up" card and the flyout panel | Replicate Documents, or keep Bigcapital behaviour | Keep flyout; skip the card unless wanted |
| Q5 | Next layer to build | **Shell** (top bar + rounded page panel + branding config) or **Lists** | Shell first: every list screen sits inside it, so lists done before the shell get re-checked twice |
| Q6 | Where `SettingsSection` lives | Move to `components/` now | Do it as the first step of Layer 4 |
| Q7 | Should "Import from quotation" also exist for bills or receipts | Only if he asks | Not now |
| Q8 | Panel titles and picker text are hard-coded English | Add i18n keys (en + ar) | Do when the component library lands |

### Recommended path from here

1. **Verification gate (§7)**: apply 1a to 1f in order, build, check the dark pages in the demo org, plus one real save each of customer, vendor, invoice (also via the new picker) and bill. Fix anything at the lowest shared layer.
2. Commit Phase 0 + 1a to 1f as layered commits once the user sets `git config user.name/email`.
3. Resolve Q1 (Projects) and Q2 (home page screenshot) with the user.
4. Layer 3: shell (top bar, rounded page panel, branding config).
5. Layer 4: promote `SettingsSection` and `TransactionFormPanels`, add Button/Field/Badge/Table/Dialog components.
6. Layer 5: all lists. Then remaining forms/dialogs, auth + templates, light mode, tests, Phase 2.

---

## 1. Goal in one paragraph

Restyle the **Bigcapital webapp** (`packages/webapp`, React 18 + Vite + Blueprint.js v4) so it looks and behaves like **Benextai Documents** (the `erp-docs-generator` app): same colours, fields, components, buttons, shell, forms. Styling only, **no business-logic changes**. This is **Phase 1**. **Phase 2** then embeds erp-docs-generator inside Bigcapital, which is only cheap if the visual systems already match. **Dark mode first**; light mode must keep working unchanged and gets its own pass later.

```mermaid
flowchart LR
  A["erp-docs-generator<br/>(Benextai Documents)<br/>visual source of truth"] -->|tokens + patterns| B["Bigcapital webapp<br/>restyle (PHASE 1)"]
  B --> C["Embed Documents inside Bigcapital<br/>(PHASE 2)"]
  style A fill:#1b2549,stroke:#3e4f93,color:#fff
  style B fill:#2b2b2b,stroke:#818181,color:#fff
  style C fill:#1a1a1a,stroke:#484848,color:#bbb,stroke-dasharray: 4 4
```

---

## 2. Where everything lives

| Thing | Location / value |
|---|---|
| Bigcapital repo (user's machine) | `/Users/hakamaq/Developer/business/bigcapital`, webapp in `packages/webapp` |
| Documents repo (reference only) | `/Users/hakamaq/Developer/business/erp-docs-generator` (CSS source of truth: `packages/ui/src/styles.css`, scoped under `.bx`) |
| Working branch | `feat/benextai-ui-phase0` (one branch, commits **by layer**; see §8) |
| Upstream base commit | `52c97f140` (Bigcapital) |
| Sandbox baseline used to make the patches | commit `11e3c503b` = upstream `52c97f140` + Phase 0 files ("phase0 baseline"). Patches are repo-root-relative (`packages/webapp/src/...`) and apply with `git apply` to the working tree |
| Stack | docker compose: `docker-compose.prod.yml` (+ generated `docker-compose.phase0.yml` override). Services: `webapp` (nginx, `try_files $uri /index.html`), `server`, `proxy` (Envoy). Container names `bigcapital-webapp`, `bigcapital-server`. Reached at `http://localhost:80` and `http://proxy.bigcapital.orb.local` (OrbStack) |
| Build/test loop | `./phase0-test.sh up \| down \| status` at repo root (builds `bigcapital-webapp:phase0`, swaps only the webapp container, restarts proxy). `NO_CACHE=1` forces a clean build |
| Demo data | A separate Bigcapital org **"Benextai Demo"** (created by the user) holds erp-docs-style demo data. The real Benextai org must stay untouched |
| Comparison page (see §3) | Published artifact: <https://claude.ai/artifact/2r6qzqzS363j9bRktMocnV> (v6). Source: scratchpad `ui-comparison.html` (not in the repo) |
| All deliverables from the chat | `/mnt/user-data/outputs/benextai/` in the chat sandbox: `tokens.css`, `fonts.scss`, `bridge-dark.scss`, `blueprint-dark.scss`, `index.scss`, `phase0-test.sh`, `phase1a…1e-*.patch`, preview PNGs. **The user should copy these into the repo (suggest `docs/benextai-ui/`) because the sandbox is ephemeral** |

---

## 3. The comparison HTML (the "plan comparison")

`ui-comparison.html` is a long single-page report the agent built **before any code**, from real screenshots of both apps (light and dark) with the *same demo data* in each. It is the evidence behind every decision here. Section map:

| Section in the page | What it establishes |
|---|---|
| One look for Bigcapital and Benextai Documents | Side-by-side hero. Lists, customers table, form fields/dialogs, cards. Empty state and filled state (identical demo data both sides), plus Bigcapital-only extra data |
| What the two codebases are | BC: Blueprint v4 + SCSS + styled-components + emotion, **206 `--color-*` CSS variables** in `src/style/_variables.scss`. Documents: its own `.bx`-scoped CSS + `packages/ui` components. Neither has a real component system yet |
| Colors / Type and density / Buttons / Text fields, selects and groups / Tags, badges and notices / Data tables / Dialogs / App shell | Per-element diffs, with the exact Documents values (reproduced in §5) |
| Differences that need a decision | The decision list that became §4 |
| Proposed approach | (1) one token file for both apps, (2) re-point BC's 206 variables to it, (3) Blueprint overrides in one place, (4) small component library |
| Build order | **0 Foundation → 1 Tokens and shell → 2 Component library → 3 Module sweeps → 4 Hand-off to Phase 2** (mapped to our status in §6) |
| What this sets up for Phase 2 | Embed props already exist in erp-docs; React versions differ; shared tokens remove the seam; data side is ready |
| Decided so far / Full question list / What I could not check | Decisions and open items at the time of writing |
| Screens only Bigcapital has / Sign-in pages / template pages | PDF and email templates, login, register, reset password, branding page screenshots |

Screenshot set (66 images, scratchpad `img/`): `bc-*` / `bx-*` = Bigcapital / Documents main screens, `f-bc-{d,l}-*` / `f-bx-{d,l}-*` = fill-state captures (d = dark, l = light).

> If you can read artifacts, read the page. If not, everything needed to continue is repeated in this file.

---

## 4. Decisions (all made by the user; do not re-litigate without asking)

| # | Topic | Decision |
|---|---|---|
| D1 | Blueprint.js | **Wrap and skin**, do not rip out |
| D2 | Density | **Compact** for accounting screens (32px controls) |
| D3 | Theme | Follow system light/dark; **dark first, light later**; light must stay unchanged and working meanwhile |
| D4 | Languages | **Keep Arabic and RTL** (Inter + Noto Sans Arabic UI in the font stack) |
| D5 | Shell | **Full Documents shell**: grey drawer sidebar, rounded page panel, Documents-style nav |
| D6 | Branding | Benextai by default; **logo and name configurable from one config** |
| D7 | PDF and email templates | Match the Documents A4 look |
| D8 | Contrast | Lift Documents' faint grey for **WCAG AA** (`--bx-faint` light = `#6b6b6b`; dark `#818181` already passes) |
| D9 | Delivery | **One branch, commits by layer**: tokens, Blueprint overrides, shell, components, then screens |
| D10 | Order of screens | **All lists first, then all forms** |
| D11 | Fonts | **Self-host Inter** in the webapp image (`public/fonts`, absolute `/fonts/...` URLs) |
| D12 | Shared system home | Tokens/components **start inside the Bigcapital webapp**, extracted into a shared package later |
| D13 | Image | User builds a **custom webapp image** to deploy |
| D14 | Testing | Visual regression tests **later** |
| D15 | Scope | Logged-in app, sign-in/setup, PDF + email templates. **Public payment portal is out of scope** (not used) |
| D16 | Customer form | Do **not** embed the Documents form yet (Documents has Code/Short name; embedding is Phase 2). Instead trimmed Bigcapital form: **no shipping address; billing address without State and ZIP** |
| D17 | Form pattern | Forms and settings use **Documents-style centred collapsible panels** (icon, title, right-aligned subtitle, chevron), **labels above fields**, **no in-form side bar** |
| D18 | Panel header icons | **Transparent tile, white icon** (no blue tint). Applies to every panel header in every form |

---

## 5. Design tokens (source: Documents `packages/ui/src/styles.css`)

Dark set is live. The light set is recorded in `tokens.css` but **not bridged** yet.

| Token | Dark | Light (reserved) |
|---|---|---|
| `--bx-bg` | `#141414` | `#f1f1f1` |
| `--bx-surface` | `#171717` | `#ffffff` |
| `--bx-surface-2` | `#1b1b1b` | `#fcfcfc` |
| `--bx-surface-3` | `#1d1d1d` | `#f1f1f1` |
| `--bx-ink` / `--bx-muted` / `--bx-faint` | `#ebebeb` / `#b3b3b3` / `#818181` | `#333` / `#666` / `#6b6b6b` (lifted for AA) |
| `--bx-line` / `--bx-line-strong` | `#222` / `#484848` | `#ebebeb` / `#d6d6d6` |
| `--bx-accent` / `-ink` | `#ebebeb` / `#171717` | `#333` / `#fff` |
| `--bx-blue` / `-ink` / `-soft` / `-line` | `#8196ee` / `#9fb0f2` / `#1b2549` / `#3e4f93` | `#4662d5` / `#4159c0` / `#eef2fd` / `#afbdf4` |
| `--bx-hover` / `--bx-active` | `rgba(255,255,255,.06)` / `.10` | `rgba(0,0,0,.04)` / `.07` |
| radii | sm 4 (badges, menu items), md 6 (buttons), lg 8 (panels, dialogs), field 8 | same |
| font | `Inter, 'Noto Sans Arabic UI', 'Noto Sans', system…` | same |

Documents component patterns we copy: buttons 32px r6; field = 12px faint label above, `surface-2` input, 1px line border, blue-line focus + 3px blue-soft ring; table `th` 12px faint on `surface-2`; `.panel` r8 with line border; dialog r8; badges 4px soft tints.

---

## 6. Architecture of the skin and where we are

### 6.1 How the layers stack

```mermaid
flowchart TB
  T["tokens.css<br/>--bx-* (dark live, light reserved)<br/>imported in components/App.tsx BEFORE App.scss"]
  F["fonts.scss<br/>Inter variable woff2 → public/fonts, url(/fonts/...)"]
  BR["bridge-dark.scss<br/>body.bp4-dark.bp4-dark { --color-* : var(--bx-*) }<br/>re-points BC's ~206 variables"]
  BP["blueprint-dark.scss<br/>body.bp4-dark skin for bp4 buttons, inputs, tags,<br/>menus, dialogs, drawers, tabs, toasts"]
  SB["sidebar-dark.scss<br/>main sidebar + flyout"]
  CMP["Shared React pieces<br/>SettingsSection, TransactionFormPanels,<br/>SidebarIcon"]
  SCR["Screens<br/>Preferences, customer/vendor forms,<br/>10 transaction forms"]
  T --> BR
  F --> BP
  BR --> BP --> SB
  BP --> CMP --> SCR
  IDX["style/benextai/index.scss<br/>@import fonts, bridge-dark, blueprint-dark, sidebar-dark<br/>imported LAST in style/App.scss"]
  BR -.-> IDX
  BP -.-> IDX
  SB -.-> IDX
```

### 6.2 Patch stack (apply strictly in this order)

```mermaid
flowchart LR
  U["upstream<br/>52c97f140"] --> P0["Phase 0<br/>tokens, fonts, bridge,<br/>Blueprint skin, test script<br/>(staged, NOT committed)"]
  P0 --> A["1a fixes"] --> B["1b sidebar"] --> C["1c customer form"] --> D["1d vendor + 10 txn forms"] --> E["1e header icons"] --> G["1f import quotation"]
  classDef done fill:#1e3a2a,stroke:#2e7d4f,color:#fff
  classDef unver fill:#3a3320,stroke:#a85f0a,color:#fff
  class U,P0 done
  class A,B,C,D,E,G unver
```

Legend: green = built and run by the user; amber = delivered as patches, **applied/built/verified status unknown**. Every patch was verified only with `git apply --check`, a TS/TSX parse, `sass` compile of the new SCSS, and mock renders in headless Chromium. **None has been confirmed in the running app.** First job for you: apply, build, look (§7).

| Patch | File | What it does |
|---|---|---|
| Phase 0 | `tokens.css`, `fonts.scss`, `bridge-dark.scss`, `blueprint-dark.scss`, `index.scss`, `phase0-test.sh`; edits to `style/App.scss` (`@import 'benextai/index'` at end) and `components/App.tsx` (import `@/style/benextai/tokens.css`) | Foundation. Dark theme variables bridged, Blueprint skinned, Inter self-hosted. User fixed the font path himself: Inter files in `packages/webapp/public/fonts/`, urls `/fonts/...` |
| 1a | `phase1a-fixes.patch` | (1) `bridge-dark.scss` selector `body.bp4-dark` → `body.bp4-dark.bp4-dark` (specificity fix, see §6.3). (2) `DiscountTotalLine.tsx`: `.bp4-input-action { right: 10px }` shifts the USD/% selector. (3) Customer form: removed Shipping address tab + section and billing State/ZIP fields. (4) Preferences > General restructured into centred column with two panels (Organization, Regional), stacked labels; new `containers/Preferences/General/SettingsSection.tsx`; `GeneralFormProvider` card made transparent |
| 1b | `phase1b-sidebar.patch` | New `Sidebar/SidebarIcon.tsx` (inline lucide-style SVGs keyed by `overlayId`/`href`), `SidebarMenu.tsx` passes `icon`, `SidebarHead.tsx` adds org-initial tile, new `style/benextai/sidebar-dark.scss` (14px/500 items, sentence-case 12px faint group labels, rounded inset hover/active, flyout restyle, `.sidebar-menu` background transparent) |
| 1c | `phase1c-customer-form.patch` | Customer form rebuilt: no vertical tabs; 4 `SettingsSection` panels (Customer details, Financial, Billing address, Notes collapsed); 2-column grids; phone split into Work/Mobile; floating actions bar restyled. `SettingsSection` header gets `surface-2` background and faint helper text |
| 1d | `phase1d-vendor-and-transaction-forms.patch` | Vendor form same pattern (keeps Shipping, State, ZIP). New `components/PageForm/TransactionFormPanels.tsx` wraps **Invoice, Estimate, Receipt, Customer credit note, Bill, Vendor credit, Payment received, Payment made, Expense, Manual journal** into 3 panels (Details / Items-or-equivalent / Notes & totals) |
| 1e | `phase1e-header-icons.patch` | `SettingsSection` icon tile: transparent background, no border, `--bx-ink` icon |
| 1f | `phase1f-import-quotation.patch` | New `Sales/Invoices/InvoiceForm/InvoiceImportQuotation.tsx`; mounted under the customer select in `InvoiceFormHeaderFields.tsx`; `InvoiceForm.tsx` submits `from_estimate_id: estimateId or values.from_estimate_id or undefined` |

### 6.3 Gotchas you will hit (learned the hard way)

1. **Variable re-emission.** Many component SCSS files `@import '_base.scss'` → `_variables.scss`, which re-emits Bigcapital's original `body.bp4-dark { --color-* }` block inside lazily loaded CSS chunks, *after* our bridge, same specificity. That produced mixed colours. Fix in place: bridge uses `body.bp4-dark.bp4-dark`. **Any new dark override must out-rank or match this.**
2. **Blueprint generic skin leaks.** Our `body.bp4-dark .bp4-menu` background (surface) painted the sidebar menu lighter than the sidebar. Fixed with `.sidebar .sidebar-menu { background: transparent }`. Expect the same class of bug anywhere BC set `background: transparent` at low specificity.
3. **Vite does not rebase `url()` inside legacy-`@import`ed Sass.** Fonts must be in `public/` with absolute URLs.
4. **Noto Sans never loads from the Docker build** (pre-existing; Arabic fallback relies on system fonts). Out of scope unless Arabic looks wrong.
5. **`TransactionFormPanels` uses `!important` resets** on the first child of each zone (old full-width header band, nested Paper card in footers). Safe on a mock, **unverified on real forms**. If a form looks off, fix inside `TransactionFormPanels.tsx`, not in each form.
6. **`SettingsSection` still lives in `containers/Preferences/General/`** and is imported by Customers, Vendors and `components/PageForm/`. Move it to `components/` (re-export or update imports) as part of the component-library layer.
7. **Collapsed panels stay mounted** (`hidden` attribute), so Formik validation and values keep working. Do not switch to conditional rendering.
8. Customer/vendor field names, `fastField`, validation schemas and submit logic are untouched. Keep it that way.
9. Light mode: tokens/classes were added so that light is **unchanged**. Verify after every layer by toggling the system theme. The org tile is `display: none` outside dark; sidebar icons render in both themes.
10. `git commit` failed in the sandbox for lack of an author identity, leaving files staged. The user must run `git config user.name/user.email` before committing.

---

### 6.4 Import from quotation (patch 1f) and how Projects work: findings

**Existing behaviour (upstream code, unchanged):** the only way to turn a quotation into an invoice was the Estimates list row menu or the estimate drawer, **Convert to Invoice**. That navigates to `/invoices/new?from_estimate_id=ID` **with the id in router location state (`state.action`)**, not read from the URL, so a bookmarked link opens an empty form. `InvoiceFormProvider` loads the estimate with `useEstimate`, prefills `customer_id`, `currency_code`, `entries` (via `transformToEditForm`), and `handleSubmit` sends `from_estimate_id` so the server marks the quotation converted.

**New picker (`InvoiceImportQuotation`):**
- Shown only in new mode and only when the form was **not** already opened from a quotation.
- Lists quotations from `useEstimates({ page_size: 1000 })`, filtered client-side to **open** ones: `is_delivered && !is_rejected && !is_converted_to_invoice`; narrowed to `values.customer_id` when a customer is chosen.
- On pick: `useEstimate(id)` loads entries, then `setValues` merges `customer_id`, `currency_code`, `entries` and `from_estimate_id` (other fields such as invoice number are kept).
- Changing the customer afterwards clears `from_estimate_id` (so the wrong quotation cannot be marked converted).
- Same prefill parity as the route flow: it does **not** copy discount/adjustment/exchange rate/terms.
- Tests: `tests/invoice-import-quotation/` (jsdom, mocked hooks/context, 13 assertions, all passing). Run `node build.mjs && node test.mjs` after `npm i react@18 react-dom@18 formik@2 @blueprintjs/core@4 @blueprintjs/select@4 styled-components@5 jsdom lodash esbuild`. They test logic only, not appearance or the real API (the paths inside `build.mjs`/`test.jsx` point at the chat sandbox repo copy and need adjusting).
- Not verified: real `sale-estimates` list payload size, whether the server caps `page_size`, and the look of the select inside the Details panel.

**Projects (not built):**
- UI gates every project field on `featureCan(Features.Projects)` (`hooks/state/feature.tsx`), fed by `GET dashboard/boot` (`useDashboardMeta`). The user's invoice form shows no Project field, so the flag is presumably off.
- Sidebar block "Projects Management" is **commented out** in `constants/sidebarMenu.tsx`; routes `/projects` and `/projects/:id/details` exist; dialog name `project-form` (`containers/Projects/containers/ProjectFormDialog`; fields: customer, name, deadline, cost estimate).
- A project belongs to a **customer**. Invoices, estimates, receipts, payments received, expenses, bills and journals can carry a `project_id`. **There is no project-per-vendor**; vendor-side tracking = bills/expenses tagged with a project.
- Server code was not available in the chat sandbox, so how the flag is enabled server-side is **unknown**. Check `packages/server` for the `Projects` feature before promising anything.

---

## 7. First actions for the coding agent (verification gate before new work)

```bash
cd /Users/hakamaq/Developer/business/bigcapital
git status                                  # expect Phase 0 files staged on feat/benextai-ui-phase0
git config user.name >/dev/null || echo "NEEDS git identity"   # ask the user to set it
# copy patches from the chat output into docs/benextai-ui/patches/, then in order:
for p in 1a-fixes 1b-sidebar 1c-customer-form 1d-vendor-and-transaction-forms 1e-header-icons 1f-import-quotation; do
  git apply --check docs/benextai-ui/patches/phase$p.patch && git apply docs/benextai-ui/patches/phase$p.patch || break
done
./phase0-test.sh up     # then hard refresh http://localhost:80, DARK mode
```

Visual checklist (use the "Benextai Demo" org):

- [ ] Sidebar: Inter 14px, icons on 10 entries, sentence-case group labels, one flat background top to bottom, no blue-grey patch below *Preferences*, flyout links grey not blue.
- [ ] Home page cards colour (was a reported issue; patch 1a's specificity fix should cover it. **Not yet re-checked**).
- [ ] New Bill page background (reported "off"; same fix; **not re-checked**).
- [ ] Invoice/Bill: USD/% in the Discount field sits inside the right edge.
- [ ] Preferences > General: centred, two panels, labels above, Save/Close work.
- [ ] Customers > New: 4 panels, no side bar, Save and "Save and new" work, create + edit a customer end to end.
- [ ] Vendors > New: same, Shipping panel collapsed.
- [ ] Each of the 10 transaction forms opens, panels render, line-item editor usable, **save works**.
- [ ] Panel header icons: transparent, white.
- [ ] Invoice > New: *Import from quotation* appears under Customer; pick an open quotation, customer/currency/lines fill in; save; the quotation shows as converted in Estimates; changing the customer unlinks it.
- [ ] Light mode unchanged; Arabic (switch language) renders and mirrors.
- [ ] Console: no CSS/font errors.

If anything fails, fix at the layer it belongs to (§6.1), do not patch per screen.

---

## 8. Roadmap and what is left

```mermaid
flowchart TB
  P0["PHASE 0 Foundation<br/>tokens, fonts, bridge, Blueprint skin"]:::done
  L1["LAYER 1 Tokens (dark)"]:::done
  L2["LAYER 2 Blueprint overrides (dark)"]:::done
  L3["LAYER 3 Shell"]:::wip
  L4["LAYER 4 Component library"]:::wip
  L5["LAYER 5 Lists (all)"]:::todo
  L6["LAYER 6 Forms (all)"]:::wip
  L7["LAYER 7 Dialogs, auth, PDF + email templates"]:::todo
  L8["LAYER 8 Light mode pass"]:::todo
  L9["LAYER 9 Visual regression tests"]:::todo
  PH2["PHASE 2 Embed erp-docs in Bigcapital"]:::todo
  P0 --> L1 --> L2 --> L3 --> L4 --> L5 --> L6 --> L7 --> L8 --> L9 --> PH2
  classDef done fill:#1e3a2a,stroke:#2e7d4f,color:#fff
  classDef wip fill:#3a3320,stroke:#a85f0a,color:#fff
  classDef todo fill:#222,stroke:#555,color:#ccc
```

Green = done (pending the §7 verification gate), amber = partly done, grey = not started. (L5 is listed before L6 by decision D10, but L6 forms were started early at the user's request; keep the user's priority order for the rest.)

### Layer 3: Shell, partly done (amber)

Target shell is the full Documents shell (wireframe):

```text
┌──────────────┬──────────────────────────────────────────────────────┐
│ [B] Benextai │  top bar: title · back link · Quick find · Quick new │ ← bar on --bx-bg
│   Demo   ▾   ├──────────────────────────────────────────────────────┤
│              │ ╭──────────────────────────────────────────────────╮ │
│ ▢ Homepage   │ │  ROUNDED PAGE PANEL (r8, surface, 1px line)      │ │
│ Sales & inv. │ │                                                  │ │
│ ▢ Items      │ │   page content (lists / forms / reports)         │ │
│ ▢ Sales      │ │                                                  │ │
│ …            │ │                                                  │ │
│ ▢ Preferences│ ╰──────────────────────────────────────────────────╯ │
│  [Get set up]│                                                      │
└──────────────┴──────────────────────────────────────────────────────┘
 grey drawer = --bx-bg           page panel = --bx-surface, rounded
```

- [x] Sidebar typography, icons, group labels, hover/active, org tile (1b)
- [ ] **Rounded page panel** around the routed content (`containers/Dashboard/*`, `style/pages/Dashboard/Dashboard.scss`)
- [ ] **Top bar** (`DashboardTopbar` and friends): Documents-style bar, Quick find / Quick new / bell / help restyle
- [ ] **Branding config**: one config file (name, logo, initial) feeding the sidebar head, login, document headers; default Benextai
- [ ] **Mini-sidebar / hover-expand mode** (icons now exist; `.sidebar--mini-sidebar` rules still opacity-hide the menu)
- [ ] Sidebar bottom: Documents has a "Get set up" checklist card and "Need help?"; decide whether to replicate (ask)
- [ ] Flyout (`SidebarOverlay`) is restyled but still a Bigcapital flyout, not a Documents pattern; confirm with user whether to keep it
- [ ] Sidebar width and the `$sidebar-width` handling; RTL mirroring check

### Layer 4: Component library, partly done (amber)

Plan: small set of shared React components wrapping Blueprint, living in `packages/webapp/src/components/` (later extractable). Done: `SettingsSection` (+`SettingsGrid`, `SettingsFull`), `TransactionFormPanels`, `SidebarIcon`.

- [ ] Move `SettingsSection` out of `containers/Preferences/General/` into `components/` (keep a re-export or fix imports in Customers, Vendors, `PageForm/`)
- [ ] `Button` variants matching Documents (primary = inverted neutral, default, danger/success/warning solid, minimal), 32px r6
- [ ] `Field` (label above, input, helper, error) so forms stop hand-rolling `FFormGroup` + `inline`
- [ ] `Badge/Tag`, `Panel/Card`, `Dialog` frame, `Table` header/row styles, `EmptyState`
- [ ] Keep Blueprint underneath; skin lives in `blueprint-dark.scss` until each component owns its styling

### Layer 5: Lists, not started (next priority per D10)

Restyle **all list screens** first: Invoices, Estimates, Receipts, Credit notes, Payments received, Bills, Vendor credits, Payments made, Expenses, Items, Item categories, Inventory adjustments, Customers, Vendors, Accounts, Manual journals, Cash/bank accounts, Banking rules, Tax rates. Target: Documents table (12px faint `th` on `surface-2`, row hover `--bx-hover`, r8 panel, badges for status). Datatable colours are already bridged; the remaining work is density, header bar (search/filter/Actions), status tags, empty states, pagination.

### Layer 6: Forms, partly done (amber)

- [x] Preferences > General (panels)
- [x] Customer form, Vendor form (panels)
- [x] 10 transaction forms wrapped in `TransactionFormPanels` (3 panels)
- [x] Invoice: Import from quotation picker (1f)
- [ ] **Transaction header fields still use inline (left) labels** (`getInvoiceFieldsStyle` etc.: `.bp4-inline`, 150px label). Convert to stacked labels + grid inside the Details panel, per form
- [ ] Items table editor restyle (entries editors) and totals block
- [ ] Remaining Preferences pages (Users, Roles, Currencies, Accounts, Items, Sales/Purchase settings, Branches, Warehouses, Branding templates)
- [ ] Item form, Account dialog/form, Cash account, Warehouse/Branch, Tax rate, Project forms
- [ ] Dialogs (Quick new, confirmations), selects/popovers, date picker
- [ ] Decision pending: vendor form still has Shipping, State, ZIP (user only trimmed Customers). Ask whether to trim
- [ ] Projects (Q1): enable flag, restore sidebar entry, restyle project dialog and pages; decide with the user first

### Layer 7: Dialogs, auth, templates, not started

- [ ] Sign-in, register, reset password, setup wizard (screens captured: `f-bc-*-login/register/reset`)
- [ ] Branding/templates page and **PDF + email templates to match Documents A4** (D7; screens `f-bc-*-tpl*`, `f-bc-*-branding`). Server-side templates may be in `packages/server`; check
- [ ] Public payment portal: **skip** (D15)

### Layer 8: Light mode, not started

Wire the reserved light set (`:root` in `tokens.css`) through a `bridge-light.scss` and a light Blueprint skin, same specificity rules as §6.3.1. Light `--bx-faint` is already AA-lifted.

### Layer 9: Visual regression, not started (D14)

Playwright screenshots per screen per theme, run against the demo org. Chromium + Playwright are available in the chat sandbox; in the repo use whatever the monorepo already has (check `packages/webapp/package.json`, e2e workflow in `.github/workflows/e2e.yml`).

### Phase 2: Embed Documents in Bigcapital, not started

Per the comparison page: embed props already exist in erp-docs; **React versions differ** (check before mounting in-process vs iframe/module federation); shared tokens remove the visual seam; data side is ready. First step: extract tokens + the component library into a shared package, then mount Documents routes inside the new shell. Replacing the trimmed customer form with the Documents form belongs here (D16).

---

## 9. Open questions and loose ends

The prioritised list lives in **§0 (Decisions still open)**. Older items kept here for context:

1. **Home page, "empty box on the right of the grid"**: the user drew a red box in a screenshot; my guess is unused grid space. **Never answered.** Ask for a fresh screenshot of the home page before touching it.
2. Vendor form: trim Shipping/State/ZIP like Customers? (see Layer 6)
3. Sidebar bottom "Get set up" card and the flyout: replicate Documents or keep Bigcapital behaviour?
4. `phase0-test.sh` `wait_for_app` polls `/`; it can report "Up" while `/api` still returns 503 for a few seconds (startup race). Optional: poll `/api/auth/meta` instead.
5. Phase 0 files are **staged, not committed**. Needs the git identity, then commit layer by layer (suggested messages: `feat(webapp): benextai tokens and dark bridge`, `feat(webapp): blueprint dark skin`, `feat(webapp): sidebar shell`, `feat(webapp): panel components and forms`).
6. Chat tooling limits (for context): the sandbox could not reach the user's computer toward the end of the session (device bridge down), which is why work was delivered as patches. In Claude Code you can edit the repo directly; **prefer editing in place over generating patches**.

---

## 10. Working rules for the agent

- **Styling only.** No change to Formik field names, schemas, API calls, permissions, routing or i18n keys. New visible strings (panel titles/subtitles) are currently hard-coded English; add i18n keys when the component library lands (en + ar).
- Prefer tokens (`var(--bx-*)`) over hex. Never edit `_variables.scss` colour values; re-point through the bridge.
- Fix at the lowest shared layer (token → bridge → Blueprint skin → shared component → screen).
- Keep light mode visually identical until Layer 8; test both themes after each change.
- Compact density stays (32px controls, 14px body).
- After each layer: build with `./phase0-test.sh up`, screenshot against the "Benextai Demo" org, compare with the Documents screenshots (comparison page), then commit.
- Do not touch the real Benextai org's data.
- Ask before: deleting Bigcapital features/screens, adding npm dependencies (the image builds from the lockfile), changing server code.
