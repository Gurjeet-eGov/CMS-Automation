# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: employee/escalate-action-521.spec.ts >> employee Escalate popup and the supervisor finishing the workflow >> the Escalate popup has comment and attachment fields, and the timeline shows the escalation @CMS/123
- Location: tests/employee/escalate-action-521.spec.ts:294:7

# Error details

```
Error: the Escalate popup has an attachment (file) field

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e5]:
    - generic [ref=e6]:
      - img "Logo" [ref=e9] [cursor=pointer]
      - generic [ref=e10]:
        - button "admin-one·1 department·1 role" [ref=e13] [cursor=pointer]:
          - generic "admin-one · 1 department · 1 role" [ref=e14]: admin-one·1 department·1 role
        - generic [ref=e18] [cursor=pointer]:
          - generic [ref=e19]: en
          - img [ref=e21]
        - generic [ref=e26] [cursor=pointer]:
          - generic [ref=e27]: C
          - img [ref=e29]
    - generic:
      - generic [ref=e32]:
        - generic [ref=e33]:
          - generic "Home" [ref=e35] [cursor=pointer]:
            - img [ref=e37]
            - generic [ref=e40]: Home
          - generic [ref=e41]:
            - generic [ref=e42]: Complaints
            - generic "File a Complaint" [ref=e44] [cursor=pointer]:
              - img [ref=e46]
              - generic [ref=e49]: File a Complaint
            - generic "Search Complaint" [ref=e51] [cursor=pointer]:
              - img [ref=e53]
              - generic [ref=e56]: Search Complaint
        - generic [ref=e57]:
          - button "Logout" [ref=e58] [cursor=pointer]:
            - img [ref=e59]
            - generic [ref=e62]: Logout
          - img "eGov Foundation" [ref=e64]
      - button "Close sidebar" [expanded] [ref=e65] [cursor=pointer]:
        - img [ref=e66]
    - generic [ref=e68]:
      - generic [ref=e71]:
        - list [ref=e72]:
          - listitem [ref=e73]:
            - link "Home" [ref=e74] [cursor=pointer]:
              - /url: /admin-one/digit-ui/employee
            - generic [ref=e75]: /
          - listitem [ref=e76]:
            - generic [ref=e77]: Complaint Details
        - generic [ref=e78]:
          - banner [ref=e79]:
            - heading "Complaint Details" [level=1] [ref=e80]
          - generic [ref=e82]:
            - generic [ref=e84]:
              - generic [ref=e85]:
                - generic [ref=e86]: Complaint No.
                - generic [ref=e87]: KE-ADMIN-ONE-PGR-2026-12-17-440200
              - generic [ref=e88]:
                - generic [ref=e89]: Authority Type
                - generic [ref=e90]: County Government
              - generic [ref=e91]:
                - generic [ref=e92]: Main Category
                - generic [ref=e93]: Infrastructure
              - generic [ref=e94]:
                - generic [ref=e95]: Sector
                - generic [ref=e96]: Roads
              - generic [ref=e97]:
                - generic [ref=e98]: Complaint Subcategory
                - generic [ref=e99]: Potholes
              - generic [ref=e100]:
                - generic [ref=e101]: Filed Date
                - generic [ref=e102]: 17/12/2026
              - generic [ref=e103]:
                - generic [ref=e104]: Province
                - generic [ref=e105]: Cidade de Maputo
              - generic [ref=e106]:
                - generic [ref=e107]: District
                - generic [ref=e108]: KaNyaka
              - generic [ref=e109]:
                - generic [ref=e110]: Administrative Post
                - generic [ref=e111]: KaNyaka
              - generic [ref=e112]:
                - generic [ref=e113]: Locality
                - generic [ref=e114]: Ridzene
              - generic [ref=e115]:
                - generic [ref=e116]: Current Status
                - generic [ref=e117]: Pending at last mile employee
              - generic [ref=e118]:
                - generic [ref=e119]: Landmark
                - generic [ref=e120]: NA
              - generic [ref=e121]:
                - generic [ref=e122]: Description
                - generic [ref=e123]: cms-123 escalate 2026-12-17T09:43:09.037Z
            - generic [ref=e124]:
              - generic [ref=e126]: Complaint Timeline
              - generic [ref=e129]:
                - generic [ref=e130]:
                  - img [ref=e133]
                  - generic [ref=e138]:
                    - generic [ref=e139]: Escalated
                    - generic [ref=e140]:
                      - generic [ref=e141]: 17/12/2026
                      - generic [ref=e142]: Isabel Come
                      - generic [ref=e143]: "Contact Details: 743120467"
                      - generic [ref=e144]: "Comments : \"UI-ESCALATE 1797500608641\""
                - generic [ref=e146]:
                  - img [ref=e149]
                  - generic [ref=e154]:
                    - generic [ref=e155]: Assigned
                    - generic [ref=e156]:
                      - generic [ref=e157]: 17/12/2026
                      - generic [ref=e158]: Cândida Mucavele
                      - generic [ref=e159]: "Contact Details: 743120455"
                      - generic [ref=e160]: "Comments : \"seed assign\""
                - generic [ref=e162]:
                  - img [ref=e165]
                  - generic [ref=e169]:
                    - generic [ref=e170]: Applied
                    - generic [ref=e171]:
                      - generic [ref=e172]: 17/12/2026
                      - generic [ref=e173]: "707312083"
                      - generic [ref=e174]: "Contact Details: 707312083"
          - button "Take action" [ref=e180] [cursor=pointer]:
            - generic [ref=e181]:
              - heading "Take action" [level=2] [ref=e182]
              - img [ref=e183]
      - img "Powered by DIGIT" [ref=e187] [cursor=pointer]
  - img
```

