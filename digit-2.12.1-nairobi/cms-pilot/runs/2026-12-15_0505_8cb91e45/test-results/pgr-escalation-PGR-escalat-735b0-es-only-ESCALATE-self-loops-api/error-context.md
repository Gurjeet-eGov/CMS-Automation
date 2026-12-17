# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api/pgr-escalation.spec.ts >> PGR escalation — API only >> 2 — ensure PGR workflow uses only ESCALATE self-loops
- Location: tests/api/pgr-escalation.spec.ts:169:7

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: "91e0d2d6-4804-42d2-863e-abd4fee7c1f5"
Received: "8267b651-3b7b-4765-bf5a-1bfd87041699"
```

# Test source

```ts
  98  |       headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  99  |       body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker', authToken: token, userInfo } }),
  100 |     },
  101 |   );
  102 |   const data: any = await resp.json();
  103 |   return data.ProcessInstances || [];
  104 | }
  105 | 
  106 | /** Fetch the PGR business service config. */
  107 | async function fetchPgrWorkflow(token: string): Promise<any> {
  108 |   const resp = await fetch(
  109 |     `${BASE_URL}/egov-workflow-v2/egov-wf/businessservice/_search?tenantId=${TENANT}&businessServices=PGR`,
  110 |     {
  111 |       method: 'POST',
  112 |       headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  113 |       body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker', authToken: token } }),
  114 |     },
  115 |   );
  116 |   const data: any = await resp.json();
  117 |   return data.BusinessServices?.[0];
  118 | }
  119 | 
  120 | /** Assert a fetch response is ok; if not, throw with the response body for diagnostics. */
  121 | async function assertOk(resp: Response, context: string): Promise<any> {
  122 |   const body = await resp.json();
  123 |   if (!resp.ok) {
  124 |     throw new Error(`${context}: HTTP ${resp.status} — ${JSON.stringify(body).slice(0, 500)}`);
  125 |   }
  126 |   return body;
  127 | }
  128 | 
  129 | // ---------------------------------------------------------------------------
  130 | // Tests
  131 | // ---------------------------------------------------------------------------
  132 | 
  133 | test.describe.serial('PGR escalation — API only', () => {
  134 |   let adminToken: string;
  135 |   let adminUserInfo: Record<string, unknown>;
  136 |   let serviceRequestId: string;
  137 |   let employeeUuid: string;
  138 |   let supervisorUuid: string;
  139 |   let secondSupervisorUuid: string | null = null;
  140 |   let allEmployees: any[] = [];
  141 |   /** Set to true when prerequisites (workflow + hierarchy) are confirmed. */
  142 |   let prerequisitesMet = false;
  143 |   /** ESCALATE is a self-loop, so the only valid landing state is PENDINGATLME. */
  144 |   let escalateNextStateFromLme = 'PENDINGATLME';
  145 | 
  146 |   test('1 — acquire admin token', {
  147 |     annotation: {
  148 |       type: 'description',
  149 |       description: `Token-acquisition step for the API-only PGR escalation lifecycle. Every complaint this suite files goes through seedComplaintAsCitizen() (tests 4/10/13), which owns its own citizen identity — this step only needs the admin token that drives ASSIGN/ESCALATE/RESOLVE and the HRMS/workflow patching in tests 2-3.
  150 | 
  151 | Steps:
  152 | 1. getDigitToken with ROOT_TENANT, ADMIN_USER, ADMIN_PASS; assert access_token is truthy.
  153 | 2. Stash adminToken and adminUserInfo.
  154 | 
  155 | First link in a serial chain — every later step is gated on prerequisitesMet, which is set by step 3.`,
  156 |     },
  157 |     tag: ['@area:pgr', '@kind:lifecycle', '@layer:api', '@persona:cross'] }, async () => {
  158 |     const adminResp = await getDigitToken({
  159 |       tenant: ROOT_TENANT,
  160 |       username: ADMIN_USER,
  161 |       password: ADMIN_PASS,
  162 |     });
  163 |     expect(adminResp.access_token).toBeTruthy();
  164 |     adminToken = adminResp.access_token;
  165 |     adminUserInfo = adminResp.UserRequest as Record<string, unknown>;
  166 |     console.log('Admin token acquired');
  167 |   });
  168 | 
  169 |   test('2 — ensure PGR workflow uses only ESCALATE self-loops', {
  170 |     annotation: {
  171 |       type: 'description',
  172 |       description: `Read-only audit of the deployed PGR workflow against the one-flow escalation contract.
  173 | 
  174 | Steps:
  175 | 1. Assert ESCALATE is a self-loop on PENDINGATLME and PENDINGFORASSIGNMENT.
  176 | 2. Assert SYSTEM is authorized for both self-loops.
  177 | 3. Assert FORWARD and ASSIGNEDBYAUTOESCALATION actions are absent.
  178 | 4. Assert PENDINGATSUPERVISOR and RESOLVEDBYSUPERVISOR are absent.
  179 | 5. Fail on drift. Workflow migration is a deployment operation and this test never mutates live configuration.`,
  180 |     },
  181 |     tag: ['@area:pgr', '@kind:lifecycle', '@layer:api', '@persona:cross'] }, async () => {
  182 | 
  183 |     const biz = await fetchPgrWorkflow(adminToken);
  184 |     expect(biz).toBeTruthy();
  185 | 
  186 |     const findState = (status: string) => biz.states.find((s: any) => s.applicationStatus === status);
  187 |     const pendingAtLme = findState('PENDINGATLME');
  188 |     const pendingForAssign = findState('PENDINGFORASSIGNMENT');
  189 |     expect(pendingAtLme).toBeTruthy();
  190 |     expect(pendingForAssign).toBeTruthy();
  191 | 
  192 |     const verifyBiz = biz;
  193 |     const vFind = (status: string) => verifyBiz.states.find((s: any) => s.applicationStatus === status);
  194 |     const vAtLme = pendingAtLme;
  195 |     const vForAssign = pendingForAssign;
  196 |     const vEscAtLme = (vAtLme.actions || []).find((a: any) => a.action === 'ESCALATE');
  197 |     const vEscAtPfa = (vForAssign.actions || []).find((a: any) => a.action === 'ESCALATE');
> 198 |     expect(vEscAtLme?.nextState).toBe(vAtLme.uuid);
      |                                  ^ Error: expect(received).toBe(expected) // Object.is equality
  199 |     expect(vEscAtPfa?.nextState).toBe(vForAssign.uuid);
  200 |     expect(vEscAtLme?.roles).toContain('SYSTEM');
  201 |     expect(vEscAtPfa?.roles).toContain('SYSTEM');
  202 |     expect((vAtLme.actions || []).some((a: any) => a.action === 'FORWARD')).toBe(false);
  203 |     expect((vForAssign.actions || []).some((a: any) => a.action === 'ASSIGNEDBYAUTOESCALATION')).toBe(false);
  204 |     expect(vFind('PENDINGATSUPERVISOR')).toBeFalsy();
  205 |     expect(vFind('RESOLVEDBYSUPERVISOR')).toBeFalsy();
  206 | 
  207 |     console.log('PGR workflow self-loop contract verified');
  208 |   });
  209 | 
  210 |   test('3 — ensure 2-level employee hierarchy (reportingTo) in HRMS', {
  211 |     annotation: {
  212 |       type: 'description',
  213 |       description: `Builds (idempotently) the 2-level employee hierarchy that escalation walks: subordinate → supervisor → super-supervisor. Every link uses the same department so the reporting chain remains operationally valid. Sets prerequisitesMet so later tests can skip cleanly when the deployment cannot supply enough employees.
  214 | 
  215 | Steps:
  216 | 1. searchEmployees(adminToken, TENANT); assert count > 0.
  217 | 2. resolveSeedPlan() — the (serviceCode, assignee) pair PGR's department check will actually accept. test.skip with the plan's own error if it can't be resolved.
  218 | 3. Look up that serviceCode's department in the profile's complaint-type catalogue.
  219 | 4. Filter employees (excluding ADMIN) down to ones holding that department in any HRMS assignment; find the plan's assignee within that set as the anchor (subordinate).
  220 | 5. test.skip if fewer than 2 OTHER same-department employees remain — a 2-level chain needs 3 total, and a deployment with only 1 employee per department (bomet's WATER_ENV, for instance) genuinely can't supply one.
  221 | 6. Call ensureReportingTo(subordinate, supervisor.uuid) — patches via HRMS _update only if not already set.
  222 | 7. Same for ensureReportingTo(supervisor, superSupervisor.uuid).
  223 | 8. Stash employeeUuid + supervisorUuid; refresh allEmployees so subsequent tests see updated reportingTo.
  224 | 9. Set prerequisitesMet = true.
  225 | 
  226 | If this fails due to insufficient same-department employees, downstream escalation tests skip rather than producing red noise (or, worse, a false pass by escalating to an incompatible department).`,
  227 |     },
  228 |     tag: ['@area:pgr', '@kind:lifecycle', '@layer:api', '@persona:cross'] }, async () => {
  229 |     allEmployees = await searchEmployees(adminToken, TENANT);
  230 |     expect(allEmployees.length).toBeGreaterThan(0);
  231 |     console.log(`Found ${allEmployees.length} employees in ${TENANT}`);
  232 | 
  233 |     const plan = await resolveSeedPlan();
  234 |     if ('error' in plan) {
  235 |       test.skip(true, `Cannot build an escalation hierarchy: ${plan.error}`);
  236 |       return;
  237 |     }
  238 |     const department = getProfile().complaintTypes.services.find((s) => s.serviceCode === plan.serviceCode)?.department;
  239 | 
  240 |     // Non-ADMIN employees sharing SERVICE_CODE's department — the pool every
  241 |     // hop of the chain (not just the leaf) must be drawn from, since PGR
  242 |     // re-validates the department on every assignee change (ASSIGN AND each
  243 |     // ESCALATE self-loop), not only the first ASSIGN.
  244 |     const deptCandidates = allEmployees.filter(
  245 |       (e: any) => e.user?.userName !== 'ADMIN' && (e.assignments || []).some((a: any) => a.department === department),
  246 |     );
  247 |     // Keep suite-created scratch employees OUT of the hierarchy. They match on
  248 |     // department just like real staff, but other specs deactivate them mid-run
  249 |     // (admin/employees "5. deactivate"), and HRMS keeps the now-dangling
  250 |     // reportingTo. The escalation then targets a uuid that resolves to nothing:
  251 |     //     PGR ESCALATE: 400 INVALID UUID "User not found for uuid: d9a0c378-..."
  252 |     // Observed directly — after a run, PGGRO1's reportingTo pointed at
  253 |     // PW_9C341439_EMPROLE instead of the seeded PGLME2.
  254 |     // The subordinate itself is exempt: it is fixed by resolveSeedPlan(), and
  255 |     // dropping it here would skip the whole chain rather than fix it.
  256 |     const SCRATCH_EMP = /(^|[._])PW[A-Z_]/i;
  257 |     const isScratch = (e: any) =>
  258 |       SCRATCH_EMP.test(String(e.code ?? '')) || SCRATCH_EMP.test(String(e.user?.userName ?? ''));
  259 |     const realCandidates = deptCandidates.filter(
  260 |       (e: any) => !isScratch(e) || e.uuid === plan.assigneeUuid,
  261 |     );
  262 |     // Fall back to the unfiltered pool only if the deployment genuinely lacks
  263 |     // three real same-department employees — a scratch supervisor is still
  264 |     // better than skipping, it is just less stable.
  265 |     const pool = realCandidates.length >= 3 ? realCandidates : deptCandidates;
  266 | 
  267 |     const subordinate = pool.find((e: any) => e.uuid === plan.assigneeUuid);
  268 |     if (!subordinate) {
  269 |       test.skip(
  270 |         true,
  271 |         `resolveSeedPlan() picked assignee ${plan.assigneeCode} (department '${department}') but it wasn't found ` +
  272 |           `re-searching HRMS at ${TENANT} — possible discovery/HRMS state mismatch`,
  273 |       );
  274 |       return;
  275 |     }
  276 |     const others = pool.filter((e: any) => e.uuid !== plan.assigneeUuid);
  277 |     if (others.length < 2) {
  278 |       test.skip(
  279 |         true,
  280 |         `Need ≥2 more employees in department '${department}' (SERVICE_CODE=${plan.serviceCode}'s department) besides ` +
  281 |           `the seed-plan assignee ${plan.assigneeCode} to build a 2-level reportingTo hierarchy where every ` +
  282 |           `ASSIGN/ESCALATE hop passes PGR's department check — found ${others.length} (${deptCandidates.length} total in department)`,
  283 |       );
  284 |       return;
  285 |     }
  286 | 
  287 |     const supervisor = others[0];
  288 |     const superSupervisor = others[1];
  289 | 
  290 |     // Helper to set reportingTo on an employee's current assignment (idempotent)
  291 |     async function ensureReportingTo(emp: any, reportingToUuid: string): Promise<boolean> {
  292 |       const assignment = (emp.assignments || []).find((a: any) => a.isCurrentAssignment);
  293 |       if (!assignment) return false;
  294 |       if (assignment.reportingTo === reportingToUuid) return true; // already set
  295 | 
  296 |       assignment.reportingTo = reportingToUuid;
  297 |       const resp = await fetch(
  298 |         `${BASE_URL}/egov-hrms/employees/_update?tenantId=${TENANT}`,
```