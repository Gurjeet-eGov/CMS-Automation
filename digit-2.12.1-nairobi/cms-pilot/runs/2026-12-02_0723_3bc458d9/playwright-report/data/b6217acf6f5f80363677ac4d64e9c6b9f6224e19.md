# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: smoke/deployment-profile.spec.ts >> deployment meets its declared expectations
- Location: tests/smoke/deployment-profile.spec.ts:85:5

# Error details

```
Error: Capability 'mdms.rejectionReasons' is REQUIRED on nb but absent (RAINMAKER-PGR.RejectionReasons rows: 0). default declares it 'required', so this is a real seed/app gap — fix the deployment, not the expectation.

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

# Test source

```ts
  1  | /**
  2  |  * Guards the three invariants the rest of the suite leans on.
  3  |  *
  4  |  * (a) The profile describes THIS run's deployment — see below.
  5  |  * (b) The profile is non-empty — re-asserted here rather than trusted from
  6  |  *     profile.setup, because a stale deployment-profile.json from an earlier
  7  |  *     run against a different stack would otherwise sail through.
  8  |  * (c) Every declared expectation holds. This is where a gap the suite would
  9  |  *     otherwise skip past turns red: `mdms.rejectionReasons` is declared
  10 |  *     'required' on both deployments precisely so its absence is a failure and
  11 |  *     not a shrug. Soft assertions so one gap does not mask the others.
  12 |  */
  13 | import { test, expect } from '../utils/session-test';
  14 | import { currentTarget, getProfile, probeFailuresOf, profileTargetMismatches, PROFILE_PATH } from '../utils/profile';
  15 | import { auditExpectations, loadExpectations } from '../utils/capabilities';
  16 | 
  17 | /**
  18 |  * The identity check (a). The non-emptiness test below is NOT this: a complete,
  19 |  * structurally perfect profile from yesterday's bomet run satisfies every
  20 |  * assertion in it while describing a deployment this run is not even talking to
  21 |  * — and then gates, seeds and asserts the local stack with `ke`'s tenant,
  22 |  * boundaries and personas. "Populated" and "correct" are different claims.
  23 |  *
  24 |  * getProfile() already refuses a mismatched profile at load, so in practice this
  25 |  * fails first and with a better message than the fifty specs that would
  26 |  * otherwise fail obscurely downstream. It is asserted rather than assumed
  27 |  * because it is the single load-bearing precondition for the whole suite: if
  28 |  * this ever passes vacuously, everything after it is measuring the wrong box.
  29 |  */
  30 | test('deployment profile describes the deployment under test', { tag: ['@persona:system'] }, async () => {
  31 |   const p = getProfile();
  32 |   const target = currentTarget();
  33 | 
  34 |   expect(
  35 |     profileTargetMismatches(p),
  36 |     `${PROFILE_PATH} was discovered against a different deployment than this run targets ` +
  37 |       `(${target.baseUrl}${target.tenant ? ` / ${target.tenant}` : ''}). Re-run the profile-setup project.`,
  38 |   ).toEqual([]);
  39 | 
  40 |   // Independent of the mismatch list above, which only compares what the env
  41 |   // pins: assert the profile positively names a deployment. A blank baseUrl or
  42 |   // tenant would trivially "match" nothing and pass the check above.
  43 |   expect(p.baseUrl, 'profile records no baseUrl').toBeTruthy();
  44 |   expect(p.tenant.city, 'profile records no city tenant').toBeTruthy();
  45 |   expect(p.tenant.root, 'profile records no root tenant').toBeTruthy();
  46 | 
  47 |   // Freshness: a profile is a snapshot, and generatedAt is the only evidence of
  48 |   // when the deployment was actually looked at. Same-target staleness is real —
  49 |   // a re-seed between runs makes yesterday's snapshot fiction — and a `--no-deps`
  50 |   // run is exactly how you get one. The window is generous because it only has
  51 |   // to catch "left over from a previous session", not "written 3 minutes ago";
  52 |   // a normal run rewrites this file at the start of every invocation.
  53 |   const ageMs = Date.now() - Date.parse(p.generatedAt);
  54 |   expect(Number.isFinite(ageMs), `profile has an unparseable generatedAt: ${p.generatedAt}`).toBe(true);
  55 |   expect(ageMs, `profile generatedAt is in the future (${p.generatedAt}) — clock skew or a hand-edited file`).toBeGreaterThanOrEqual(-60_000);
  56 |   const maxAgeMs = (Number(process.env.PROFILE_MAX_AGE_HOURS) || 12) * 3_600_000;
  57 |   expect(
  58 |     ageMs,
  59 |     `${PROFILE_PATH} was discovered at ${p.generatedAt}, over ${maxAgeMs / 3_600_000}h ago — it is a stale ` +
  60 |       'snapshot of a deployment that may have been re-seeded since. Re-run profile-setup (drop `--no-deps`), ' +
  61 |       'or raise PROFILE_MAX_AGE_HOURS if you meant to reuse it.',
  62 |   ).toBeLessThan(maxAgeMs);
  63 | 
  64 |   // A probe that could not be READ is not a deployment that lacks the thing.
  65 |   // Every field it fed degraded to a fallback, so any capability decided from it
  66 |   // is a guess — fail rather than let a transient outage be reported as a seed
  67 |   // gap, which is the exact misdiagnosis this design exists to prevent.
  68 |   expect(
  69 |     Object.entries(probeFailuresOf(p)).map(([k, v]) => `${k}: ${v}`),
  70 |     'discovery could not read parts of the deployment; the profile is a guess where they should be',
  71 |   ).toEqual([]);
  72 | });
  73 | 
  74 | test('deployment profile is non-empty', { tag: ['@persona:system'] }, async () => {
  75 |   const p = getProfile();
  76 |   expect(p.boundary.nodeCount, 'boundary hierarchy is empty').toBeGreaterThan(0);
  77 |   expect(p.boundary.levels.length, 'boundary hierarchy has no cascade').toBeGreaterThanOrEqual(2);
  78 |   expect(p.workflow.pgr.found, 'no PGR businessService').toBe(true);
  79 |   expect(p.workflow.pgr.actions.length, 'PGR defines no actions').toBeGreaterThan(0);
  80 |   expect(p.complaintTypes.services.length, 'no complaint types').toBeGreaterThan(0);
  81 |   expect(p.personas.resolved.employee, 'no employee persona').not.toBeNull();
  82 |   expect(p.tenant.label, 'no tenant display label').not.toBe('');
  83 | });
  84 | 
  85 | test('deployment meets its declared expectations', { tag: ['@persona:system'] }, async () => {
  86 |   const p = getProfile();
  87 |   const { name } = loadExpectations();
  88 |   const rows = auditExpectations(p);
  89 | 
  90 |   expect(rows.length, `${name} declares no expectations — nothing would be checked`).toBeGreaterThan(0);
  91 |   for (const row of rows) {
  92 |     console.log(`[expectations] ${row.verdict.padEnd(7)} ${row.key} (expected ${row.expected}, present ${row.present}) — ${row.reason}`);
  93 |   }
  94 |   for (const row of rows.filter((r) => r.verdict === 'fail')) {
> 95 |     expect.soft(row.present, row.reason).toBe(true);
     |                                          ^ Error: Capability 'mdms.rejectionReasons' is REQUIRED on nb but absent (RAINMAKER-PGR.RejectionReasons rows: 0). default declares it 'required', so this is a real seed/app gap — fix the deployment, not the expectation.
  96 |   }
  97 | });
  98 | 
```