# Test source

```ts
  216 |       '#521 — Escalate option must appear in the Take action menu when state = PENDINGATLME',
  217 |     ).toBeVisible({ timeout: 8_000 });
  218 |     await escalateOption.click();
  219 |     await page.waitForTimeout(2_000);
  220 | 
  221 |     // ============ Fill comment + submit ============
  222 |     // The comment box IS the #521 regression guard: before the ACTION_CONFIGS
  223 |     // fix, getUpdatedConfig() returned null for ESCALATE and PGRWorkflowModal
  224 |     // short-circuited to an empty modal with no form at all.
  225 |     const comment = `UI-ESCALATE ${Date.now()}`;
  226 |     const commentBox = page.locator('textarea').first();
  227 |     await expect(
  228 |       commentBox,
  229 |       '#521 — Escalate must render its comment form, not an empty no-op modal',
  230 |     ).toBeVisible({ timeout: 10_000 });
  231 |     await commentBox.fill(comment);
  232 | 
  233 |     await expect(page.getByText(/employee name/i)).toHaveCount(0);
  234 |     await page.getByRole('button', { name: /^SUBMIT$|^Submit$/ }).first().click();
  235 | 
  236 |     // ============ Verify a real ESCALATE transition happened ============
  237 |     // This is the load-bearing assertion. Where a self-loop is configured the
  238 |     // applicationStatus check below is trivially satisfied even by a no-op
  239 |     // submit, so the proof that anything happened is a fresh ESCALATE process
  240 |     // instance carrying the comment we just typed.
  241 |     await expect
  242 |       .poll(async () => (await latestProcessInstance(page, lme.token))?.action, {
  243 |         timeout: 25_000,
  244 |         intervals: [1500],
  245 |         message: '#521 — submitting the Escalate modal must drive a real ESCALATE workflow transition',
  246 |       })
  247 |       .toBe('ESCALATE');
  248 | 
  249 |     const latest = await latestProcessInstance(page, lme.token);
  250 |     expect(
  251 |       latest?.comment,
  252 |       '#521 — the Escalate modal\'s comment must reach the workflow, not be dropped by an inert modal',
  253 |     ).toBe(comment);
  254 | 
  255 |     // ============ …landing in the state this deployment configured ============
  256 |     await expect
  257 |       .poll(async () => apiStatus(reader!, COMPLAINT_ID), { timeout: 25_000, intervals: [1500] })
  258 |       .toBe(escalateTarget);
  259 |   });
  260 | });
  261 | 
  262 | /**
  263 |  * Manual cases CMS/123 and CMS/125. Each test seeds its own complaint at
  264 |  * PENDINGATLME through the API, assigned to the seed plan's assignee (the one
  265 |  * beforeAll checked has a reportingTo manager).
  266 |  */
  267 | test.describe('employee Escalate popup and the supervisor finishing the workflow', () => {
  268 |   test.use({ storageState: { cookies: [], origins: [] } });
  269 | 
  270 |   /** The latest workflow step recorded for `srid`. */
  271 |   async function latestStep(token: string, srid: string): Promise<any | null> {
  272 |     const j: any = await fetch(
  273 |       `${BASE_URL}/egov-workflow-v2/egov-wf/process/_search?businessIds=${encodeURIComponent(srid)}&tenantId=${encodeURIComponent(TENANT)}&history=true`,
  274 |       { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker', authToken: token } }) },
  275 |     ).then((r) => r.json());
  276 |     return (j.ProcessInstances ?? [])[0] ?? null;
  277 |   }
  278 | 
  279 |   async function seedAtLme(label: string): Promise<string> {
  280 |     const plan = await resolveSeedPlan();
  281 |     if ('error' in plan) throw new Error(plan.error);
  282 |     const { srid } = await seedComplaintAsCitizen({ description: `${label} ${new Date().toISOString()}` });
  283 |     await driveToPendingAtLme(srid, plan.assigneeUuid);
  284 |     return srid;
  285 |   }
  286 | 
  287 |   async function openAs(page: Page, username: string, password: string, srid: string): Promise<void> {
  288 |     expect(await loginEmployeeBrowser(page, username, password), `digit-ui login failed for ${username}`).toBeTruthy();
  289 |     await page.goto(`${BASE_URL}/${tenantSlug()}/digit-ui/employee/pgr/complaint-details/${srid}`, { waitUntil: 'domcontentloaded', timeout: 30_000 });
  290 |     await page.locator('.digit-viewcard-field-pair, .v2-pgr-details').first().waitFor({ state: 'visible', timeout: 30_000 });
  291 |     await page.waitForTimeout(3_000);
  292 |   }
  293 | 
  294 |   test('the Escalate popup has comment and attachment fields, and the timeline shows the escalation @CMS/123', {
  295 |     tag: ['@persona:employee', '@area:pgr', '@layer:ui', '@kind:regression'],
  296 |     annotation: {
  297 |       type: 'description',
  298 |       description: [
  299 |         'CMS/123: Escalate is listed under Take Action, its popup has comment and attachment fields, and the status and timeline update on submission.',
  300 |         'Steps:',
  301 |         '1. Seed a complaint at PENDINGATLME through the API.',
  302 |         '2. As the LME, open Take Action → Escalate: a comment box and a file input are present.',
  303 |         '3. Submit with a unique comment; the workflow records ESCALATE with that comment.',
  304 |         '4. Reload: a timeline checkpoint shows the comment.',
  305 |       ].join('\n'),
  306 |     },
  307 |   }, async ({ page }) => {
  308 |     requires(test, CAPABILITY, 'employee escalate popup');
  309 |     test.skip(!!seedSkipReason, seedSkipReason);
  310 |     const srid = await seedAtLme('cms-123 escalate');
  311 |     const lme = await getPersona('lme');
  312 |     await openAs(page, lme.username, lme.password, srid);
  313 |     await takeAction(page, /^Escalate$/i);
  314 |     const commentBox = page.locator('textarea').first();
  315 |     await expect(commentBox, 'the Escalate popup has a comment box').toBeVisible({ timeout: 10_000 });
> 316 |     expect.soft(await page.locator('input[type="file"]').count(), 'the Escalate popup has an attachment (file) field').toBeGreaterThan(0);
      |                                                                                                                        ^ Error: the Escalate popup has an attachment (file) field
  317 | 
  318 |     const comment = `UI-ESCALATE ${Date.now()}`;
  319 |     await commentBox.fill(comment);
  320 |     await page.getByRole('button', { name: /^SUBMIT$|^Submit$/ }).first().click();
  321 |     await expect.poll(async () => (await latestStep(lme.token, srid))?.action, { timeout: 25_000, intervals: [1500] }).toBe('ESCALATE');
  322 | 
  323 |     await page.reload({ waitUntil: 'domcontentloaded' });
  324 |     await expect(page.getByText(/Complaint Timeline|CS_COMPLAINT_DETAILS_COMPLAINT_TIMELINE/i).first()).toBeVisible({ timeout: 20_000 });
  325 |     await expect(page.locator('.timeline-subelements').filter({ hasText: comment }), 'the timeline shows the escalation comment').toHaveCount(1);
  326 |   });
  327 | 
  328 |   test('after an escalation, the supervisor resolves the complaint from the employee UI @CMS/125', {
  329 |     tag: ['@persona:employee', '@area:pgr', '@layer:ui', '@kind:lifecycle'],
  330 |     annotation: {
  331 |       type: 'description',
  332 |       description: [
  333 |         'CMS/125: once a complaint is escalated, the supervisor can complete the workflow from their UI.',
  334 |         'Steps:',
  335 |         '1. Seed a complaint at PENDINGATLME and ESCALATE it through the API as the LME.',
  336 |         '2. Find the new holder (the workflow\'s assignee) among the logins the suite knows (env users and PERSONA_CANDIDATES).',
  337 |         '3. As that supervisor, open Take Action → Resolve, comment and submit.',
  338 |         '4. Assert PGR _search shows RESOLVED.',
  339 |       ].join('\n'),
  340 |     },
  341 |   }, async ({ page }) => {
  342 |     requires(test, CAPABILITY, 'supervisor completes the workflow');
  343 |     test.skip(!!seedSkipReason, seedSkipReason);
  344 |     const srid = await seedAtLme('cms-125 supervisor');
  345 |     const lme = await getPersona('lme');
  346 |     const holder = (await getPrincipal(lme.username, lme.password))!;
  347 |     const service = await fetchService(holder, srid);
  348 |     const r = await fetch(`${BASE_URL}/pgr-services/v2/request/_update?tenantId=${encodeURIComponent(TENANT)}`, {
  349 |       method: 'POST',
  350 |       headers: { Authorization: `Bearer ${holder.token}`, 'Content-Type': 'application/json' },
  351 |       body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker', authToken: holder.token, userInfo: holder.userInfo }, service, workflow: { action: 'ESCALATE', comments: 'CMS/125 escalate' } }),
  352 |     });
  353 |     expect(r.ok, `ESCALATE ${srid} as ${lme.username}: HTTP ${r.status} ${r.ok ? '' : (await r.text()).slice(0, 300)}`).toBe(true);
  354 | 
  355 |     const latest = await latestStep(lme.token, srid);
  356 |     expect(latest?.action, 'the latest workflow step is the ESCALATE').toBe('ESCALATE');
  357 |     const supervisorUuid = latest?.assignes?.[0]?.uuid;
  358 |     expect(supervisorUuid, 'the escalation assigned the complaint to a supervisor').toBeTruthy();
  359 |     expect(supervisorUuid, 'the supervisor is not the LME who escalated').not.toBe(holder.userInfo?.uuid);
  360 |     let supervisor: { username: string; password: string } | null = null;
  361 |     for (const c of candidateCredentials()) {
  362 |       const p = await getPrincipal(c.username, c.password);
  363 |       if ((p?.userInfo as { uuid?: string } | undefined)?.uuid === supervisorUuid) { supervisor = c; break; }
  364 |     }
  365 |     test.skip(!supervisor, `the supervisor ${supervisorUuid} on ${TENANT} is not a login the suite knows: add it to PERSONA_CANDIDATES`);
  366 | 
  367 |     await openAs(page, supervisor!.username, supervisor!.password, srid);
  368 |     await takeAction(page, /^resolve$/i);
  369 |     await expect(page.locator('textarea').first(), 'the Resolve popup opens for the supervisor').toBeVisible({ timeout: 10_000 });
  370 |     await page.locator('textarea').first().fill(`UI-SUPERVISOR-RESOLVE ${Date.now()}`);
  371 |     await page.getByRole('button', { name: /^SUBMIT$|^Submit$/ }).first().click();
  372 |     await expect.poll(async () => apiStatus(holder, srid), { timeout: 25_000, intervals: [1500] }).toBe('RESOLVED');
  373 |   });
  374 | });
  375 | 
```