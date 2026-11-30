# DIGIT Integration Tests

End-to-end Playwright tests for DIGIT — PGR lifecycle (citizen + employee
flows) and the configurator's manage surface (departments, designations,
complaints). Runs against any DIGIT deployment; configured via env vars.

## Quick Start

```bash
npm install
npx playwright install chromium

# Run everything against the default environment (Nairobi)
npm test

# Run a single persona's flows
npm run test:citizen
npm run test:employee
npm run test:admin
npm run test:lifecycle

# Interactive runner
npm run test:ui

# Sanity-check that all specs parse without running them
npm run test:list

# Run against a different deployment (bomet is single-tenant `ke`)
BASE_URL=https://bometfeedbackhub.digit.org \
DIGIT_TENANT=ke \
LOCALITY_CODE=BOMET_BOMET_CENTRAL_CHESOEN \
SERVICE_CODE=RudeBehavior \
npx playwright test

# …or source a ready-made per-deployment env file (see deploy/bomet.env)
set -a; source deploy/bomet.env; set +a && npx playwright test
```

The first run executes the `setup` project (auth.setup.ts) which logs into
the configurator UI as `ADMIN/eGov@123` (override via `ADMIN_USER`,
`ADMIN_PASSWORD`, `TENANT_CODE`) and writes `auth.json`. All other
projects pick up `storageState: 'auth.json'`. `auth.json` is gitignored.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `BASE_URL` | `https://naipepea.digit.org` | DIGIT deployment base URL |
| `DIGIT_TENANT` | `ke.nairobi` | City-level tenant ID |
| `ROOT_TENANT` | Derived from `DIGIT_TENANT` | State/root tenant ID (e.g. `ke`) |
| `DIGIT_USERNAME` | `ADMIN` | Employee admin username |
| `DIGIT_PASSWORD` | `eGov@123` | Employee admin password |
| `CITY_ADMIN_USER` | `EMP-KE_NAIROBI-000089` | City-level admin username (for UI tests) |
| `CITY_ADMIN_PASS` | `eGov@123` | City-level admin password |
| `CITIZEN_PHONE_PREFIX` | `7` | First digit(s) for valid mobile numbers |
| `FIXED_OTP` | `123456` | OTP value (for mock OTP deployments) |
| `SERVICE_CODE` | `IllegalConstruction` | PGR service code for complaint tests (must exist on the deployment) |
| `LOCALITY_CODE` | `NAIROBI_CITY_VIWANDANI` | Boundary locality code for address |
| `EMPLOYEE_USER` / `EMPLOYEE_PASSWORD` | `BOMET_LME` / `eGov@123` | PGR_LME employee for inbox/resolve flows |
| `GRO_USER` / `GRO_PASSWORD` | `KE_GRO` / `eGov@123` | GRO employee — required for the PGR `ASSIGN` action |
| `WARD_CSR_USER` / `WARD_CSR_PASSWORD` | `BOMET_CSR_CHESOEN_…` / `eGov@123` | Ward-scoped CSR (boundary jurisdiction tests) |
| `WARD_CSR_BOUNDARY` / `FORBIDDEN_WARDS` | bomet wards | Leaf ward the CSR is scoped to / sibling wards that must be hidden |
| `CITY_TENANT` | `ke.nairobi` | A real city tenant in the configurator list (tenants-search test) |
| `TENANT_LABEL` | `Bomet County` | Tenant label shown on the login City combobox |
| `SCREENSHOT_DIR` | `/tmp/full-complaint-lifecycle-ui-screenshots` | Directory for UI test screenshots |

See `.env.example` for a complete template, and `deploy/bomet.env` for a
worked per-deployment override file.

## Portability

This suite is meant to run against **any** DIGIT deployment, not just the
one it was authored against (Nairobi). How far that holds depends on the
spec. Every spec falls into one of three tiers — know which tier you're
writing before you add assertions.

### Tier 1 — Platform-portable (runs on any healthy deployment)

Needs only a valid login + correct env **values**; it either asserts
platform/UI *behaviour* or **self-seeds** the data it needs (registers its
own citizen, creates its own complaint, onboards its own throwaway tenant).
These are the bulk of the suite (most of the API surface + self-seeding
flows). They pass anywhere the platform is healthy and the env vars point
at valid values.

