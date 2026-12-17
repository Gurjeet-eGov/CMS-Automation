# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: employee/pgr-fixes-2026-04-29.spec.ts >> 02-pgr-employee: assign + workflow guards (#479 + follow-ups) >> REJECTED state advertises a non-empty rejection-reason mdms list
- Location: tests/employee/pgr-fixes-2026-04-29.spec.ts:53:7

# Error details

```
Error: expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
```

# Test source

```ts
  1  | import { test, expect } from '../utils/session-test';
  2  | import { loginEmployee, hrmsSearch, workflowBusinessService } from '../utils/launch-fixes/api.js';
  3  | import { TENANT, BASE_URL } from '../utils/env';
  4  | 
  5  | test.describe('02-pgr-employee: assign + workflow guards (#479 + follow-ups)', () => {
  6  |   test('PGR business service: PENDINGFORASSIGNMENT.ASSIGN forward-state is PENDINGATLME, not a self-loop', {
  7  |     annotation: {
  8  |       type: 'description',
  9  |       description: `Guards CCRS#479: the PGR workflow's ASSIGN action on PENDINGFORASSIGNMENT must transition to PENDINGATLME, not loop back on itself. A self-loop on ASSIGN would mean the GRO can "assign" but the complaint never moves out of the queue, breaking the LME's inbox.
  10 | 
  11 | Steps:
  12 | 1. Log in as the test employee.
  13 | 2. Call workflowBusinessService(auth, <TENANT>, 'PGR').
  14 | 3. Find the PENDINGFORASSIGNMENT state and its ASSIGN action.
  15 | 4. Assert assign.nextState is truthy and NOT equal to pfa.uuid (so it's not a self-loop).
  16 | 5. Look up the state with that nextState UUID and assert its applicationStatus === 'PENDINGATLME'.
  17 | 
  18 | Catches CCRS#479 regression directly at the workflow-config layer.`,
  19 |     },
  20 |     tag: ['@area:pgr', '@ccrs:479', '@kind:regression', '@layer:api', '@persona:employee'] }, async () => {
  21 |     const auth = await loginEmployee();
  22 |     const r = await workflowBusinessService(auth, TENANT, 'PGR');
  23 |     const states: any[] = r.BusinessServices?.[0]?.states ?? [];
  24 |     const pfa = states.find(s => s.applicationStatus === 'PENDINGFORASSIGNMENT');
  25 |     const assign = pfa?.actions?.find((a: any) => a.action === 'ASSIGN');
  26 |     expect(assign?.nextState).toBeTruthy();
  27 |     expect(assign.nextState).not.toBe(pfa.uuid);
  28 |     const next = states.find(s => s.uuid === assign.nextState);
  29 |     expect(next?.applicationStatus).toBe('PENDINGATLME');
  30 |   });
  31 | 
  32 |   test('PGR_LME-only role filter returns LMEs (not all-of-HRMS)', {
  33 |     annotation: {
  34 |       type: 'description',
  35 |       description: `Sanity-check for the assignee-filter narrowing landed in PR #68. The Assign modal limits the assignee dropdown to the next-state forward-action roles — for ASSIGN→PENDINGATLME that's [PGR_LME, PGR_VIEWER]. This test asserts that filtering HRMS by PGR_LME alone still returns at least one employee, otherwise the dropdown would be empty and the GRO couldn't assign anyone.
  36 | 
  37 | Steps:
  38 | 1. Log in as the test employee.
  39 | 2. hrmsSearch(auth, <TENANT>, ['PGR_LME']).
  40 | 3. Assert response.Employees.length > 0.
  41 | 
  42 | Pairs with the workflow nextState test — together they ensure both halves of the assign flow (workflow target and assignee list) are healthy.`,
  43 |     },
  44 |     tag: ['@area:pgr', '@ccrs:479', '@kind:regression', '@layer:api', '@persona:employee'] }, async () => {
  45 |     // PR #68 narrows the assignee filter to next-state forward-action
  46 |     // roles. For ASSIGN→PENDINGATLME, that's [PGR_LME, PGR_VIEWER].
  47 |     // Sanity check: PGR_LME alone returns more than zero employees.
  48 |     const auth = await loginEmployee();
  49 |     const r = await hrmsSearch(auth, TENANT, ['PGR_LME']);
  50 |     expect(r.Employees?.length).toBeGreaterThan(0);
  51 |   });
  52 | 
  53 |   test('REJECTED state advertises a non-empty rejection-reason mdms list', {
  54 |     annotation: {
  55 |       type: 'description',
  56 |       description: `Upstream-data check for the Reject flow: RAINMAKER-PGR.RejectionReasons MDMS records must exist on the deployment. PR-B will wire the reject-reason picker into the _update payload, but if MDMS has zero reasons the picker is hopeless regardless of UI fixes — this test fails fast and points to the configurator seed gap.
  57 | 
  58 | Steps:
  59 | 1. Log in as the test employee.
  60 | 2. POST to /mdms-v2/v1/_search for moduleName=RAINMAKER-PGR / masterDetails=[{ name: 'RejectionReasons' }] at the configured tenant.
  61 | 3. Assert MdmsRes['RAINMAKER-PGR'].RejectionReasons array exists and has length > 0.
  62 | 
  63 | If this fails on a fresh deployment, the configurator seed needs to add at least one rejection reason.`,
  64 |     },
  65 |     tag: ['@area:pgr', '@ccrs:479', '@kind:edge-case', '@kind:regression', '@layer:api', '@persona:employee'] }, async () => {
  66 |     // The configurator seeds RAINMAKER-PGR.RejectionReasons. PR-B will
  67 |     // wire the form's reject-reason picker into the _update payload —
  68 |     // this test checks the upstream data exists. If MDMS doesn't have
  69 |     // any rejection reasons, the form is hopeless regardless of UI fix.
  70 |     const auth = await loginEmployee();
  71 |     const r = await fetch(`${BASE_URL}/mdms-v2/v1/_search`, {
  72 |       method: 'POST',
  73 |       headers: { 'Content-Type': 'application/json' },
  74 |       body: JSON.stringify({
  75 |         RequestInfo: { authToken: auth.token, apiId: 'Rainmaker' },
  76 |         MdmsCriteria: {
  77 |           tenantId: TENANT,
  78 |           moduleDetails: [{ moduleName: 'RAINMAKER-PGR', masterDetails: [{ name: 'RejectionReasons' }] }],
  79 |         },
  80 |       }),
  81 |     }).then(r => r.json());
  82 |     const reasons = r.MdmsRes?.['RAINMAKER-PGR']?.RejectionReasons ?? [];
> 83 |     expect(reasons.length).toBeGreaterThan(0);
     |                            ^ Error: expect(received).toBeGreaterThan(expected)
  84 |   });
  85 | });
  86 | 
```