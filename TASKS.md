# TASKS

Living checklist. Update the status when a task is actually completed and
verified — never mark a task done without running its validation.

> **Payments Module naming:** migration `006_payments_and_verification.sql` is
> the Payments Module backend. Some historical task sections call it
> **Phase 4**; the roadmap/tasking label for the same scope is **Phase 5**.
> Both labels refer to the same work; historical headings are kept as written.

> **Current migration status:** all repository migrations **except migrations
> 016, 017 and 018** are applied in both Supabase Staging and Supabase
> Production, including migration 005 and migration 015. You reported that a
> human applied `016_general_admin_notifications.sql`,
> `017_unified_notifications_realtime.sql` and
> `018_formalized_order_notifications.sql` in Staging only. Production
> application and runtime Realtime verification remain pending human gates; no
> agent verified Staging or runtime delivery here. Historical branch notes that
> say a branch did not apply migrations describe that branch only.

---

## Phase 0 — Project initialization ✅ (complete)

Setup:

- [x] Initialize the Next.js application in the current directory (Next.js
      16.4.6, App Router, `src/` directory) — `create-next-app` with TypeScript,
      Tailwind CSS, ESLint.
- [x] Configure TypeScript strict mode (`tsconfig.json` → `"strict": true`).
- [x] Configure Tailwind CSS (v4, Turbopack loader in `next.config.ts`).
- [x] Configure ESLint (flat config, `eslint-config-next` core-web-vitals +
      TypeScript).
- [x] Install Supabase packages: `@supabase/supabase-js`, `@supabase/ssr` —
      client modules prepared, **no remote project connected**.
- [x] Install `zod` (validation) and `server-only` (service-role guard).

Structure:

- [x] Application routes: `src/app` with `(storefront)` and `(admin)/admin`
      route groups (placeholder pages only, no business features).
- [x] Shared components: `src/components` (+ README).
- [x] Features/modules: `src/features` (+ README listing planned modules).
- [x] Domain types and business rules: `src/domain` (+ README; no rules
      invented yet).
- [x] Infrastructure and external services: `src/infrastructure` (Supabase
      browser/server/service-role clients, Zod-validated environment).
- [x] Validation schemas: `src/validation` (+ README).
- [x] Testing utilities: `src/test` (+ README).

Testing and tooling:

- [x] Configure Vitest (`vitest.config.mts`, `@` alias, node environment,
      `npm test` / `npm run test:watch`, `npm run typecheck` script).
- [x] Create a basic working test: `src/infrastructure/env.test.ts`
      (6 assertions: valid input, missing variable, invalid URL, empty key,
      fail-fast in `process.env`, read-back).

Documentation and configuration:

- [x] Add `.env.example` with documented variable names (placeholders only, no
      credentials) and un-ignore it in `.gitignore`.
- [x] Add `README.md` (installation, development, testing, deployment).
- [x] Add `docs/ROADMAP.md`.
- [x] Add `docs/ARCHITECTURE.md`.
- [x] Add `docs/DECISIONS.md`.
- [x] Add this `TASKS.md`.

Validation (Phase 0):

- [x] `npm test` — **1 test file, 6 tests passed**.
- [x] `npm run lint` — **clean (exit 0)**; verified the script really discovers
      files using a temporary file with a deliberate parsing error (flagged,
      exit 1), then re-ran clean after removal.
- [x] `npx tsc --noEmit` — **clean (exit 0)** (run after `npm run build` so the
      generated route types exist).
- [x] `npm run build` — **successful**; routes `/` and `/admin` prerendered as
      static, TypeScript passed inside the build.
- [x] Inspected final project structure and configuration.

Explicitly NOT done in Phase 0 (per instructions):

- [ ] Business features (catalog, cart, checkout, payments, inventory, order
      management, authentication flows).
- [ ] Database migrations or any invented schema.
- [ ] Connection to a remote Supabase project.
- [ ] Recreating Figma screens.
- [ ] Any commit or push.

---

## Phase 1A — Database architecture & security design ✅ (complete)

Design only — no SQL was written to any database (none exists yet):

- [x] Re-read `SPEC.md`, `docs/ROADMAP.md`, `docs/ARCHITECTURE.md`,
      `docs/DECISIONS.md` and inspected the current source tree before designing.
- [x] Add `docs/DATABASE_DESIGN.md`: 15 proposed tables across catalog,
      configuration, identity, inventory, checkout/orders, payments,
      cancellations, exchange rates and audit — with columns, types,
      constraints, indexes, relationships, derived-data/function inventory, the
      status-value mapping, an ER diagram (Mermaid), whole-cake extensibility
      notes and open questions OQ-1…OQ-12.
- [x] Add `docs/SECURITY_DESIGN.md`: Postgres roles, the `administrators`
      authorization model (never `user_metadata`), full RLS access matrix with
      proposed policies, function `EXECUTE` grants, both storage buckets and
      their proposed policies, private tracking-link design, server-side
      validation invariants, the SPEC §16 → design mapping and a verification
      plan.
- [x] Update `docs/DECISIONS.md` with decisions #12–#23 (schema conventions,
      authorization source, no customers table, client-side cart, unified
      orders channel, hashed tracking tokens, inventory/lazy expiry, inline
      financial snapshots, storage flows, append-only audit, settings
      singleton, domain-layer state machines).
- [x] Update `TASKS.md` (this section) and the README documentation table.

Validation (Phase 1A):

- [x] `npm test` — **1 test file, 6 tests passed**.
- [x] `npm run lint` — **clean (exit 0)**.
- [x] `npx tsc --noEmit` — **clean (exit 0)**.
- [x] `npm run build` — **successful**; `/` and `/admin` static.

Explicitly NOT done in Phase 1A (per instructions):

- [ ] SQL migrations or any applied schema/policies.
- [ ] Connecting to Supabase (nothing remote exists or was modified).
- [ ] Application features, dependency installs, commits or pushes.

---

## Phase 1A.1 — Inventory reservation lifecycle correction ✅ (complete)

Documentation-only correction against the business rules known at that time:
initial reservation **20 minutes**; rejected receipt → **one additional
15-minute** correction window; the **24-hour** figure is the administrators'
operational processing deadline, **not** a reservation duration.

> **Amendment (M3 reservation/payment-attempt correction, 2026-11-20):** the
> confirmed rules supersede the 15-minute figure above — the single correction
> window is now **20 minutes**, at most **two receipts** are allowed, and a
> **second rejection auto-cancels** the order. See the M3 correction entry
> below and `docs/DATABASE_DESIGN.md` §6.2/§14.

- [x] Review `SPEC.md`, `docs/DATABASE_DESIGN.md`, `docs/SECURITY_DESIGN.md`,
      `docs/DECISIONS.md`, `TASKS.md` and grep the whole tree for stale
      24-hour reservation claims.
- [x] Correct `SPEC.md`: §5 quote-pending orders no longer claim a 24-hour
      reservation; §8 "Reservas" now states the 20-minute initial expiry, the
      15-minute correction window, that a rejection does **not** release
      inventory, and that release happens on cancel/expire; §14 labels the
      24-hour figure explicitly as an operational (non-reservation) deadline.
- [x] Rewrite `docs/DATABASE_DESIGN.md` §6.2: `initial_expires_at`
      (immutable, +20 min) + `correction_window_ends_at` (set once, +15 min
      after rejection) + nullable operative `expires_at` (`NULL` = held);
      availability rule for held/expired reservations; lazy expiry that never
      touches `remaining_quantity`; rejection-never-releases rule; bounded
      single correction window; event → reservation → payment → order
      consistency table; `status` CHECK gains `expired`.
- [x] Update the Mermaid ER diagram (`inventory_reservations` attributes) —
      re-rendered and verified: `RENDER_OK nodes=15`, no console errors.
- [x] Update `docs/DATABASE_DESIGN.md` §7.1 (`pending → expired` tied to the
      reservation deadline; 24 h documented as a dashboard SLA, not a column),
      §11 (`create_online_order`/`release_expired_reservations` descriptions)
      and §14 (new open questions **OQ-13…OQ-16**).
- [x] Update `docs/SECURITY_DESIGN.md` §8: reservation timing windows are
      written only by server-side RPCs; availability wording matches §6.2.
- [x] Update `docs/ROADMAP.md` Phase 2 and Phase 3 (both 24-hour claims
      removed).
- [x] Update `docs/DECISIONS.md`: intro credits #24 to Phase 1A.1, #18
      context corrected, new decision **#24** (20 min + one 15 min window,
      hold semantics, bounded rejections, SLA out of the schema).
- [x] Update `TASKS.md` (this section, Phase 1B open-question list, and
      migration order): `inventory_reservations` moved from **M2 → M3** —
      its FK references `orders`, which only exists from M3 (pre-existing
      ordering bug found during this review).

Validation (Phase 1A.1):

- [x] `npm test` — **1 test file, 6 tests passed**.
- [x] `npm run lint` — **clean (exit 0)**.
- [x] `npm run build` — **successful**; `/` and `/admin` static.
- [x] `npx tsc --noEmit` — **clean (exit 0)** (run after the build).
- [x] Diff reviewed: only `SPEC.md`, `TASKS.md`, `docs/DECISIONS.md`,
      `docs/ROADMAP.md`, `docs/DATABASE_DESIGN.md`, `docs/SECURITY_DESIGN.md`
      changed (README.md's +2 lines are the still-uncommitted Phase 1A table
      rows); no source, config or dependency changes.

Explicitly NOT done in Phase 1A.1 (per instructions):

- [ ] SQL migrations or SQL files of any kind.
- [ ] Connecting to Supabase.
- [ ] Application features, dependency installs, commits or pushes.

Open questions introduced by this correction (see `docs/DATABASE_DESIGN.md`
§14): OQ-13 clock behavior for cash/quote orders · OQ-14 confirm the
single-window repeat-rejection policy · OQ-15 confirm hold-while-under-review ·
OQ-16 how (or whether) the 24-hour admin SLA is enforced.

**Later status:** OQ-13 (quote case), OQ-14, OQ-15, OQ-16 and OQ-17 are all
**resolved in documentation**: OQ-16 by DECISIONS #25 (notification-only 24 h
review SLA) and OQ-17 by DECISIONS #26 (new 20-minute reservation window on
explicit acceptance of the quoted fee). OQ-17 is **implemented and validated
locally in Phase 4** (`supabase/migrations/004_quote_acceptance.sql`); OQ-16 is
**implemented and validated locally in Phase 6** (`005_receipt_sla_notifications.sql`
plus `supabase/worker/sla-worker.mjs`). Both migrations are applied in Staging
and Production; worker deployment remains pending.

---

## Phase 1B — Migrations, catalog and admin access 🚧

**Progress:** M1 is implemented, validated and applied to production (see the
implementation order below). Public catalog pages now render from the database;
admin auth, admin CRUD and the catalog/product seed remain pending.

**Genuine blockers** (cannot be resolved by engineering work alone):

| # | Blocker | Needed for | Owner |
| --- | --- | --- | --- |
| B1 | ~~A Supabase project must exist and `.env.local` must be filled (account + credentials)~~ **resolved: the project exists and M1 has been applied to it**; `.env.local` remains needed for runtime/auth, but local CLI type generation uses a loopback database URL and does not need it | Applying *any* migration, runtime/auth (local type generation is unblocked) | User / project owner |
| B2 | E-mail addresses of the two administrators (OQ-1 — not covered by SPEC) | Seeding `administrators` + creating auth accounts | Business owner |
| B3 | Final catalog: product names, descriptions, prices, photographs (OQ-2, SPEC §19) | Seeding `products` (schema itself is *not* blocked) | Business owner |
| B4 | Visual identity decision (SPEC §19) — only for final UI copy/branding, not for schema | Storefront presentation | Business owner |

Not blocking Phase 1B (tracked for later phases): OQ-3 delivery-zone boundaries
(affects zone *content*), OQ-4/OQ-5 BCV rate source and rounding rule
(Phase 5b), OQ-6 Pago Móvil data (Phase 4), OQ-8 schedules (Phase 6) and
OQ-9/OQ-10 confirmations at their phase. OQ-7 was resolved by migration
006 (non-empty free-text refund method; no value domain invented), OQ-11 by
confirmed decision #36 (anonymous in-person POS sales; no schema change), and
OQ-12 by decisions #37/#38 (token-only guest receipt re-view, all receipts,
300-second URLs and approved/rejected eligibility).
OQ-13 (quote case), OQ-14, OQ-15, OQ-16 and OQ-17 are resolved as rules
(see `docs/DATABASE_DESIGN.md` §14); OQ-16 and OQ-17 are also implemented
locally in Phases 6 and 4 respectively. **OQ-4 and OQ-5 were subsequently
resolved and implemented locally in Phase 5b (migration 007).**

Implementation order (each migration ships with its RLS policies; design source:
`docs/DATABASE_DESIGN.md`, policies: `docs/SECURITY_DESIGN.md`):