**Rule for staying in Tier 1:** assert behaviour, not a particular
deployment's data. Read the rule/label/locale the deployment actually has
(e.g. "the configured locale resolves these keys") rather than pinning a
literal (`sw_KE`, a specific label string, a fixed complaint id).

### Tier 2 — Provisioning-coupled (runs only where the deployment is seeded for it)

Needs the deployment to actually **have** specific entities wired up: a GRO,
a `PGR_LME` *in the department the service routes to*, a ward-scoped CSR, a
known assigned complaint. No env var can conjure these — they must exist in
the deployment's HRMS / role / boundary / service→department topology.

> Real example: PGR `ASSIGN` requires a GRO, and the assignee must be a
> `PGR_LME` whose department matches the complaint's service-code routing.
> On a box where every service routes to an empty department, the flow
> cannot complete no matter how the test is configured — that's a
> deployment data gap, not a test bug.

**Rule for Tier 2:** discover the precondition at runtime and
`test.skip(reason)` when it's absent, instead of failing red. A missing
persona on deployment X should read as "skipped: no PGR_LME in dept Y", not
as a failure. Prefer a shared resolver (look up a valid persona from HRMS)
over a hardcoded username.

### Tier 3 — Deployment-pinned (avoid; refactor toward Tier 1)

Hardcodes one deployment's data into assertions (`ke.nairobi`, `sw_KE`,
exact label text, "31 boundaries", a fixed complaint id). These only pass
on the one box whose data matches. Treat any new Tier-3 assertion as a
smell: parameterize the value via env, or rewrite it as a behavioural
(Tier-1) check.

### Practical checklist for a portable spec

- Read deployment values from `tests/utils/env.ts` — never inline a tenant,
  user, locale, service code, or boundary literal in a spec.
- Self-seed data where you can (register citizen, create complaint/tenant)
  instead of assuming pre-existing inventory.
- When you genuinely need seeded state (Tier 2), `test.skip()` with a clear
  reason if it's missing — don't fail.
- Assert *behaviour and shape*, not a specific deployment's *values*.
- Put per-deployment values in an env file (see `deploy/bomet.env`), not in
  code defaults — code defaults should track the canonical reference
  deployment only.

## Test Suites

Specs are organised by **persona** (citizen / employee / admin) plus a
shared `lifecycle/` directory for cross-persona end-to-end flows. Date-
stamped specs (`*-fixes-YYYY-MM-DD.spec.ts`) capture regressions for a
specific fix wave; future fix waves should add assertions to the
existing persona spec, not a new dated tree.

### `tests/citizen/`

