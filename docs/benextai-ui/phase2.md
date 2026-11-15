# Phase 2: Benextai Documents inside Bigcapital

Quotations, purchase orders, invoice documents, templates, import from file and the project **Board** now run inside Bigcapital,
on Bigcapital's database. Written 2026-11-15.

## Shape

```
browser ── /documents (webapp page) ── loads /docs/bx-docs.js ── <bx-docs> (erp-docs UI, own React 19)
                                                   │ Bearer <session> + organization-id
envoy  /docs/* ─────────────────────────────────► docs (erp-docs-generator, host mode, :8787)
                                                   ├─ MySQL: bigcapital_system (who is signed in)
                                                   ├─ MySQL: bigcapital_tenant_<org>: BX_* tables, BX_ACCOUNTS view over CONTACTS
                                                   ├─ Bigcapital API as the user: contacts, estimates, invoices, bills
                                                   └─ MinIO bucket bx-docs, orgs/<org>/…
```

| Concern | Where it lives |
|---|---|
| Customers / vendors | Bigcapital `CONTACTS` (+ `short_name`, `signatory`, `signatory_title`) |
| Quotation / invoice / vendor bill (money) | Bigcapital estimates, invoices, bills, pushed on Issue / Approve under the same number |
| Layout, terms, versions, client POs, our POs, board, emails | `BX_*` tables in the tenant DB |
| Files | MinIO `bx-docs/orgs/<org>/` |

## Files

- `packages/server/src/database/tenant/migrations/20261115100000_create_benextai_documents_tables.ts`: the schema.
- `packages/webapp/src/containers/Documents/DocumentsPage.tsx`, route `/documents`, sidebar group "Projects & documents" (`constants/sidebarMenu.tsx`), icons in `SidebarIcon.tsx`, `style/benextai/documents.scss`.
- `docker-compose.prod.yml`: `docs` service (image `benextai/docs`, built from `../erp-docs-generator`), server now gets `APP_JWT_SECRET`.
- `docker/envoy/envoy.yaml`: `/docs/` → `docs:8787` (prefix rewritten to `/`).
- erp-docs-generator: `src/host.ts`, MySQL driver in `src/db.ts`, `src/to-bigcapital.ts`, `docs/bigcapital.md` (host mode section).

## Run locally

```bash
(cd ../erp-docs-generator && docker build -t benextai/docs:latest .)
./phase0-test.sh up        # webapp image with the Documents page
docker compose -f docker-compose.prod.yml -f docker-compose.phase0.yml up -d --no-deps minio docs
docker compose -f docker-compose.prod.yml -f docker-compose.phase0.yml restart proxy
```

The tenant migration ships with the server source; the stock `bigcapitalhq/server` image does not have it. Until a custom server
image runs `tenants:migrate:latest`, it was applied by hand to the **Benextai Demo** org only.

## Verified on Benextai Demo (2026-11-15)

Board, card creation for a Bigcapital customer, quotation issued → Bigcapital estimate `BXDEMO-ACME-901` (approved when the client PO
arrived), invoice issued → Bigcapital invoice `INV-BXDEMO-ACME-901-ACME-PO-7781` with the client PO as reference, Quotations list,
Import dialog. `to-bigcapital --dry-run` against the real erp-docs data.

## Open

1. **Invoice / bill tax (fixed).** Upstream Bigcapital commit `176e461b5` ("correct sale/purchase GL entries for tax, adjustment and
   exchange rate") is applied: exclusive VAT is now in invoice and bill totals, and tax journal lines use the exchange rate. Runs in the
   local image `bigcapital-server:phase2` (`docker-compose.docs-local.yml`). Verified: invoice `INV-BXDEMO-VAT-6304-ACME-PO-6304` =
   3000 + 150 VAT, journal A/R 3150 = income 3000 + tax payable 150. Documents posted with VAT before the fix keep their old totals
   until edited and saved.
2. **JWT secret**: `.env` sets `APP_JWT_SECRET=123123`, Bigcapital's public default, so anyone can forge a session. Set a long random
   value in `.env` (e.g. `openssl rand -hex 48`) and recreate `server` and `docs`; everyone signs in again once.
3. Real data: the migration is applied to the Benextai org too (2026-11-15); run `bx-docs to-bigcapital als47h1mp670j8b` (vendor "Tria Tech Network"
   is created, needs `BX_BIGCAPITAL_API_KEY` of that org or create it in Bigcapital first).
4. Payments flow back on **Document settings → Sync with Bigcapital** (pull); reading them live from the tenant DB is the next step.
5. `bx-docs.js` is 7 MB (2.8 MB gzip), loaded only on `/documents`. Split if it matters.
6. Sidebar links share one route, so all five highlight together.