- [x] **M1 (Phase 1):** extensions + `products`, `product_images`,
      `store_settings`, `delivery_zones`, `administrators`, `audit_log` +
      RLS/forces + seeds (settings row + the three SPEC §6 zones, fees
      confirmed: free / $5 / manual quote) + `product-images` public bucket
      and its three admin write policies — implemented in
      `supabase/migrations/001_catalog_and_admin_foundation.sql` (renamed from
      `20261114023000_m1_…` when the PR merged).
      **Applied to the production Supabase project (local ↔ remote
      synchronized).** Products and administrators are deliberately not
      seeded (B2/B3 — no confirmed data).
- [x] **M2 (Phase 2):** `inventory_batches`, `inventory_movements` + RLS +
      entry/adjustment RPCs (`create_inventory_batch`, `adjust_inventory`,
      `get_product_stock`) — implemented in
      `supabase/migrations/002_inventory_foundation.sql`, validated on a
      disposable local PostgreSQL cluster (behavioral + contract tests).
      That branch did not apply migrations; current confirmed status is all
      migrations applied in Staging and Production. Scope notes: `order_id` and sale
      movements are deferred to M3 (no `orders` table yet);
      `inventory_reservations` and all timing logic (20 min initial / 20 min correction / 24 h admin SLA)
      are **not** here — the reservations FK references `orders`.
      OQ-9 stays open — `inventory_movements.admin_id` is nullable per design
      §6.3 but migration 002 always writes it (null = system semantics not
      confirmed); no admin UI in M2.