- `citizen-otp-login.spec.ts` — OTP login (auto-register + fixed OTP)
- `citizen-logout.spec.ts` — logout flow ends on the login page
- `complaint-detail-page.spec.ts` — detail page loads without crashing
- `complaint-type-dropdown-labels.spec.ts` — translated category names
- `pgr-home-layout-and-scroll.spec.ts` — citizen-side regression smoke (CCRS#421/#422/#441)
- `complaint-create-payload-contract.spec.ts` — pincode + AddressOne/Two populators
- `complaint-timeline-and-rating-display.spec.ts` — rating + timeline localization

### `tests/employee/`

- `citizen-otp-login.spec.ts` — token + UI session injection
- `pgr-fixes-2026-04-29.spec.ts` — assign workflow, role filter, REJECT reasons

### `tests/admin/`

Configurator manage surface (`/configurator/manage/*`) plus admin-scoped
regression checks:
`departments`, `designations`, `complaint-types`, `complaints`,
`employees`, `users`, `tenants`, `boundary-hierarchies`, `localization`,
`theme-editor`, `theme-applied`, `target-tenant-onboarding`,
`pgr-dashboard`, `hardcoding`, `recently-shipped-fixes`,
`configurator-mdms-fixes-2026-04-29`.

Specs that create data use a `PW_${hash}_${kind}` prefix and an
`afterAll` that soft-deletes via the helpers (`mdms _update isActive=false`
for masters, PGR `REJECT` workflow action for complaints). Tests pull
live data dynamically — no hardcoded `ContractDispute` / `DEPT_14` /
`PGR_LME assignee uuid`; if the tenant lacks an HRMS employee with the
needed role, the relevant test calls `test.skip()` with a clear reason.

### `tests/lifecycle/`

Cross-persona end-to-end flows:
- `pgr-api.spec.ts` — pure API lifecycle (~2s)
- `pgr-ui.spec.ts` — pure UI lifecycle (~4 min)
- `pgr-escalation-api.spec.ts` — manual ESCALATE chain
- `api-smoke-2026-04-29.spec.ts` — API helpers reach the deployment
- `filestore-fixes-2026-04-29.spec.ts` — JPEG upload regression

## Project Structure

```
tests/
├── fixtures/
│   └── auth.setup.ts                 # UI login → auth.json (storageState)
├── citizen/                          # citizen persona flows
├── employee/                         # employee persona flows
├── admin/                            # configurator + manage surface
├── lifecycle/                        # cross-persona end-to-end
└── utils/
    ├── auth.ts                       # token acquisition (legacy oauth path)
    ├── citizen-login.ts              # citizen OTP login UI helper
    ├── configurator-auth.ts          # configurator localStorage injection
    ├── env.ts                        # environment config
    ├── manage/                       # admin spec helpers
    │   ├── api.ts                    # reads auth.json, mdms/pgr/hrms calls
    │   ├── codes.ts                  # PW_${hash}_${kind} test codes
    │   └── teardown.ts               # cleanupMdms / cleanupPgrComplaints
    └── launch-fixes/                 # date-stamped fix-wave helpers
        ├── api.ts
        └── ui.ts
```

## CI

`.github/workflows/e2e.yml` is `workflow_dispatch`-only for now — the
manage-surface specs are still being stabilized and we don't want every
PR to wake the suite against the live tenant. Trigger manually from the
Actions tab once secrets `TEST_BASE_URL` and `ADMIN_PASSWORD` are set.

## Prerequisites

- Node.js 18+
- A running DIGIT deployment with:
  - PGR services (`pgr-services`)
  - User service (`egov-user`)
  - Workflow service (`egov-workflow-v2`)
  - Mock OTP (Kong `request-termination` plugin) for citizen login
  - City-level admin employee for UI tests (e.g. `EMP-KE_NAIROBI-000089`)

## Notes

- **API tests** are fast (~2s) and use `fetch()` directly — no browser needed
- **UI tests** use Playwright headless Chromium, take screenshots at each step
- The city-level admin (`CITY_ADMIN_USER`) is needed because DIGIT's `getCurrentTenantId()` returns the employee's login tenant — UI workflow actions require this to match the complaint's city tenant
- Citizen registration uses mock OTP (`FIXED_OTP=123456`) — the Kong gateway returns 200 for `/user-otp` and `/otp` endpoints

## This branch (`digit-2.12.1-nairobi`): changes from the v2.12.1 tag

The suite here is the product repo's `tests/integration-tests` at tag `v2.12.1`, copied as is, then changed only as listed below. Run it through the repo's `ci/` wrapper (`ci/run-local.sh <environment> <scope>`, or the **Integration tests** workflow with this branch). The first target is `environments/cms_pilot/`.

| Change | Where | Why |
|---|---|---|
| Sessions live in **sessionStorage** | `tests/utils/session-storage.ts`, `auth.ts`, `citizen-login.ts`, `configurator-auth.ts`, `fixtures/auth.setup.ts`, `fixtures/api.setup.ts`, `manage/api.ts` (`loadAuth`) | On builds with per-tab sessions the apps keep the whole session in the tab's sessionStorage; localStorage tokens are deprecated. The injectors write exactly the keys a real sign-in writes (listed in `session-storage.ts`), and remove any localStorage copy. |
| `test` comes from `tests/utils/session-test.ts` | the import line of every spec | Playwright's storageState can't hold sessionStorage, so the setup projects also save it (`auth-session.json`, `auth-api-session.json`, git-ignored) and this `test` restores it into each tab, once. Same line count, so no test id moved. |
| One admin credential family | `tests/utils/env.ts` and its readers | `DIGIT_USERNAME`, `DIGIT_PASSWORD` and `ROOT_TENANT` are canonical; `ADMIN_USER`, `ADMIN_PASSWORD` (`ADMIN_PASS`) and `TENANT_CODE` still work as deprecated aliases. |
| Citizen OTP from an SMS sink or a fixed code | `tests/utils/otp.ts` and every OTP call site | `OTP_SINK_URL` set: the OTP is read from the sink. Unset: `FIXED_OTP`. No fallback from a configured sink. |
| `tests/onboarding/` is opt-in | `playwright.config.ts` | It creates and deactivates throwaway child tenants. `RUN_ONBOARDING=1` turns it on. |
| `tests/dashboard-performance/` is not in the main run | `playwright.config.ts` | Analytics-dashboard benchmarks with their own config (`playwright.dashboard.config.ts`). |
| Geo spec imports the vendored product file | `tests/specs/pgr-geo-location-contract.spec.ts`, `vendor/` | The tag's import path points outside this repo, and one unresolved import aborts every run. |
| Session and file-access checks, tagged `@2.12_session_checks` — **opt-in** | `tests/api/filestore-access-requires-token.spec.ts`; `tests/{employee,citizen,admin}/session-per-window.spec.ts`; `tests/{employee,citizen,admin}/session-idle-timeout.spec.ts`; `tests/lifecycle/session-across-portals.spec.ts` (one employee in the employee UI, configurator and citizen UI); `tests/{employee,citizen}/login-branding-images-load-before-sign-in.spec.ts`; `tests/citizen/complaint-photo-and-receipt-load-signed-in.spec.ts`; `tests/employee/complaint-attachments-and-receipt-load.spec.ts`; `tests/admin/configurator-logo-and-xlsx-upload-load.spec.ts`; helpers `tests/utils/ui-sign-in.ts`, `session-checks.ts`, `complaint-files-ui.ts` | Never part of full or any other scope. Run them alone with the `session-checks` scope (`ci/run-local.sh <env> session-checks`, or the run form), which sets `RUN_SESSION_CHECKS=1` — the same mechanism as `@local-only` / `LOCAL_STACK`. On that run the lifecycle setup also files its non-terminal complaint with a photo (`lifecycle-fixtures.json` → `photo`). Users: `CITY_ADMIN_USER` (an employee with the CMS roles) for the workflow pages — inbox "Open in new tab" and complaint attachments — and 2 employees from `PERSONA_CANDIDATES` for the rest (see `environments/cms_pilot/secrets.example`); sign-in is a fresh API sign-in per test (the configurator's idle checks sign in through its form: Playwright's faked clock never fires timers a page creates while it first loads, which is when the configurator starts its idle timer after an API sign-in; and after each clock jump its tab gets a focus event, which runs the configurator's own idle check without counting as activity). Logout checks use the app's Logout control (it takes the tab to sign-in at once); where logout is only a step (FileStore's revoked token) the logout API is used. |

**Manual case ids.** Each session or file-access check's title ends with its case id from the manual case sheet, as a tag: `… asks for login @SEC/013` (two ids where one test covers two cases). Group headings (`test.describe`) carry no SEC number, so an id never spreads to the tests under it. Test Run links results to manual cases with the Case-ID pattern `SEC/\d{3}`. Automated: 53 of 58 cases, including SEC/056 (uploads rate-limited per client address — that test sends a burst of uploads from the runner's address and waits until uploads are accepted again), SEC/058 (two different configurator users in one browser), SEC/054 and SEC/055 (two different users in one browser time out independently) and SEC/052–SEC/053 (the employee UI and configurator share one session; the citizen UI is separate). Cases with no automated test: SEC/012 (services that call the file store themselves, e.g. the WhatsApp chatbot), SEC/026, SEC/038, SEC/050 (background tab or sleep, which a faked clock cannot model), SEC/057 (configurator landing builder pictures).

Known on the tag itself: `npm run test:catalog-unit` has 12 failing run-accounting tests (the same on an untouched copy of `v2.12.1`), and `tsc` reports one type error in `tests/dashboard-performance/dashboard-harness.ts`.