- [x] **M3 (Phase 3):** `orders`, `order_items`, `inventory_reservations`,
      `cancellation_requests`, `exchange_rates` + tracking-token hashing +
      checkout/tracking RPCs — implemented in
      `supabase/migrations/003_orders_and_reservations.sql`, validated on a
      disposable local PostgreSQL cluster (behavioral + contract tests).
      That branch did not apply migrations; current confirmed status is all
      migrations applied in Staging and Production. Scope notes: 8 service-role-only
      RPCs (`create_online_order`, `hold_order_reservations`,
      `open_order_correction_window`, `release_expired_reservations`,
      `consume_order_reservations`, `release_order_reservations`,
      `get_order_for_tracking`, `request_order_cancellation`) plus the
      documented §11 replacement of `get_product_stock` (availability now
      subtracts active, unexpired reservations). `inventory_movements.order_id`
      FK/index added with `orders`. No payments/receipts/tracking UI (M4+),
      no audit_log rows (no administrative action exists yet — M4 writes
      `payment.verify`), no 24-hour SLA in the M3 schema (DECISIONS #24); OQ-16 is
      resolved as notification-only by DECISIONS #25 and implemented later in
      migration 005 with dedicated history/inbox tables, without changing M3.
      OQ-9 is exercised by `sale` movements
      (`admin_id` NULL = system) but stays open; OQ-4/OQ-5 unchanged.
- [x] **M3 reservation/payment-attempt correction (in place within M3):** applied
      directly to `003_orders_and_reservations.sql` per the
      confirmed rules: 20-minute initial deadline; receipt submitted → held
      during admin review; at most **two receipts total** with **one 20-minute
      correction window**; second rejection auto-cancels the order and releases
      every active reservation (no movement, no physical-stock change);
      quote-pending deliveries stay reserved from creation. Implemented via
      `orders.receipt_attempts INTEGER NOT NULL DEFAULT 0 CHECK (0..2)`,
      guarded atomic increment in `hold_order_reservations` and the
      attempts-aware `open_order_correction_window`. Resolves OQ-13 (quote
      case), OQ-14 and OQ-15; OQ-17 was raised here, resolved by DECISIONS #26
      and implemented separately in Phase 4 by migration
      `004_quote_acceptance.sql`. Migrations 001/002/003 untouched by the M4
      work.
- [x] **M4 / Phase 4 — OQ-17 quote-acceptance transition:** implemented in
      `supabase/migrations/004_quote_acceptance.sql` (validated locally;
      migration applied in Staging and Production): `orders.quote_accepted_at` and
      `inventory_reservations.quote_acceptance_expires_at` (new fixed
      20-minute window copied to the operative `expires_at`), with the
      historical `initial_expires_at` left **immutable**; service-role RPCs
      `accept_quote_fee` (internal) and `accept_quote_fee_for_tracking` (the
      customer's only entry point, resolving the SHA-256 hash of the private
      tracking token), reservations → orders locking, idempotent replay with no
      revival of closed reservations, one `order.quote_accept` audit row per
      first acceptance in the same transaction, and an extended PII-free
      tracking projection. The server action
      `src/features/orders/accept-quote.ts` only validates a 64-hex token and
      calls that RPC; it accepts no order id and writes no tables directly.
      No admin-retry extension, no change to the correction window or the
      24-hour SLA.
- [x] **M4 / Phase 4–5 — Payments Module backend:** implemented additively in
      `supabase/migrations/006_payments_and_verification.sql` (behaviorally
      validated on a disposable local PostgreSQL cluster; see the final
      implementation report for details). The branch did not apply migrations;
      current confirmed status is migrations 001–015 applied in Staging and
      Production (016 is local-only). Adds `public.payments`,
      `public.payment_refunds`, `receipt_submissions.payment_id`, indexes, RLS
      and least-privilege grants, a private `payment-receipts` storage bucket
      with admin SELECT only, audit integration, a `private.require_active_admin`
      guard and service-role RPCs. Migrations 001–005 are untouched. Stored
      method/currency pairs are EXACTLY `pago_movil`→VES, `cash_usd`→USD,
      `binance_pay`→USDT, `binance_transfer`→USDT; verification invariants call
      the unchanged M3/M5 RPCs (single 20-minute correction window, two-receipt
      cap, second-rejection cancellation) instead of reimplementing them. That
      backend work added no UI; M5 now adds the local admin POS/refund forms.
      OQ-4/OQ-5 followed in M7 / Phase 5b (migration 007).
- [x] **M5 (Phase 5) remaining:** POS/refund **UI** implemented locally in
      `/admin` behind a fail-closed session gate. No status-CHECK widening
      accompanied this change. Focused local checks were run; final validation
      and PR remain pending. The POS/refund **backend** is already in
      migration 006, which also resolved OQ-7 by keeping `payment_refunds.method`
      as non-empty free text (no invented value domain). OQ-11 is resolved by
      confirmed decision #36: anonymous in-person POS sales, no customer fields
      and no schema change.
- [x] **OQ-12 (guest receipt re-view) — resolved and implemented:** #37/#38
      approve token-only re-view through the existing private tracking link with
      exact values: **300-second signed URLs**, **all submitted receipts**
      (original and correction), and eligibility after `approved`/`rejected`
      payment, excluding `canceled`/`expired` orders and requiring at least one
      submitted receipt. No other lifetime, scope or eligibility window is used.
- [x] **OQ-12 implementation:** added `src/features/payments/receipt-review.ts`
      (one `"use server"` action using `trackingTokenSchema`, service-role
      `get_order_for_tracking`, service-role receipt metadata reads and
      `createSignedUrl(..., 300)`), `src/features/payments/receipt-review-control.tsx`
      (native button, single live region, semantic list), and
      `src/app/(storefront)/seguimiento/[token]/page.tsx`. No client-visible
      order id, storage policy, bucket change or direct table/storage access.
- [x] **OQ-12 acceptance criteria:** valid eligible tokens return only the
      signed URLs; invalid/ineligible requests return one generic error with no
      path or PII; a token reaches only its own order's receipts; lifetime, scope
      and eligibility match #38 exactly; `payment-receipts` remains private with
      administrator SELECT only; no new `anon`/`authenticated` policy or client
      direct read; existing upload/verification/SLA behavior is unchanged.
- [x] **M6 (Phase 6) — OQ-16 recurring SLA notifications:** implemented in
      `supabase/migrations/005_receipt_sla_notifications.sql` and
      `supabase/worker/sla-worker.mjs` (validated locally). Migration 005 is
      applied in Staging and Production; deployment remains pending. One
      immutable `receipt_submissions` row per actual receipt (original +
      correction), a durable `admin_notifications`
      inbox for every active administrator, 24 h + 15 min repeats until the
      specific receipt is approved/rejected, and database-enforced dedupe
      `(receipt_submission_id, admin_id, interval_bucket)` across overlapping
      executions. The worker runs once immediately then polls every 15 min with
      no overlapping cycles; SLA processing writes no order/payment/inventory/
      reservation state. Delayed runs create only the current bucket.
- [x] **M6 (Phase 6) — Realtime publication:** additive migration
      `008_realtime_publication.sql` publishes the existing `orders`, `payments`
      and `cancellation_requests` tables to `supabase_realtime` with a guarded,
      catalog-based membership check (safe to re-run). No RLS policy, grant,
      table, trigger, function or publication option was changed, and default
      replica identity is retained. Verified locally (static contract plus
      disposable PostgreSQL 001–008); no admin UI subscription was added.
- [x] **M6 (Phase 6) — OQ-8 store settings schedules:** additive migration
      `009_store_settings_schedule.sql` defines and validates the canonical
      `business_hours` JSONB shape on the existing M1 singleton (no new table,
      no column, no seed): `America/Caracas`, weekly `attention`/`pickup`
      schedules, closed days as `[]`, multiple non-overlapping HH24:MI
      intervals. Database CHECK + Zod server action (session-derived admin,
      cookie-bound client under the existing admin RLS policy, no service-role
      bypass or new write permission); RLS/policies/grants untouched and
      schedules never restrict 24/7 checkout. Verified locally (static,
      behavioral 001–009, server-action tests).

---

## OQ-16 — Operationalization / activation (migration prerequisite complete, activation pending)

Branch: `features/admin-notifications-docs`. This objective adds the local
unified worker runtime, tests, configuration and deployment documentation; it does
not add migrations/SQL or deploy the worker. That branch did not apply migrations;
current confirmed status is migrations 001–015 applied in Staging and Production
(016 is local-only). BCV/SLA business logic and unrelated dirty files remain untouched.

**Status:** migration 005 and `sla-worker.mjs` were validated locally. OQ-16
migration prerequisite complete: migration 005 applied in Staging and Production.
The SLA worker is integrated locally with the BCV worker in one Render Web Service
process. Deployment, production activation and runtime validation remain pending.
Repository evidence shows unread badge + settings inbox read path exist;
mark-as-read action exists but no control exposed; no `admin_notifications`
Realtime publication/subscription. Root cause of no observed notifications:
worker not deployed or activated, plus limited UI exposure and no Realtime path.

Implementation report (local): 39 files / 396 tests PASS; typecheck PASS; build
PASS; `git diff --check` PASS.

- [x] **OQ-16 migration prerequisite complete:** migration 005 applied in Staging
      and Production.
- [ ] **Verify worker prerequisites/dependencies**: Node/runtime compatible with
      repo; `@supabase/supabase-js` available; env vars present
      (`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`; optional
      `SLA_POLL_MS`, `SLA_SHUTDOWN_TIMEOUT_MS`); service-role key has RPC execute.
      Standalone local command remains `node supabase/worker/sla-worker.mjs`
      (`npm run worker:sla`); the Render start command is the unified runtime.
- [x] **Unified runtime implemented locally (not deployed):** `supabase/worker/runtime.mjs`
      starts BCV + OQ-16 in the same process with one `/healthz`. Start command
      for the existing Render Web Service: `node supabase/worker/runtime.mjs`
      (`npm run worker:unified`). No new Render service/Background Worker is
      required. Workers start independently with failure isolation; shutdown is
      idempotent; health requests never trigger cycles. Start command/env/rollback
      are documented in `docs/WORKER_DEPLOYMENT.md`. Set env vars/secrets in Render
      dashboard; deployment/restart is a separate manual step and has not been
      performed.
- [x] **Local npm worker entrypoints configured and documented:**
      `npm run worker:unified` and `npm run worker:sla` auto-load `.env.local`
      via Node’s built-in `--env-file-if-exists` flag when present. The Render
      start command remains `node supabase/worker/runtime.mjs`. Deployment,
      activation, 15-minute cycle and RPC checks, and runtime validation remain
      pending.
- [ ] **Verify 15-minute cycle and RPC**: confirm startup cycle runs immediately,
      then every 15 min; structured logs include `worker_started`,
      `sla_cycle_complete`/`sla_cycle_failed` with metrics; no overlapping cycles;
      graceful shutdown. RPC returns metrics
      (`bucket,pending_submissions,due_submissions,active_administrators,notifications_created,processed_at`).
- [ ] **Validate functional behavior in target env**: create/identify receipt
      submission pending >24h; confirm both active admins receive
      `admin_notifications` rows; confirm dedupe on rerun/overlap; confirm unread
      counter in admin layout; confirm mark-as-read updates own row only; confirm
      no business state mutation.
- [ ] **Operational verification/logging/monitoring**: capture Render logs/alerts
      for failures; define restart policy; monitor cycle failures, zero active
      admins, missing grants, and stalled cycles; document runbook and rollback
      (stop worker; no destructive DB rollback required for notifications rows).

## Phase 6: General Admin Notifications (implemented locally; Staging application user-reported, Production and runtime gate open)

The earlier documentation-only pass was on `features/admin-notifications-docs`
(historical). **Separate from OQ-16 SLA inbox and BCV worker.** The general event
model was not forced into the SLA schema. `/admin/notificaciones` is now the
single unified inbox for both tables, with one combined sidebar badge. The
implementation below is uncommitted in the working tree; no remote migration,
deployment or runtime validation was performed.

- [x] **Resolve architecture decisions (DECISIONS #40 blockers):** accepted ADR
      #41 records the six resolutions — separate table; event-prefixed deterministic
      keys; transactional trigger/definer-fanout write path; RLS-scoped `read_at`
      only; guarded Realtime publication with default replica identity; and a
      stable Spanish navigation contract.
- [x] **Data model / write path:** local migration
      `supabase/migrations/016_general_admin_notifications.sql` creates
      `public.admin_general_notifications` with `UNIQUE (event_key, admin_id)`,
      full RLS/force RLS, column-level `SELECT`/`UPDATE(read_at)` grants, an
      immutability trigger, a private `SECURITY DEFINER` fanout helper and three
      transactional event triggers. The OQ-16 `admin_notifications` table,
      `process_sla_notifications` RPC, SLA worker and receipt/SLA rules are
      untouched; only the read model resolves `receipt_submissions.order_id`.
- [x] **Event coverage:** `new_order` (online only), `payment_receipt`,
      `receipt_correction` (via the guarded `payment_id` link transition from
      migrations 006/011) and `product_review`.
- [x] **Recipients/visibility:** one row per active administrator from the
      session-independent fanout; admins read/update only their own rows through
      `private.is_admin()` and `auth.uid()`; no anon/non-admin/customer access.
- [x] **Functional behavior:** Spanish `/admin/notificaciones` unified inbox
      manager showing general rows (200-row cap) and SLA rows (50-row cap) in one
      newest-first list with explicit Spanish truncation notes. Every row's
      summary and destination are accessible links when a real id exists. General
      rows keep mark-read/unread; SLA rows keep mark-read only. Mark-all updates
      both sources' own unread rows. One combined sidebar badge replaces the old
      topbar pill; Configuración links to this inbox instead of duplicating it.
- [x] **Security/RLS/Realtime:** no client INSERT/DELETE, no client-supplied admin
      id, no trusted column updates; SLA mark-one rejects unsafe ids before any
      write. Both tables are guarded by catalog-based `supabase_realtime`
      membership checks with default replica identity. The unified subscriber
      uses `INSERT`-only events and an `admin_id` filter derived from the session
      per table, one delayed reconnect per channel, a debounced `router.refresh()`
      and no polling; it ignores old-record payloads.
- [x] **Idempotency:** `new_order:<order_id>`, `payment_receipt:<receipt_submission_id>`,
      `receipt_correction:<receipt_submission_id>`, `product_review:<review_id>`
      with `ON CONFLICT DO NOTHING`; safe across retries, reconnects and multi-tab use.
- [x] **Navigation contract:** `new_order` → `/admin/pedidos/<order_id>`; both
      receipt types → `/admin/comprobantes?orderId=<order_id>`; `product_review`
      → `/admin/resenas?productId=<product_id>`; SLA rows →
      `/admin/comprobantes?orderId=<order_id>` resolved from
      `receipt_submissions.order_id`. A missing target renders no link and no
      fabricated URL; no token or PII reaches the URL.
- [x] **Static/mocked validation:** schema and contract tests, helper tests and
      mocked server-action/Realtime tests are present. `database.types.ts` was
      updated manually for the new table; regenerate/verify it when migration 016 is applied.
- [ ] **Migration gate for 016, 017 and 018:** you reported that a human
      applied them in Staging only. Production application and runtime Realtime
      verification remain human and pending; no agent contacted a remote or
      verified Staging here. 017 only publishes `admin_notifications` to
      Realtime and changes no RLS/grant/function/trigger. 018 moves the
      `new_order` event to order formalization and changes no other business
      behavior.
- [ ] **Behavioral SQL tests skipped locally:** the behavioral migration suite is
      written but skipped because local PostgreSQL binaries were unavailable
      (7 skipped in the focused run). Run it against a disposable cluster or
      Staging before closing the gate.
- [ ] **Runtime/remote validation pending:** verify trigger fanout, RLS boundaries,
      mark-one/mark-all and Realtime INSERT delivery in Staging/Production; revisit
      the default replica identity only if that validation proves UPDATE delivery is required.
- [ ] **Separate OQ-16 activation track remains open:** worker deployment/activation
      and runtime validation are still pending and are **not** closed by this feature.
- [ ] **Explicit exclusions (preserved):** no customer notifications, no email, no
      WhatsApp, no BCV worker integration/changes, no OQ-16 semantic changes.
- [x] **New-order notification timing (local bug fix; implemented and validated
      locally):** the admin `new_order` alert fired on «Confirmar entrega» in
      `/checkout/entrega` instead of «Hacer pedido» in `/checkout/pago`. Acceptance
      criteria: local migration `018_formalized_order_notifications.sql` drops
      016's old `new_order` trigger and function; digital checkout emits through
      the `receipt_submissions` `payment_id` link trigger; pay-in-store calls the
      service-role-only `notify_online_order_formalized` RPC; key
      `new_order:<order_id>` and summary «Nuevo pedido online recibido.» stay
      unchanged; early rows stay as history with no backfill or deletion; no order
      creation, price, stock, reservation, payment, RLS, policy, publication or
      replica-identity behavior changes. Migration 018 was local-only at
      implementation. You reported that a human applied migrations 016, 017 and
      018 in Staging only. Production application and runtime Realtime checks
      remain human and pending: formalized orders must alert both active admins,
      and delivery-only drafts must not. No agent verified Staging or runtime
      delivery here. Focused local suites passed; see the final validation record
      below.

Validation (general notifications plus unification, implementer-reported and
independently rechecked locally after final repairs): an earlier focused run for
the isolated general-notification phase passed **26 tests / 7 skipped**, full
`npm test` passed **321 tests / 127 skipped**, the receipt/payment/SLA/inventory
regression subset passed **112 tests / 74 skipped**, and `npx eslint` covered
**22 changed `.ts`/`.tsx` files**. After the unified inbox, combined badge,
clickable rows and two-table Realtime changes, the final focused run passed
**143 tests / 7 skipped (21 files passed, 1 skipped)** and full `npm test`
passed **352 tests / 127 skipped (43 files passed, 9 skipped)**; `npm run
typecheck`, `npx eslint` on all **34 changed `.ts`/`.tsx` files**, `npm run build`
(with `/admin/notificaciones` in the route table) and `git diff --check` all
exited 0. The whitespace check only reported the pre-existing CRLF notice for
`layout.tsx`. Independent read-only code and security reviews found no blocking findings;
their low-severity repairs (SLA safe-integer guard, partial-failure empty state,
cautious truncation wording, Realtime cleanup contract, README migration status)
are included above. Repository-wide
`npm run lint` remains red on pre-existing unmodified files
(`src/components/ui/image-modal.tsx` error and two
`quote-acceptance-migration.test.ts` warnings); no unrelated file was changed.
No remote validation is claimed.

## Phase 6 — Local UI improvements (same branch, ADR #43)

Local-only presentation work on `features/admin-general-notifications`; no new
migration, schema change, remote contact or Staging verification. The animated
cart chip and mobile hamburger were exercised in the local browser after the
user reported that the first version rendered static chips and shifted layout.

- [x] **Flying cart number:** the real «Agregar al carrito» button announces a
      decorative `+N` chip with its clicked position; a small client pub/sub
      broadcasts numeric coordinates only, and a header-mounted fixed overlay
      resolves the bag at click time and animates the chip to it with the Web
      Animations API (transform/opacity only, 600 ms, `onfinish` cleanup). It is
      skipped for reduced motion, a missing endpoint or an offscreen launch point;
      the bag itself may be scrolled away and the chip flies toward its real
      coordinates. It never occupies header space. Totals, storage, server
      validation and the existing toast are unchanged.
- [ ] **Cart chip visual repair (ADR #43 local amendment; validation pending):**
      keep the `+N` chip at opacity `1` for the whole flight with high-contrast
      plum/white styling and `font-black` weight; scale `1 → 1.08 → 1` only near
      the bag. Assign deterministic lane offsets from the flight id and cap
      simultaneous flights at four so rapid adds stay distinguishable: start at
      origin plus lane, end at cart center plus a reduced lane offset. On real
      WAAPI finish, bounce the bag with transform-only keyframes
      (`scale 1 → 1.06 → 1`, `translateY 0 → -2px → 0`); another arrival cancels
      and restarts that bounce instead of stacking it. Reduced motion skips both
      effects. No fade, blur, glow, trails, filter, `calc()` transform, custom
      CSS keyframes or new dependency; the chip does not change cart data. An
      earlier local browser sample noted that the chip faded to zero before
      unmount; that sample does not validate this repair. Local validation is
      pending.
- [x] **Mobile hamburger menu:** the storefront header has a 44×44 px SVG
      toggle with `aria-controls`, toggling `aria-expanded` and Spanish labels
      («Abrir menú» / «Cerrar menú»). The mobile-only nav is an `absolute
      top-full` overlay that fades/slides in 200 ms without pushing page content;
      closed links are inert via `aria-hidden` and `tabIndex={-1}`. It has the
      three real destinations, closes on link click, Escape (returning focus)
      and any `usePathname` change (including browser history; query-only
      navigation is intentionally not subscribed); a
      Suspense boundary allows prerendering. The desktop nav and bag link
      behavior stay intact, and the literal «Bolsa» text collapses below `sm`
      to avoid 375 px horizontal scroll.
- [x] **Auto-read on open:** both the summary and destination links of an
      unread row with a real href call one shared handler that invokes the
      existing general (`read: true`) or SLA mark-read action. It is
      fire-and-forget: no `preventDefault`, modifier/keyboard activation stays
      native, failures do not invent local state, and the separate mark-read
      and mark-all controls remain unchanged. A successful SLA update refreshes
      the route so the shared unread badge is not stale.
- [x] **In-app Realtime toast:** the existing `useToast()` provider shows a
      Spanish toast for each INSERT on either table, using only `payload.new`;
      a general summary is shown when valid, otherwise generic Spanish text is
      used. Repeated deliveries of the same row id are suppressed, while the
      debounced `router.refresh()`, one reconnect per channel, cleanup and
      INSERT-only configs from #42 are preserved. No polling, service worker,
      VAPID, permission prompt, e-mail, WhatsApp or other external channel.
- [x] **Manual local browser interaction checked:** the `+1` chip was sampled
      moving from the clicked button (`x=144,y=373`) toward the bag center
      (`x≈884,y≈-852`), fading to zero and unmounting after the 600 ms animation;
      the mobile nav was sampled fading/sliding open and closed with the main
      content top unchanged. No browser console errors were observed. Formal
      375 px timing review remains a human checkpoint.
- [x] **Storefront stock guards (local bug fix; implemented and validated
      locally):** on `/productos/[slug]`, «Agregar al carrito» previously allowed
      repeated clicks past displayed stock while the `+/-` selector respected it.
      A pure `resolveAddToCartCapacity` helper now gives both controls the same
      remaining capacity: server-provided `available` minus that product's quantity already
      in the local bag. `/carrito` also allowed unlimited `+` clicks; it now uses
      a server-rendered active-product stock map and the pure
      `canIncreaseCartItemQuantity(available, quantity)` helper.
      `getActiveProductStockMap()` reuses `getProductStockMap` and the
      service-role-only `get_product_stock` RPC, reads no inventory tables
      directly, and fails closed to `{}`. At the limit, `+` disables, gives an
      accurate accessible label, and shows a Spanish `LiveRegion` explanation;
      `-` stays enabled so stale over-stock carts can be corrected. Unknown
      stock keeps the no-client-cap fallback and server checkout revalidation.
      No inventory write, price, checkout, reservation, `localStorage` schema,
      cart context or server-validation change. Focused local suites passed;
      see the final validation record below.
- [ ] **Runtime remote validation pending:** no Staging/Production delivery or
      migration application was performed or claimed here.

Independent code and security reviews found no blocking findings. They prompted
two small repairs: route-change menu reset now also covers browser history, and
a successful SLA auto-read refreshes the shared unread badge. Final local
validation: the UI-focused suite passed **32 tests / 6 files** and the broader
notification/UI focused suite **90 passed / 7 skipped (17 files passed, 1
skipped)**; `npm test` passed **379 tests / 127 skipped (47 files passed, 9
skipped)**; `npm run typecheck`, `npx eslint` (all **47 changed `.ts`/`.tsx` files**
before the visual repair, then the **6 final cart/menu files**), `npm run
build` and `git diff --check` all exited 0 (the whitespace
check only reported the known CRLF notices for the pre-existing admin layout
and the rewritten `site-header.tsx`). After the user-reported visual defect,
the cart chip and mobile menu were corrected and revalidated: focused tests
**20 passed / 3 files**, `npm test` **379 passed / 127 skipped**, typecheck and
changed-file ESLint exit 0, plus manual local browser sampling of chip motion
and non-shifting menu overlay. No Staging/Production Realtime, migration or
other remote validation is claimed.

### Final local validation (ADR #44 cart stock guard and ADR #45 new-order timing)

Local implementation is complete for both fixes. The combined focused Vitest run
passed **16 files and 158 tests**, covering cart capacity, the new cart client
contract, cart flight, migration 018 and related database contracts, and guest
payments. The cart-only focused run passed **4 files and 47 tests**; the
migration-018-focused run passed **5 files and 47 tests**.

- [x] ESLint returned no output for all **22 changed or added `.ts`/`.tsx`
      files**.
- [x] `npm run typecheck` passed with no diagnostics.
- [x] `npm run build` passed with Next.js 16.4.6 and generated **25 routes**.
- [x] `git diff --check` was clean.
- [ ] `npm test` is not green: **549 total tests, 546 passed, 3 failed; 59 files,
      57 passed, 2 failed**. The three failures are unchanged pre-existing and
      unrelated: `general-notifications-migration.test.ts` local PostgreSQL query
      `operator is not unique: text || "char"`;
      `general-notifications-migration.test.ts` `pago_movil requires a BCV
      snapshot and VES total`; `general-notifications-manager.test.ts` static
      expectation using `\n` against a CRLF source file. Do not weaken or edit
      any test.
- [ ] Migration gate: you reported that a human applied migrations 016, 017 and
      018 in Staging only. Production application and runtime Realtime delivery
      verification remain human and pending. This work performed no commit, push,
      PR, remote migration application, Supabase connection, deployment or secret
      change; no agent verified Staging or runtime delivery.

### Investigation note: admin Realtime report (open, not a fix)

Report text: “también revvisa porqué no veo las notificaciones generales
en tiempo real, tengo que recargar la págian para verlas, en el panel admin me
refiero”. Local code mounts `UnifiedNotificationsRealtime` in the admin panel
layout inside `ToastProvider`. It subscribes to `INSERT` on
`admin_general_notifications` and `admin_notifications` with a server-derived
`admin_id` filter, debounces `router.refresh()`, raises a Spanish in-app toast
and makes one delayed reconnect per failed channel.

Leading cause at investigation time: migrations 016 and 017 were local-only and
unapplied remotely. 016 creates and publishes `admin_general_notifications`
plus its triggers; 017 publishes `admin_notifications` to `supabase_realtime`.
Without publication membership, no Postgres Changes event reaches the browser,
so the inbox and badge change only on reload through the server read path.

You later reported a Staging-only human application of 016, 017 and 018; that
report does not confirm runtime Realtime delivery. Installed
`@supabase/supabase-js` 2.119.0 sets Realtime auth on
`INITIAL_SESSION`/`SIGNED_IN`/`TOKEN_REFRESHED`, and `@supabase/realtime-js`
calls `setAuth` on connect; no repo evidence supports an auth race. This note
does not claim a fix or remote validation.

Human gate: confirm the reported Staging application of 016/017, then apply
016/017/018 in Production; confirm both tables are in `supabase_realtime`;
trigger real general events for both active admins; verify INSERT delivery,
toast, inbox and badge update without reload; verify RLS and `admin_id`
filtering. Keep the INSERT-only/no-pull architecture and no polling. Clarify
whether the report covers general event rows or the unified inbox including
OQ-16 SLA rows; OQ-16 worker deployment remains a separate track.

## Phase 1A.2 — Final OQ resolution ✅ (complete)

Confirmed business rules recorded in `docs/DECISIONS.md` **#25** and **#26**;
`SPEC.md` §6/§8/§13/§14/§19, `docs/DATABASE_DESIGN.md` §6.2/§7.1/§11/§14,
`docs/SECURITY_DESIGN.md` §8, `docs/ROADMAP.md`, `TASKS.md` and `README.md`
updated accordingly. **At that time** no SQL, migration, application code or
remote resource was touched; M1/M2/M3 behavior and migration history are
unchanged. The later M4 and M6 entries above supersede this documentation-only
status: migration 004 implements OQ-17 and migration 005 plus the narrow worker
implement OQ-16. Both migrations are applied in Staging and Production.

- [x] **OQ-16 (DECISIONS #25) — resolved as a rule:** 24-hour administrative
      receipt-review SLA from receipt submission; notify the responsible
      administrator when exceeded, repeat every 15 minutes until approve or
      reject, suppress duplicates from overlapping worker executions; never
      auto-cancel the order or release inventory. Informational only, not a
      reservation duration and not a schema column.
- [x] **OQ-17 (DECISIONS #26) — resolved as a rule:** manual-quote orders stay
      reserved with no automatic expiration while the quote is pending; the
      customer's explicit acceptance of the quoted fee starts a new fixed
      20-minute initial reservation window. It is not the 24-hour review SLA
      and does not modify the 20-minute post-rejection correction window;
      administrative retries never extend it.
- [x] Documentation-only scope verified **at the time**: no migration 004, no
      changes to 001/002/003 or to `src/`, and no remote apply by that task.
      Migration 004 is applied in Staging and Production; the server action now
      implements OQ-17 as recorded in the M4 entry above.

**Implementation status (Phase 4 OQ-17 and Phase 6 OQ-16 done locally, migrations applied):**

- [x] **Phase 4 — OQ-17 quote-acceptance transition:** implemented in migration
      004 and validated locally; migration applied in Staging and Production.
      The customer's explicit
      acceptance via the private tracking token writes a new fixed 20-minute
      window in `quote_acceptance_expires_at` and copies it to `expires_at`;
      `initial_expires_at` remains immutable with its creation-time value. The
      service-role RPCs are idempotent, ignore admin retries, leave the
      correction window and SLA untouched, audit `order.quote_accept` in the
      same transaction and expose no client write path.
- [x] **Phase 6 — OQ-16 recurring SLA notifications:** migration 005 adds
      `receipt_submissions` and `admin_notifications`, extends the real
      submission/rejection RPCs, and adds a service-role-only SLA cycle RPC;
      `supabase/worker/sla-worker.mjs` is the dedicated scheduled component
      authorized by the amendment to DECISIONS #1. Every active administrator
      is a recipient, repeats are every 15 minutes until that receipt is
      approved/rejected, and dedupe is enforced by the unique key
      `(receipt_submission_id, admin_id, interval_bucket)` with `ON CONFLICT DO
      NOTHING`. No order/status/payment/inventory/reservation writes and no
      external outbox. Validated locally (SQL contract, behavioral RLS/grant
      tests, worker unit tests). Migration 005 is applied in Staging and
      Production; deployment remains pending.

Validation (Phase 1B / M1 — executed locally, 2026-11-14):

The Supabase CLI/Docker are unavailable here, so the migration was validated by
creating a **throwaway local PostgreSQL 17 cluster** (temp directory, trust
auth, torn down afterwards) with a stub of the Supabase environment (roles
`anon`/`authenticated`/`service_role`, `auth.users` + `auth.uid()`,
`storage.buckets`/`storage.objects`, Supabase default grants):

- [x] Migration applies cleanly in a single transaction
      (`psql -1 -v ON_ERROR_STOP=1` → exit 0).
- [x] All 6 tables: RLS enabled **and** forced (verified via `pg_class`).
- [x] All 11 public policies + 3 `storage.objects` policies present with the
      exact roles/commands from `SECURITY_DESIGN.md` §4.
- [x] `private.is_admin()`: SECURITY DEFINER, `search_path = ''`, EXECUTE
      granted to `anon` + `authenticated`, revoked from `public` and
      `service_role`; evaluates to `false` without a JWT; an authenticated
      admin reads their own `administrators` row with **no policy recursion**.
- [x] Seeds: 3 zones with SPEC §6 fees, singleton settings row (all business
      fields NULL), 0 products, 0 administrators, `product-images` bucket
      public.
- [x] Behavioral matrix: anon = active-catalog reads only, every write denied;
      authenticated non-admin = 0 rows everywhere, all writes denied;
      authenticated admin = full access, self-attributed `audit_log` insert
      only, `audit_log` UPDATE/DELETE affect 0 rows (append-only), no
      `administrators` self-grant, storage write only to `product-images`;
      `service_role` = RLS bypass as designed.
- [x] Constraints/indexes/triggers verified (`pg_constraint`, `pg_indexes`,
      `pg_trigger`): FKs, CHECKs, partial indexes, 3 `updated_at` triggers
      (trigger observed firing during the admin update test).

Explicitly **not** verified locally (requires real Supabase infrastructure):
public-bucket read via the Storage API/CDN, PostgREST exposure behavior, and
`auth.uid()` from real JWTs. Remote application was deferred at the time (B1);
M1 has since been applied to the production project — **no remote changes were
made by this M2 task**.

npm suite (Phase 1B): `npm test` 6/6 passed · `npm run lint` exit 0 ·
`npm run build` success (`/`, `/admin` static) · `npx tsc --noEmit` exit 0.

Validation (Phase 2 / M2 — executed locally, 2026-11-19):

The Supabase CLI/Docker remain unavailable, so migration 002 was validated the
same way as M1: applied to a **throwaway local PostgreSQL 17 cluster** (temp
directory, ephemeral loopback port, trust auth, torn down afterwards) with the
Supabase stub, via `src/infrastructure/database/local-postgres.ts` (the suite
skips itself with `describe.skipIf` when no local PostgreSQL is found; set
`PGBIN` to override the binary path):

- [x] Migrations 001 + 002 apply cleanly in a single transaction each
      (`psql -1 -v ON_ERROR_STOP=1` → exit 0).
- [x] Both M2 tables: RLS enabled **and** forced; exactly 3 policies (admin
      ALL on batches, SELECT + INSERT on movements, no anon policy, append-only
      — no UPDATE/DELETE policy, DECISIONS #21).
- [x] Initial creation: batch + `entry` movement + `inventory.batch_create`
      audit row in one transaction; replenishment = second batch, FIFO order by
      (`production_date`, `id`).
- [x] Stock reduction: signed adjustment with mandatory reason, returns new
      remaining, writes movement + audit (`remaining_before/after` in jsonb).
- [x] Insufficient stock rejected atomically (no movement, no audit, remaining
      unchanged); negative and over-initial results blocked both by RPC guards
      and by the named CHECK constraints (backstop verified with direct SQL).
- [x] Invalid input (null ids, non-positive initial quantity, zero/null
      adjustment, blank reason) rejected before any write.
- [x] Authorization boundaries: anon = 0 rows, writes denied, RPCs "permission
      denied"; authenticated non-admin = 0 rows, RPC gate error 42501; both
      admins read/write, history never rewritable (UPDATE/DELETE affect 0
      rows); service role limited to its documented surface.
- [x] EXECUTE grants exactly per SECURITY_DESIGN §5 (`create`/`adjust` →
      `authenticated` only; `get_product_stock` → `service_role` only) and all
      functions are `SECURITY INVOKER` with `search_path = ''`.
- [x] Concurrency: two sessions racing the same batch — the second waits on
      the `FOR UPDATE` lock, then fails with "insufficient stock"; exactly one
      movement and one audit row result (no double-spend).
- [x] M3 leakage absent: no `inventory_reservations`, no `order_id`/FK/index,
      no `orders`, no `sale` rows, no timing expressions (`interval '15/20'`),
      no seeds; `admin_id` always written (OQ-9 stays open).
- [x] `get_product_stock` returns `available = remaining`, `reserved = 0`
      (placeholder until M3) and never exposes `production_date`.
- [x] Cross-table invariant sweep: signed movement sum per batch =
      `remaining_quantity` for every batch.

npm suite (Phase 2 / M2): `npm test` 36/36 passed (3 files: 20 behavioral +
16 static contract) · `npm run lint` exit 0 · `npm run build` success
(`/`, `/admin` static) · `npx tsc --noEmit` exit 0 (run after build).

Explicitly **not** verified locally (requires real Supabase infrastructure):
PostgREST exposure of the new RPCs and `auth.uid()` from real JWTs. The M2
branch did not apply migration 002; current confirmed status is all migrations
applied in Staging and Production.

Validation (Phase 3 / M3 — executed locally, 2026-11-19):

Migration 003 was validated the same way as M1/M2: applied on top of 001 + 002
to a **throwaway local PostgreSQL 17 cluster** (Supabase stub, ephemeral
loopback port, torn down afterwards) via
`src/infrastructure/database/local-postgres.ts`:

- [x] Migrations 001 + 002 + 003 apply cleanly, each in a single transaction
      (`psql -1 -v ON_ERROR_STOP=1` → exit 0).
- [x] All five M3 tables: RLS enabled **and** forced; exactly 6 policies (5
      admin ALL via `(select private.is_admin())` + the documented anon SELECT
      on `exchange_rates` only — no anon policy on orders/order_items/
      reservations/cancellation_requests).
- [x] Checkout: server-side recompute (prices from `products`, fee from
      `delivery_zones`, `requires_quote` zones snapshot a NULL fee), line
      snapshots, 64-hex token returned once with only `sha256(token)` stored,
      `bcv_rate_*`/`total_ves`/`rounding_rule` NULL (OQ-4/OQ-5 at that point;
      now filled by migration 007, Phase 5b).
- [x] Atomicity: invalid input, unknown/inactive product, unknown zone and
      insufficient stock all roll back with no order, no items, no
      reservations (named SQLSTATEs: 22023 / P0002 / P0001).
- [x] FIFO allocation across batches (`production_date`, `id`) with the
      documented `available = remaining − active&unlapsed reservations` rule;
      `get_product_stock` now subtracts reservations (M2 placeholder replaced
      through the documented §11 `create or replace` path).
- [x] Lifecycle: initial `expires_at = initial_expires_at = created_at + 20
      min` (CHECK-enforced); `hold` counts receipt #1 (0 → 1) → `expires_at =
      NULL` (never lapses); rejection #1 opens the ONE 20-min window once
      (repeat call re-uses the same deadline — never extended) and **never**
      releases; receipt #2 (1 → 2) is held again; rejection #2 atomically
      cancels the order and releases every active reservation (`closed_at`
      set, availability restored once, zero movements, no physical-stock
      change) and is idempotent on repeats; quote-pending deliveries are
      created held and survive lazy expiry; lazy
      `release_expired_reservations` flips lapsed rows + pending orders to
      `expired` with no stock movement; `consume` → `sale` movement (negative,
      `order_id` set, `admin_id` NULL) + `remaining_quantity` decrement;
      `release` frees availability without touching physical stock.
- [x] Two-receipt cap: `receipt_attempts` starts at 0, is NOT NULL and
      CHECK-constrained 0..2; a third submission (forced attempts = 2, direct
      SQL attempt = 3 blocked by the named CHECK) raises P0001 before any write;
      a repeat hold on an already-held order consumes no attempt.
- [x] Idempotency and invalid transitions: repeat consume/release/hold/window
      are safe no-ops or documented re-assertions; rejecting a receipt that was
      never submitted (attempts = 0) raises P0001; hold after auto-cancel is a
      state violation; consume-after-release, release-after-consume,
      hold/window on a closed order, unknown order (P0002) and null arguments
      (22023) all rejected — verified via the SQLSTATE captured inside
      PL/pgSQL.
- [x] Concurrency: four parallel checkouts of 3 units against 5 — exactly one
      succeeds (3 reserved, 2 free, no oversell); two parallel consumes of the
      same order — one deducts once, the other returns the idempotent 0 (one
      movement only); two parallel final rejections — exactly one cancels and
      releases (returns 1), the other returns 0 (no double release, no
      movement).
- [x] Tracking: PII-free projection (no name/phone/address/token), wrong
      tokens return NULL, stored hash equals `sha256(token)` and never the
      token; cancellation requests are pending/source=`tracking`/trimmed and
      visible through tracking; duplicates → 23505, unknown token → P0002.
- [x] RLS/grant boundaries: anon and authenticated non-admin read 0 rows and
      fail every write with an RLS error; admin reads all rows and the
      `updated_at` trigger fires; `exchange_rates` is anon-readable but
      admin-writable; all 8 RPCs have EXECUTE for `service_role` only (0 for
      `anon`/`authenticated`, enforced even for administrators) and every
      function is `SECURITY INVOKER` with `search_path = ''`.
- [x] Schema objects verified (`pg_constraint`, `pg_indexes`, `pg_trigger`,
      `information_schema`): 21 named constraints (incl.
      `orders_receipt_attempts_check`), 15 indexes (incl. 3 partial
      + the partial unique pending-cancellation index),
      `inventory_movements.order_id` column with `ON DELETE SET NULL` FK and
      index, `orders_updated_at` trigger, `receipt_attempts` `NO|0`.
- [x] Static contract (`orders-contract.test.ts`): exact table/policy/function
     /grant/index scope, no M4+ leakage (no payment/receipt tables, uploads or
      verification; `receipt_attempts` is the only receipt identifier),
      only 20-minute intervals present, migration order 001 → 002 → 003.
- [x] SQL audit: all state changes stay inside the RPCs' single transaction;
      locks always taken reservations → orders (never the reverse), so
      submissions/rejections/consumptions/cleanups serialise; RLS, policies and
      EXECUTE grants unchanged from the original M3 scope; no sale movement or
      physical-stock write on rejection or release; no remote apply by that
      branch (all migrations are now applied in Staging and Production).

npm suite (Phase 3 / M3, incl. the in-place correction): `npm test` 73/73
passed at that point (5 files: 26 M3 behavioral + 11 M3 static contract +
36 M1/M2; **109/109 after the Phase 4 / M4 tests**) · `npm run lint` exit 0 ·
`npm run build` success (`/`, `/admin` static) · `npx tsc --noEmit` exit 0
(before and after build).

Explicitly **not** verified locally (requires real Supabase infrastructure):
PostgREST exposure of the new RPCs and `auth.uid()` from real JWTs. The M3
branch did not apply migration 003; migration 001/002 files were untouched and
nothing was committed by that branch. Current confirmed status is all migrations
applied in Staging and Production.

Validation (Phase 4 / M4 — OQ-17, executed locally, 2026-11-20):

Migration 004 was validated on a throwaway local PostgreSQL cluster using the
same Supabase stub as M1/M2/M3; `npm test`, `npm run lint`, `npx tsc --noEmit`
and `npm run build` all passed locally.

- [x] Migration `004_quote_acceptance.sql` applies cleanly on top of 001–003;
      migrations 001–003 are untouched and no commit/push was made.
- [x] New nullable columns `orders.quote_accepted_at` and
      `inventory_reservations.quote_acceptance_expires_at`; the four-case
      `expires_at` CHECK (held NULL → correction window → quote-acceptance
      window → immutable `initial_expires_at`) verified. `initial_expires_at`
      keeps its historical `created_at + 20 min` value and is never re-armed or
      rewritten.
- [x] `accept_quote_fee` / `accept_quote_fee_for_tracking`: reservations →
      orders locking, token hash resolution on the server, pending quote-only
      guards, idempotent replay, no revival of closed reservations, and one
      PII-free `order.quote_accept` audit row in the same transaction; both RPCs
      are service-role-only, `SECURITY INVOKER` with pinned `search_path`.
- [x] `get_order_for_tracking` exposes `quote_accepted_at`,
      `quote_acceptance_expires_at` and `quote_acceptance_available` with no PII;
      the server action validates a 64-hex token and calls only the RPC.
- [x] `npm test` — **109/109 passed** (36 new tests vs. the 73-test M3 suite) ·
      `npm run lint` exit 0 · `npx tsc --noEmit` exit 0 · `npm run build` success.

Explicitly **not** done in Phase 4: the branch did not apply migration 004;
payment/receipt/tracking **UI** was not part of that work (the payments and
receipt-storage **backend** is now migration 006). Current confirmed status is
migrations 001–015 applied in Staging and Production (016 is local-only).
Deployment remains pending. OQ-16 notifications/scheduler are implemented
separately in Phase 6.

**Phase 6 / OQ-16 local validation (final):** `npm test`: **143/143 passed**
(34 new static/behavioral/worker tests vs. the 109-test Phase 4 suite) ·
`npm run lint` exit 0 (only two pre-existing OQ-17 warnings) ·
`npx tsc --noEmit` exit 0 · `npm run build` success. Migrations are applied in
Staging and Production; deployment remains pending.

Validation (Phase 5 / Payments Module — migration 006, local validation):

- [x] Migration 006 applies additively on top of 001–005 on a **disposable local
      PostgreSQL cluster**; migrations 001–005 are untouched. Behaviorally
      validated locally; validation details are in the final implementation
      report. Migration 006 is applied in Staging and Production; deployment
      remains pending.
- [x] Tables/columns: `payments`, `payment_refunds`,
      `receipt_submissions.payment_id`, indexes (including partial unique keys
      for one pending submission per order and per payment), RLS/forces/grants,
      private `payment-receipts` bucket with admin SELECT only and no client
      write policies, audit integration and service-role RPCs.
- [x] Backend flows covered: guest digital registration with private receipt
      upload, admin cash registration against an existing online order, admin
      approve/reject, offline POS cash sale, append-only refund recording and
      per-currency summary. Migration 006 added no UI; M5 adds local admin forms.
- [x] Boundaries verified locally: declared per-currency amounts only (no
      cross-currency sum, conversion, "fully paid" decision or auto-fulfillment);
      verification separate from fulfillment; admin id session-derived and
      rechecked by `private.require_active_admin` in every mutating RPC; no RPC
      reads `auth.uid()`; idempotency keys, row locks, deterministic lock order
      and advisory locks for POS/refund; public errors do not leak SQL details.
- [x] Open after this work: Binance identifier/modality details and the
      cash-on-delivery policy. OQ-7 was resolved by migration 006 itself (SPEC
      §12 requires the field, not the value domain; non-empty free text, no
      value-domain CHECK invented). OQ-11 was resolved later by confirmed
      decision #36 (anonymous in-person POS sales; no schema change). OQ-12 was
      later fully resolved by #37/#38 (token-only receipt re-view implemented
      with all receipts, 300-second URLs and approved/rejected eligibility).
      OQ-4 and OQ-5 were resolved later in Phase 5b (migration 007). No exact
      counts are recorded here; see the final implementation report.

Validation (Phase 5b / OQ-4 + OQ-5 — migration 007, local validation):

- [x] Migration 007 applies additively on top of 001–006 on a **disposable local
      PostgreSQL cluster**; migrations 001–006 are untouched and 006 remains the
      local validation baseline. Migration 007 is applied in Staging and
      Production; deployment remains pending.
- [x] Schema: `exchange_rates.is_active`, `registered_by`, `supersedes_id`,
      `note`, `idempotency_key`, the source/note checks, the unique idempotency
      key, the active-rate lookup index and the `orders.rounding_rule` domain
      check; no new tables and no seeds. RLS/forced RLS unchanged.
- [x] Rate administration: manual registration with positive/≤ 4-decimal rate,
      non-empty source, session-derived active admin, idempotency key and audit
      rows; correction deactivates the replaced row only after a successful
      insert; standalone deactivation is idempotent; invalid admin/rate/source
      rejected at the database boundary.
- [x] Rate reads: latest **active** rate at/before an instant with source,
      `observed_at`, `age_seconds` and `is_stale`; historical as-of lookups;
      explicit null when none exists — no invented fallback.
- [x] Snapshots: guest (hashed tracking token) and admin wrappers lock the order,
      store the exact rate and its own `observed_at`, never overwrite an existing
      snapshot and audit only administrative applies; concurrent applies are
      serialised; no active rate / invalid token / closed order fail explicitly.
- [x] OQ-5: `round_half_up` applied once to the final VES total (boundary case
      374.125 → 374.13 verified), recorded as `orders.rounding_rule`; no
      per-item rounding, no cross-currency sum, no "fully paid" rule, no
      automatic fulfillment; declared payment amounts keep 2 decimals.
- [x] Least privilege: all mutating RPCs and the private snapshot helper grant
      EXECUTE only to `service_role`; rate reads stay public; every function is
      `SECURITY INVOKER` with `search_path = ''` and no RPC uses `auth.uid()`;
      Spanish-facing errors never leak SQL details.
- [x] Backend server actions (`src/features/exchange-rates/`) with Zod
      validation and mocked tests; no UI was added.
- [x] **Focused integration audit fixes (migration 007):** canonical
      `create_online_order_with_bcv` calls unchanged `create_online_order` and
      snapshots the DB-resolved active rate in the same transaction; no rate
      means a NULL-field USD-only order; snapshot failure rolls back the order
      and reservations. Snapshots are immutable through guest/admin legacy
      wrappers and direct privileged updates. Pago Móvil requires a complete
      snapshot via a database trigger on every payment entry point; USD/USDT
      unaffected. Concurrent creation/rate-change and all boundary cases covered
      by behavioral tests. Stale-rate maximum age documented as unresolved.
- [x] Validated locally; final exact counts are in the implementation report.

Then, per roadmap phase:

- [x] Generate TypeScript database types and add the `Database` generic to the
      three Supabase clients (after M1). Local generation uses
      `node scripts/generate-database-types.mjs` over all nine migrations; all
      three clients use the generated-derived `Database` with a narrow five-RPC
      decimal/null adapter.
- [x] Public catalog pages (list + detail) fed from the database; public
      `product-images` bucket.
- [ ] Supabase Auth for the two administrators; protected `/admin` shell
      (server-side check against `administrators`).
- [x] Admin product CRUD (+ `audit_log` entries). Implemented locally on `features/admin-product-crud`: session-gated `/admin/productos` with create/edit/activate-deactivate, product image upload/remove/reorder in the public `product-images` bucket, and one self-attributed `audit_log` row per successful mutation via the session client (no service-role, no migration/RLS change). D1 hard delete out of scope; D2 slug editable and validated with duplicate 23505 mapped to Spanish error; D3 audit failure after mutation returns the truthful Spanish error; D4 reorder is bounded to one product with sequential updates and verification read; D5 no E2E because B2/B3 block admin auth and seed.
- [ ] Catalog/product seed once B3 resolves.
- [x] **Phase 4 (OQ-17):** quote-acceptance transition implemented in migration
      004: one fixed 20-minute acceptance window in
      `quote_acceptance_expires_at`, `initial_expires_at` immutable, no
      admin-retry extension, no impact on the SLA or correction window (details
      in the M4 entry above). Migration 004 is applied in Staging and Production.
- [x] **Phase 6 (OQ-16):** migration 005 + `supabase/worker/sla-worker.mjs`
      implement deduplicated in-app SLA notifications for every active
      administrator (24 h + 15 min repeats until approve/reject); no automatic
      cancel or inventory release; narrow worker authorized by DECISIONS #1's
      amendment. Validated locally; migration applied in Staging and Production;
      deployment remains pending.
- [x] **Phase 4/5 (Payments Module):** migration 006 implements the payments
      and verification backend described above (four method/currency pairs,
      per-currency summary, POS cash and refund RPCs, private receipts).
      Migration 006 is applied in Staging and Production; the admin POS/refund UI
      is implemented locally in `/admin` with fail-closed session gating.
      Deployment remains pending.
- [x] **Phase 5b (OQ-4 / OQ-5):** migration 007 adds manual BCV rate history and
      administration, rate lookups with age, atomic per-order snapshots via the
      unchanged `create_online_order`, the `round_half_up` final-total rule,
      Pago Móvil snapshot enforcement and snapshot immutability, with server
      actions and local tests. Migration 007 is applied in Staging and Production;
      no UI was added and deployment remains pending.
- [x] **Phase 6 (Realtime publication):** migration 008 adds `orders`,
      `payments` and `cancellation_requests` to `supabase_realtime` idempotently;
      force-RLS, admin-only policies, grants and default replica identity are
      untouched, so Realtime exposes no row a role cannot already read.
      Validated locally (static + behavioral 001–008); no frontend, worker or
      other code change. Migration 008 is applied in Staging and Production.
- [x] **Phase 6 (OQ-8):** migration 009 defines the `store_settings.business_hours`
      schedule contract (America/Caracas, weekly attention/pickup, closed days,
      multiple intervals) with a CHECK constraint and admin-only Zod action;
      no new table/seed, no RLS/grant change, no order/payment coupling.
      Validated locally (static + behavioral 001–009 + server actions).

## Database types (Phase 1)

Validation: `npm test` passed 28 files and 316 tests; `npm run lint` passed
with 0 errors and 2 pre-existing warnings; `npm run build` passed; `npm run
typecheck` exited 0 with no diagnostics; `npm run validate:autopilot` passed
235 checks; `git diff --check` passed. The generator builds `database.types.ts`
from all nine local migrations on a disposable plain PostgreSQL 17 cluster,
with no Docker or remote project. All three clients use the generated-derived
`Database`, and a five-RPC `Args` adapter keeps decimal-string money and
explicit nulls in the validated wire contract.

## Public catalog delivery (Phase 1)

- Branch: `features/public-catalog-pages`
- Routes `src/app/(storefront)/page.tsx` and
  `src/app/(storefront)/productos/[slug]/page.tsx` render active products from
  `products` and `product_images` through `createSupabaseServerClient()`. Images
  use public URLs from the existing `product-images` Storage bucket. The work
  adds no seed data, migration, RLS or Storage policy change, auth, admin, cart,
  checkout, dependency or `Database` generic, and makes no remote Supabase
  access.
- `src/features/catalog/` owns the Zod row and product schemas, the narrow
  injected `CatalogClient`, active-only queries with deterministic `id` order,
  one batched image query with `position, id` order, stable Spanish error
  messages and the feature-owned list/detail components.
- Both pages render static shells with request-bound data and dynamic params in
  `<Suspense>`. Unknown or inactive slugs call `notFound()` inside the streamed
  boundary and show a Spanish not-found view with a link to `/`. Next.js 16 keeps
  HTTP status 200 and emits `<meta name="robots" content="noindex">` for that
  response. A literal 404 requires `generateStaticParams` and data access before
  streaming, which needs real catalog data at build time and is out of scope.
- `next.config.ts` image allowlist: exactly one bounded HTTPS pattern for
  `*.supabase.co` on `/storage/v1/object/public/**` (no port or query string).
  The single-subdomain wildcard is intentional so switching Supabase projects
  needs no code or config change (see the Supabase Storage image host
  configuration section below).

Validation (public catalog): `npm test` passed 27 files and 299 tests. The focused
catalog suite passed 1 file and 8 tests. `npm run lint` reported 0 errors and
2 pre-existing warnings in
`src/infrastructure/database/quote-acceptance-migration.test.ts`; no catalog
warnings. `npm run build` succeeded, with `/` and `/productos/[slug]` reported
as Partial Prerender. `npm run typecheck` exited 0 with no diagnostics.
`git diff --check` exited 0; Git reported only a cosmetic LF-to-CRLF notice.
File hygiene showed 11 scoped files with no migration, env file, lockfile,
generated artifact, secret or unrelated change. Independent review passed all
five repair checks with no new defects. The security review found no confirmed
findings.

Later phases: see `docs/ROADMAP.md` (inventory → checkout/orders → payments →
admin panel/POS → realtime/communication/settings).

---

## Developer automation: reusable autonomous OpenCode workflow (complete)

Objective:
`features/autonomous-opencode-workflow` (one branch/PR, no bakery roadmap task).

- [x] Inspected the installed environment before changing anything: active
      harness is OpenCode V2 2.3.2; the standalone `opencode-ai@1.17.15` CLI on
      `PATH` is stale and rejects the V2 global config. Definitions use native
      V2 fields verified against `https://opencode.ai/config.json`.
- [x] Verified Git/GitHub state: OQ-12 PR #9 merged into `main` before starting;
      clean `main`; single verified remote
      `https://github.com/IngJabc/pasteleria-gabi.git` (user-owned canonical,
      `fork: false`, no separate fork); `main` fast-forwarded; feature branch
      created from that base.
- [x] Added `opencode.jsonc` with `default_agent: project-orchestrator`, ordered
      V2 safety denials and hard `tool.use` policies for push-to-`main`, force
      pushes, branch deletion, PR merge/approval, hard reset/clean/stash/restore
      and remote Supabase push/reset (including `npx`/`npm exec` forms). No agent
      definition re-enables a denied command.
- [x] Added `/autopilot` in `.opencode/commands/autopilot.md` selecting
      `project-orchestrator` and enforcing one objective with a human merge
      checkpoint.
- [x] Added primary `project-orchestrator` plus six specialized subagents:
      planner, implementer, reviewer, QA, security and docs. Delivery actions
      are restricted to the orchestrator; review/QA/security/planner are
      read-only and docs is documentation-only.
- [x] Added persistent, recoverable state convention
      (`.opencode/autopilot-state.json`, runtime-owned and gitignored) with a
      tracked `.opencode/autopilot-state.example.json`, Git/GitHub/docs as the
      source of truth, and simulated recovery checks.
- [x] Discovered all 22 installed skills (19 global SKILL.md files plus 3
      built-ins) and catalogued them in `docs/skills-catalog.md` without copying
      full skill instructions. UI work routes to `ui-ux-pro-max` first.
- [x] Documented operation, permissions, recovery, checkpoints, troubleshooting
      and known limitations in `docs/AUTONOMOUS_WORKFLOW.md`; linked both docs
      from `README.md`.
- [x] Added `scripts/validate-autopilot.mjs` and `npm run validate:autopilot` to
      recheck definitions, hard policies, skill discovery, state recovery,
      fork/remote facts and Git safety without pushing or merging.
- [x] Validated definitions, skill discovery, task-selection and Git-safety
      matrices non-destructively; ran the repository test/lint/typecheck/build
      suite and reviewed the complete diff.
- [x] No bakery roadmap task was implemented; no migration, storage policy,
      remote SQL, deployment, secret change, PR merge or push to `main`.

Delivery record:

- Feature branch: `features/autonomous-opencode-workflow`
- Implementation commit: `ff2f9840f83c58b90c48873f2e04543df557272b`
- Pull request: [PR #10](https://github.com/IngJabc/pasteleria-gabi/pull/10)
- PR state: closed, merged by `IngJabc` at `2026-11-21T05:13:59Z`
- Merge commit on `main`: `ca4357163c954afeea1e0fe288232f3936d7f4db`

Validation (autonomous workflow): `npm run validate:autopilot` (235 passed,
0 failed), `npm test` (26 files, 291 tests passed on the serial run),
`npm run lint` (0 errors, 2 pre-existing warnings), `npm run typecheck` (passed)
and `npm run build` (passed). Independent final audit: PASS with no remaining
findings. One pre-existing 15-minute-bucket concurrency test failed once during
a parallel run; its focused and full serial reruns passed. `git diff --check`
was clean.


---

## M9 — Public product reviews (in progress, local)

Branch: `features/product-reviews` (from `24f52fa`). No commit/push/merge/remote migration/deploy performed.

- [x] Added additive migration `014_product_reviews.sql`: reviews/aggregates/rate-limit ledger, RLS/force RLS, public published-read/admin moderation policies, `submit_product_review` (service_role execute, server-validated token/order verification, one verified review/product/order DB unique index), `set_product_review_hidden` admin RPC with audit log, aggregate trigger, tracking projection adds `product_id`, additive Realtime publication. The branch did not apply migrations; migration 014 is applied in Staging and Production.
- [x] Storefront: public review form (optional name, required product/rating/comment), homepage section/footer link, product detail/card ratings and published reviews, completed/delivered tracking verified-review entry point. Published non-hidden only; aggregates exclude hidden.
- [x] Admin `/admin/resenas`: filters, verified badge, hide/restore via session-gated server action + RPC audit log.
- [x] Realtime: client subscriptions with cleanup/refresh reconciliation; RLS remains authorization boundary. Bayesian ranking `C=4.0, m=5`; no fabricated ratings.
- [x] Tests/docs: ranking/schema unit tests, migration 014 contract test, migration filename contract updates. `lint`, `typecheck`, `build`, full `vitest`, `validate:autopilot` passed.

Blocked/not claimed: PR creation needs an authenticated `gh` alternative;
production Realtime validation remains pending. The migration 014 prerequisite
is complete.

## Frontend UX/UI — Storefront implementation (in progress, local)

Branch: `features/frontend-ux-ui` (from `4f3849ac80adf7435a7c7aa2865c54ddfe4313bf`, PR #15 merge). No commit, push, merge, remote migration, deployment, or secret change performed.

- [x] Inspected repository, routes, backend capabilities, and read all 19 provided PNG references (Design System + 9 desktop + 9 mobile storefront screens). No admin design references were provided; admin UI redesign is blocked pending admin PNGs.
- [x] Extracted sampled design-system starting tokens from the supplied Design System PNG and documented them in `src/app/globals.css` (brand identity “Dulce Atelier”, Nunito + DM Sans, color/spacing/radius/shadow/focus/reduced-motion rules). Values are sampled starting points; uncertain visual details should be confirmed against final design assets.
- [x] Implemented shared storefront UI primitives and layout: `src/components/ui/ui.tsx`, `src/components/ui/icons.tsx`, `src/components/layout/*`, and `src/app/(storefront)/layout.tsx` with `CartProvider`.
- [x] Implemented local cart state in `src/features/cart/cart-context.tsx` using `localStorage` + `useSyncExternalStore`. Cart stores product identity/quantity only; it has no price or inventory authority. Server paths revalidate prices, stock, and order creation through existing backend capabilities.
- [x] Implemented storefront routes/screens faithful to supplied references where data/capabilities exist: `/`, `/productos`, `/productos/[slug]`, `/carrito`, `/checkout/entrega`, `/checkout/pago`, `/seguimiento`, `/seguimiento/[token]`.
- [x] Wired storefront to existing backend capabilities without mock substitutions: public catalog queries, `get_product_stock` via service-role read path, active delivery zones/store settings, `create_online_order_with_bcv`, `registerDigitalPaymentWithReceipt`, `getPaymentSummaryForTracking`, `getCurrentBcvRate`, `acceptQuoteFeeForTracking`, `request_order_cancellation`, and token-authorized receipt review.
- [x] Checkout/payment security boundary: tracking token is stored only in an `httpOnly` short-lived cookie during payment handoff and never exposed in URL or client-readable field. Successful payment clears the cookie and redirects to the private tracking link.
- [x] Catalog category tabs are rendered as designed; non-“Todas” tabs show an honest empty state because the schema has no category field. No category schema/business data was invented.
- [x] `trackedOrderSchema` was extended with optional quote fields already exposed by `get_order_for_tracking`; compatibility preserved. `create_online_order_with_bcv` has a narrow `as unknown as ...` cast only at the RPC boundary because generated DB types model nullable pickup/instructions fields as non-null; SQL/runtime behavior accepts nulls. No migration/remote DB change.

Blocked / not invented:

- [ ] **Admin interface redesign/implementation** — blocked at that point pending admin PNG design references from the user. Existing admin behavior remains intact. **Later status:** the 10 admin PNG references were received and the admin UI was implemented locally on the same branch; see the Admin UX/UI section below.
- [ ] **B2** — administrator emails/Auth provisioning remains an external business dependency; no admin accounts/credentials invented.
- [ ] **B3** — final catalog/seed/photographs/business content remain external dependencies; realistic empty states used where unavailable.

Validation (local, 2026-11-22):

- `npm.cmd run typecheck` — PASS.
- `npm.cmd run lint` — PASS (0 errors, 2 pre-existing warnings in `src/infrastructure/database/quote-acceptance-migration.test.ts`).
- `npm.cmd run build` — PASS (Next 16.4.6 Turbopack; routes compiled/prerendered as expected).
- `npm.cmd run test` — PASS (29 files, 331 tests).

Protected files preserved unchanged (not staged/committed): `package.json`, `package-lock.json`, `supabase/.temp/cli-latest`, `supabase/.gitignore`, `supabase/config.toml`.

---

## Frontend UX/UI — Admin implementation (in progress, local)

Branch: `features/frontend-ux-ui` (from `4f3849ac80adf7435a7c7aa2865c54ddfe4313bf`, PR #15 merge; `origin/main` unchanged). The work remains UNCOMMITTED. No commit, push, merge, remote migration, deployment, secret change or PR was made.

- [x] Received 10 unique admin PNG mockups (delivered twice) and treated them as the visual source of truth: sidebar "dulce atelier" with 10 nav items, topbar "EL ATELIER / ADMIN" with alerts pill and neutral user chip, cream rounded content panel, pastel stat cards, white surfaces, status chips, semantic tables, receipt/dropzone-styled forms and a neutral footer. The blocker that held the admin phase is cleared.
- [x] Did not hardcode fictional mockup values (María R., DA-1042, Bs. 50,00, bank details, "3 alertas nuevas", product names/prices). Real backend data and honest unavailable/empty states are used instead. The topbar alerts count comes from real `admin_notifications` rows through `getUnreadAdminNotificationCount()` and is omitted when unavailable or zero.
- [x] Implemented 11 admin routes: `/admin` (Resumen dashboard), `/admin/pedidos`, `/admin/pedidos/[id]`, `/admin/pedidos/detalle` (sidebar helper: "select an order"), `/admin/comprobantes`, `/admin/pagos/externo`, `/admin/productos` (existing CRUD restyled), `/admin/inventario`, `/admin/punto-de-venta`, `/admin/cancelaciones` and `/admin/configuracion`.
- [x] Added a shared admin foundation: `src/components/admin/admin-shell.tsx` (`AdminShell`, `AdminAccessMessage`, `AdminFooterNote`), `admin-sidebar.tsx` (client nav with `usePathname`, `aria-current`, one nav landmark), `admin-ui.tsx` (`AdminPageHeader`, `AdminStatCard`, `AdminSurface`, `AdminBanner`, `AdminStatusChip`, `AdminEmptyState`, `AdminTable`, `AdminSectionTitle`), `src/app/(admin)/admin/layout.tsx` (fail-closed gate, `instant = false`, `noindex`, real alert count), additive `admin-*` CSS in `src/app/globals.css` and 14 admin SVG icons in `src/components/ui/icons.tsx`.
- [x] Added a server data layer in `src/features/admin/`: `format.ts`, `overview.ts`, `orders.ts`, `notifications.ts`, `cancellations.ts`, `receipts.ts`, `inventory.ts`, `settings-read.ts` and `refunds-read.ts`. Every helper gates with `requireActiveAdminId()`; it uses the session client for RLS tables and the service-role client only for `get_product_stock`, returns graceful `unavailable` results with fixed Spanish messages and never exposes raw database errors.
- [x] Added client components: `src/features/admin/components/payments/` (`receipt-decision`, `external-payment-form`, `payment-display`, with tests) and `src/features/admin/components/ops/` (`inventory-actions`, `business-hours`, with a test).
- [x] Wired real backend capabilities: receipt approve/reject reuses `reviewPayment`; external cash payment reuses `registerCashPayment`; inventory create/adjust wraps the existing `create_inventory_batch`/`adjust_inventory` RPCs through the session client with no admin id from the client; POS reuses `registerPosCashSale`; refunds reuse `recordPaymentRefund`; products reuse existing CRUD actions; settings reads real zones/settings/BCV. Receipt images use 300-second server-minted signed URLs (`RECEIPT_REVIEW_URL_LIFETIME_SECONDS`); the receipt path never crosses to the client.
- [x] Used honest unavailable states, with no fake or mock data: admin orders list, dashboard KPI reads, receipt pending queue read, admin cancellation approval (no RPC/business rule), Binance/external digital payments with receipt in admin, combined POS payments, delivery-zone CRUD, payment-method toggles, reserve policy, admin-team CRUD, settings editing and notification mark-as-read (wired but not exposed as a control). Inventory reservation expiry dates are unavailable in the read model.
- [x] Security review found no confirmed findings: gate on every helper, correct RLS/service-role split, receipt path validation that prevents traversal and bucket switching, 300-second signed URLs, no PII/error leakage, bounded inputs, no fabricated alert count, fail-closed layout, no hardcoded fictional data and no cross-request mutable state. One cosmetic issue (a VES refund shown with `$`) was fixed by formatting non-USD refunds with the currency code.

Blocked / not invented:

- [ ] **B2** — administrator emails/Auth provisioning remains an external business dependency; no admin accounts/credentials invented.
- [ ] **B3** — final catalog/seed/photographs/business content remain external dependencies; realistic empty states used where unavailable.

Scope note: at that time all repository migrations, including 014 and 015, were
applied in Staging and Production; the later local-only migration 016 is the
exception and has not been applied remotely. Admin reads still show honest
unavailable states where runtime or business data is missing. No Render
deployment was performed.

Validation (local, 2026-11-22, run by the orchestrator after the final edits):

- `npm.cmd run typecheck` — PASS.
- `npm.cmd run lint` — PASS (0 errors, 2 pre-existing warnings in `src/infrastructure/database/quote-acceptance-migration.test.ts`).
- `npm.cmd run build` — PASS (Next 16.4.6 Turbopack, 22 pages; 11 admin routes dynamic).
- `npm.cmd run test` — PASS (32 files, 341 tests; previously 29 files / 331 tests, so +3 files / +10 tests).
- `git diff --check` — clean (only cosmetic LF to CRLF notices).

No commit, push, merge or PR was created for this phase.

---

## BCV automatic exchange-rate synchronization (audit/hardening completed, local)

Branch: `features/bcv-exchange-rate` (base `e13fafb`, `origin/main`). No commit, push, PR, merge, remote migration, deployment, or secret change performed. Protected unrelated dirty files preserved: `package.json`, `package-lock.json`, `src/features/payments/components/checkout-payment-form.tsx`, `supabase/.temp/*`, `supabase/.gitignore`, `supabase/config.toml`, `tmp_validate.cjs`.

### Implementation (local, additive)
- [x] Additive migration `015_bcv_sync_attempts.sql`: `bcv_sync_attempts` status/history table, slot-scoped attempt idempotency key, sanitized error fields, RLS/force RLS, admin SELECT policy, `authenticated` select, `service_role` select/insert only. No client writes.
- [x] Narrow `register_bcv_rate` replacement in 015: service_role-only automatic registration allowed only when `p_admin_id IS NULL`, source is `automatic:%`, and `p_supersedes_id IS NULL`; manual/admin path still requires active admin via `private.require_active_admin`. Grants remain service_role execute only. No migration 007 edit.
- [x] Independent worker `supabase/worker/bcv-rate-worker.mjs`: Mon–Fri 09:00/13:00 `America/Caracas` (UTC-4, no host-TZ dependence), no 30-min polling, no overlap, graceful shutdown, timeout, defensive validation, sanitized logs, no OQ-16 coupling, no last-valid-rate replacement on failure.
- [x] Admin visibility: active rate, manual/automatic source, effective date, last successful retrieval, last attempt/status/error, history. Manual `BcvRateForm` preserved.

### Audit fixes (this pass)
- [x] **Duplicate rates across slots**: separated keys — slot-scoped attempt idempotency (`buildAttemptIdempotencyKey`) records every attempt independently; rate-registration idempotency (`buildRateIdempotencyKey = bcv-rate:<source>:<effectiveDate>:<rate>`) prevents duplicate `exchange_rates` history rows for same effective date+rate seen in different slots. Regression tests added.
- [x] **Failure consistency**: if RPC rate registration succeeds but sync-attempt persistence fails, worker returns `attempt_persist_failed`, logs loudly, does not re-register/deactivate; next run protected by rate idempotency. Regression test added.
- [x] **DB security hardening**: automatic null-admin registration restricted to `automatic:%` sources and cannot supersede rates; non-service-role null-admin still rejected by `private.require_active_admin`. Manual admin path unchanged.
- [x] **Manual rate coexistence**: when `register_bcv_rate` returns `idempotent: true` and the existing rate was manually registered (source ≠ `automatic:`), worker records a `manual_overridden` attempt instead of treating it as a simple idempotent re-registration. This preserves manual rates and prevents automatic updates from corrupting manual rate state or order snapshots. Regression test added.
- [x] **Timezone/restart deep audit**: Caracas schedule uses fixed UTC-4 conversion and weekday boundaries; existing tests cover boundaries. Additional restart/host-TZ-independence review still needed before final signoff.

### Validation (actual)
- [x] `npx vitest run src/infrastructure/database/bcv-rate-worker.test.ts` — PASS (11 tests).
- [x] `npx vitest run src/infrastructure/database/bcv-sync-contract.test.ts src/infrastructure/database/bcv-rate-worker.test.ts` — PASS (16 tests).
- [x] Targeted contract tests for touched BCV/migration contracts — PASS (9 files, 82 tests) during hardening.
- [x] `npm test` (full) — PASS (37 files, 372 tests).
- [x] `npm run typecheck` — PASS.
- [x] `npm run build` — PASS (Next.js 16.4.6 production build).
- [x] `npm run validate:autopilot` — PASS (235 checks; regex fix for `.env.example`).
- [x] `git diff --check` — PASS.

Migration status: `015_bcv_sync_attempts.sql` is applied in Staging and Production.
BCV migration prerequisites are complete. No deployment, secret or remote env
changes were made.

## BCV Render Free Web Service adaptation (local, uncommitted)

Branch: `features/bcv-render-web-service` (based on `main`, preserves unrelated dirty files). No commit, push, PR, merge, Render change, remote migration, deployment, or secret change performed.

### Implementation
- [x] Added lightweight `node:http` health server in `supabase/worker/bcv-rate-worker.mjs`. Binds `0.0.0.0`, listens on `process.env.PORT` when set, exposes `GET /healthz` (and `HEAD`) with minimal non-sensitive JSON `{status,service,uptime_seconds}`. No secrets/Supabase data/internal config exposed. HTTP requests never trigger exchange-rate updates.
- [x] Scheduler and health server run concurrently in same process. Existing Caracas scheduling, IANA timezone handling, idempotency keys, manual-overridden behavior, retry/failure behavior, log sanitization, and graceful shutdown preserved.
- [x] Shutdown closes the HTTP health server and existing worker resources cleanly; bounded shutdown timeout behavior retained.
- [x] Tests added in `src/infrastructure/database/bcv-rate-worker.test.ts`: `/healthz` response shape, no sensitive fields, no sync trigger on HTTP request, default bind `0.0.0.0`, graceful server close, worker shutdown closes health server. Existing BCV tests preserved.
- [x] Docs updated: `.env.example`, `TASKS.md`, `docs/ROADMAP.md`.

### Validation (actual)
- [x] `npx vitest run src/infrastructure/database/bcv-rate-worker.test.ts` — PASS (23 tests).
- [x] `npx vitest run src/infrastructure/database/bcv-sync-contract.test.ts src/infrastructure/database/bcv-rates-contract.test.ts src/infrastructure/database/validate-autopilot.test.ts` — PASS (3 files, 18 tests).
- [x] `npm run typecheck` — PASS.
- [ ] `npm run lint` — not run in this pass (pre-existing failures known; no lint-related source changes made).
- [ ] `npm run build` — not run in this pass (no Next.js app/runtime behavior changed).
- [ ] `npm run validate:autopilot` — not run in this pass.

Render Free Web Service commands from that branch (superseded by the unified
runtime above; use `node supabase/worker/runtime.mjs` on the existing
`pasteleria-bcv-worker` service):
- **Build command**: `npm ci`
- **Start command**: `node supabase/worker/bcv-rate-worker.mjs`
- **Health check path**: `/healthz` (Render provides `PORT`; service binds `0.0.0.0:$PORT`)

Limitations / caveats:
- Render Free instances sleep when idle; while asleep the process cannot run scheduled 09:00/13:00 Caracas slots and `/healthz` will be unavailable until wake. External uptime pings can reduce sleep but are operational, not guaranteed.
- Free instances may restart at any time; missed slots are intentionally **not** caught up/replayed (existing safe behavior). Next future Caracas slot is scheduled on restart.
- No Render resources were created/modified; env vars must be configured in Render dashboard (`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, optional BCV timeouts). Do not commit secrets.

---

## BCV admin rate display fix (local, uncommitted)

Branch: `fix/bcv-rate-admin-display` (from `9d5d23f3932077b96dfe6fb049d3b440ae8968a4`). No commit, push, PR, merge, remote migration, deployment or secret change performed.

Confirmed code-level cause of the discrepancy: the admin card renders `null` as
“Sin configurar”, and `getCurrentBcvRate()` reached that `null` only through the
service-role client. The sync-status card uses the working anon/session server
client. Migration 007 grants `get_bcv_rate` to `anon`, `authenticated` and
`service_role`, and DECISIONS #33 requires rate reads to stay public and
least-privilege. A stale or cross-project `SUPABASE_SERVICE_ROLE_KEY` in the web
runtime is the leading inferred trigger; it was not directly inspected because
secret values and Vercel access are out of scope. An absent key would make
`listBcvRates()` throw and fail the whole page, so it does not match the observed
partial failure. Rate history still uses the service-role client and remains a
separate diagnostic.

- [x] `getCurrentBcvRate()` now uses `createSupabaseServerClient()`, so the rate read uses the same Supabase project as the authenticated admin page and guest checkout.
- [x] `applyBcvRateForTracking()` remains service-role-only. RPC name, Zod validation, six mapped metadata fields, null handling and error mapping are unchanged.
- [x] Regression tests cover the complete automatic rate payload, service-role unavailability, RPC error, malformed payload and admin snapshot mapping. No `get_last_ves_per_usd()` fallback was added.
- [x] `docs/ARCHITECTURE.md` and `docs/ROADMAP.md` state that public least-privilege RPC reads use the server client.
- [x] Automated validation completed: focused BCV tests 9/9, full suite 402/402, `tsc --noEmit` clean, build successful, BCV files lint clean. Full `npm run lint` still has pre-existing errors in unrelated files (`image-modal.tsx`, `tmp_validate.cjs`, `quote-acceptance-migration.test.ts`) which are out of scope.
- [ ] Deploy to Staging, sign in as an active administrator, open `/admin/configuracion`, and confirm the registered rate, `observed_at`, source and stale chip match a read-only `select public.get_bcv_rate();`. Repeat in Production after deployment. No database mutation is required.

### BCV worker test interval mode (local, uncommitted)

Added an optional `BCV_SYNC_TEST_INTERVAL_MS` environment variable for local testing only. When set to a positive integer (milliseconds), the BCV sync worker sleeps that fixed interval between cycles instead of waiting for the next Caracas 09:00/13:00 slot. This lets a developer observe a full sync cycle without waiting until the next scheduled slot. Unset in Staging/Production keeps the production schedule unchanged.

- [x] `supabase/worker/bcv-rate-worker.mjs`: exported `parseTestIntervalMs()`; `createBcvSyncWorker()` accepts `testIntervalMs`; `loop()` uses `testIntervalMs ?? slot.delayMs` and logs both values plus `test_mode`; `main()` reads the env var.
- [x] `supabase/worker/runtime.mjs` (`npm run worker:unified`) reads `BCV_SYNC_TEST_INTERVAL_MS` and passes it to the BCV worker. An unset value keeps the Caracas 09:00/13:00 schedule unchanged.
- [x] `.env.example` documents the variable as testing only with a commented example (`120000` = 2 minutes).
- [x] Tests cover parsing edge cases, interval override in the standalone worker, runtime env parsing and runtime propagation to the BCV worker.
- [x] No change to production scheduling, idempotency, fetch/validation, SLA, payments, migrations, secrets or Render/Vercel config.

Local test procedure:
1. Set `BCV_SYNC_TEST_INTERVAL_MS=120000` in `.env.local` or pass it inline to `node --env-file=.env.local ...`.
2. Start the unified runtime with `npm run worker:unified`, or start the standalone worker with `node --env-file=.env.local supabase/worker/bcv-rate-worker.mjs`.
3. Wait ~2 minutes (or watch logs for `next_slot_scheduled` with `test_mode: true`).
4. Verify `bcv_sync_attempts` and the admin **Pagos y BCV** panel reflect the new attempt.
5. Remove the variable and restart the worker to restore the normal 09:00/13:00 schedule.

---

## Manual BCV rate registration diagnostics (local, uncommitted)

Branch: `fix/manual-bcv-rate-registration` (from `3f8f05574b4c81651371fb718d9ad4878075c31e`). No commit, push, PR, merge, remote migration, deployment, Production data access or environment/secret change performed.

The reported Production response can only come from the unmapped `bcvPublicError()`
fallback or a malformed RPC payload in `registerBcvRate()`. Automatic sync works
through a separate Render worker runtime, and rate display works through the
RLS-visible server client, so the remaining difference is the web runtime's
service-role call. `permission denied` (SQLSTATE 42501), a missing/stale function
(PGRST202) or an invalid service-role key reach the old code as the same generic
message; a duplicate `observed_at` unique violation does too.

- [x] `bcvPublicError()` now classifies service-role/PostgREST failures by SQLSTATE and stable message fragments, producing actionable Spanish text without leaking SQL, constraints or credentials.
- [x] `withAdmin()` catches client construction and action failures, so a missing or unusable web-runtime key returns a structured result instead of an unhandled rejection.
- [x] Failed admin BCV RPCs log only a stable category and nullable SQLSTATE; raw messages and environment values are never logged.
- [x] Regression tests cover invalid web configuration, RPC denial, missing function, transport failure, duplicate observation timestamps and log redaction. Infrastructure classification is opt-in, so public checkout errors keep their generic fallback; a regression test covers `Invalid API key` with a SQLSTATE.
- [x] Automated validation passed: full suite 408/408, `tsc --noEmit` clean, targeted BCV lint clean, `next build` successful. `git diff --check` could not run after the build because the shell lost Git access; no whitespace issues were introduced in the edited files.
- [ ] Deploy to Staging/Production and register one manual rate; if the actionable configuration message appears, verify only that `SUPABASE_SERVICE_ROLE_KEY` in the **web** runtime belongs to the same Supabase project and is a service-role key. Do not inspect, print or change the value here.

---

## Supabase Storage image host configuration (local, uncommitted)

Branch: `fix/supabase-storage-image-host` (from `39ec072bd7275405b4310d127a36849ccc12563f`). No commit, push, PR, merge, remote migration, deployment, environment or secret change performed.

Root cause: `images.remotePatterns` was derived solely from
`NEXT_PUBLIC_SUPABASE_URL` plus one exact fallback hostname. When that variable
was absent, invalid, non-HTTPS or changed after the server started, the
allowlist did not match the project ref actually serving images, and
`next/image` reported the external hostname as unconfigured.

- [x] `next.config.ts` now allows exactly one bounded HTTPS pattern: hostname
      `*.supabase.co` (one Supabase project subdomain), empty port, pathname
      `/storage/v1/object/public/**` and empty search. The wildcard is
      intentional so switching Supabase projects needs no code or config
      change; it no longer depends on `NEXT_PUBLIC_SUPABASE_URL` at config
      evaluation time. Requests are still restricted to HTTPS public Storage
      paths with no custom port or query string.
- [x] No unbounded wildcard hosts or paths, deprecated `images.domains`,
      `unoptimized`, `dangerouslyAllowSVG` or other image-security relaxation
      was added. All unrelated Next.js settings remain unchanged.
- [x] `src/infrastructure/next-config.test.ts` asserts exactly one bounded
      Supabase Storage pattern for missing, previous production, new staging,
      invalid, non-HTTPS, wildcard and non-Supabase
      `NEXT_PUBLIC_SUPABASE_URL` values, plus a direct check with Next's
      `matchRemotePattern` that both project URLs match while non-Supabase,
      private-path and query-string URLs are rejected, no image-security
      relaxation and preservation of unrelated configuration.
- [x] Documentation updated in `README.md`, `docs/ARCHITECTURE.md`,
      `docs/ROADMAP.md` and `TASKS.md`.

Validation (actual, after the bounded-pattern fix):
`npm.cmd test -- src/infrastructure/next-config.test.ts` — PASS (1 file, 9 tests,
including a direct `matchRemotePattern` check for the staging URL).
`npm.cmd test` — PASS (36 files passed and 9 skipped; 323 tests passed and 127 skipped).
`npm.cmd run typecheck` — PASS (exit 0).
`npx.cmd eslint next.config.ts src/infrastructure/next-config.test.ts` — PASS (exit 0).
`npm.cmd run build` — PASS (Next.js 16.4.6 Turbopack; Cache Components and
Partial Prefetching enabled; `/admin/notificaciones` present). `git diff --check` — PASS.
Full `npm run lint` was not rerun in this objective; its pre-existing unrelated
failures remain out of scope. No commit, push, PR, deployment, environment,
Storage policy or database change was made.

---

## Storefront SEO and social metadata (local, uncommitted)

Branch: `features/seo-branding-metadata` (from `1e4ccb4`). No commit, push, PR, merge, deployment, remote migration, environment or secret change performed. ADR #46 records the decision.

Goal: give the public storefront truthful, indexable metadata and crawl surfaces without inventing brand facts and without touching checkout, payments, inventory, auth, database or worker behavior. The canonical production origin is `https://pasteleria-gabi.vercel.app` (GitHub repository homepage plus a live fetch of the deployed app); the repository documents no site-URL variable, so the origin lives in `src/features/seo/metadata.ts`.

- [x] `src/features/seo/metadata.ts` centralizes site name, description, locale and absolute-URL resolution; `buildStorefrontMetadata()` returns title, description, canonical, complete Open Graph and Twitter fields, and `noindex` handling. Next.js merges metadata shallowly, so pages receive complete social objects instead of inherited fragments.
- [x] Root layout sets `metadataBase`, `applicationName`, the `%s | Dulce Atelier` template and site-wide robots defaults (`max-image-preview: large`, unlimited snippet/video previews). The `(storefront)` layout supplies social defaults for private routes that do not build page metadata.
- [x] `/`, `/productos` and `/productos/[slug]` publish canonical URLs and complete OG/Twitter cards. Product detail uses `generateMetadata`, reuses the first real product image and keeps `instant = false`; unknown or inactive slugs return a Spanish `noindex, nofollow` title with no canonical.
- [x] Product detail adds Schema.org `Product` JSON-LD built only from the published catalog row: name, description, canonical URL, brand, image(s) and a USD offer when the price is above zero. `aggregateRating` appears only when the review aggregate reports at least one published review; availability is omitted because it changes per request and is not part of the catalog row. Inline JSON-LD is escaped.
- [x] `/carrito` and both checkout steps are `noindex, nofollow`; admin and tracking already were.
- [x] `src/app/robots.ts` disallows `/admin`, `/carrito`, `/checkout` and `/seguimiento`, and advertises the sitemap and host. `src/app/sitemap.ts` renders per request via `connection()`, lists `/`, `/productos` and every active product, and falls back to the static public routes when the catalog read fails.
- [x] Icons replaced: `src/app/favicon.ico` (16/32/48 PNG entries), `src/app/icon.png` (512x512) and `src/app/apple-icon.png` (180x180) are generic cupcake marks in the storefront palette; no Vercel asset remains. `public/og-image.jpg` and `public/twitter-image.jpg` are 1200x630 JPEG cards using storefront colors, the existing name/slogan, factual catalog wording and a real catalog photo.
- [x] Focused SEO tests cover metadata assembly, absolute titles, product image overrides, noindex/canonical rules, description truncation, truthful Product JSON-LD and JSON escaping.
- [x] Rendered-output check (local `next start` on port 3100): home/catalog/product titles, descriptions, canonicals, OG/Twitter tags (including `twitter:image:alt`), product JSON-LD, icon links, `robots.txt`, dynamic sitemap entries and asset MIME types all matched expectations. An unknown product returned `noindex, nofollow` with no canonical.
- [x] Validation: focused SEO suite **2 files / 11 tests PASS**; `npm run typecheck` PASS; `npm run lint` reported no findings in any SEO-touched file (full lint remains red only for pre-existing unrelated files); `npm run build` PASS with Next.js 16.4.6 (`/robots.txt` static, `/sitemap.xml` dynamic).
- [ ] Known limitation (pre-existing, unchanged): an unknown `/productos/[slug]` returns HTTP 200 because `notFound()` runs inside the streamed detail shell; the deployed site behaves the same. The new `noindex, nofollow` metadata mitigates indexing. Correcting the status would require removing the streamed skeleton, which is outside this metadata task.
- [ ] Manual after deployment: confirm `https://pasteleria-gabi.vercel.app/robots.txt`, `/sitemap.xml`, the three icon files and both social cards; paste a product URL into a social preview debugger; submit the sitemap in Google Search Console. Do not apply migrations or change environment variables for this work.

Validation detail: full `npm test` is red only for the three unchanged pre-existing failures — `general-notifications-migration.test.ts` local-PostgreSQL `operator is not unique: text || "char"`, the same file's `pago_movil requires a BCV snapshot and VES total`, and `general-notifications-manager.test.ts` CRLF-vs-`\n` static expectation. Full `npm run lint` is red only for pre-existing `src/components/ui/image-modal.tsx` (`react-hooks/set-state-in-effect`) and untracked `tmp_validate.cjs`. Those files are unrelated to this work and were left untouched.
