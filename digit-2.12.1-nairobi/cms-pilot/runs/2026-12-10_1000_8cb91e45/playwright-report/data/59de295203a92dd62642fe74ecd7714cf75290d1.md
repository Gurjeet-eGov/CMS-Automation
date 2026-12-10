# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: employee/pgr-details.spec.ts >> PGR complaint details — Flow 5 render slice >> Story 5.description — a description with a colon shows in full @ADH/001
- Location: tests/employee/pgr-details.spec.ts:354:7

# Error details

```
Error: where the page shows "no water supply since morning." it must show the full description "RCA e2e dry run: no water supply since morning.": the text before the colon is missing

expect(received).toBe(expected) // Object.is equality

Expected: 2
Received: 1
```

# Page snapshot

```yaml
- generic [ref=e5]:
  - generic [ref=e6]:
    - generic [ref=e7]:
      - img "Logo" [ref=e9] [cursor=pointer]
      - generic [ref=e10]: NAIROBI CITY COUNTY GOVERNMENT
    - generic [ref=e11]:
      - generic [ref=e13]:
        - img [ref=e14]
        - generic "Honaline Chelangat" [ref=e17]: Hello, Call Centre Employee
      - generic [ref=e19]:
        - img [ref=e20]
        - text: 10 Dec 2026, 10:45 AM
      - button "English" [ref=e25] [cursor=pointer]:
        - text: English
        - img [ref=e26]
      - button "H" [ref=e30] [cursor=pointer]:
        - generic [ref=e31]: H
        - img [ref=e32]
  - generic [ref=e35]:
    - img [ref=e39] [cursor=pointer]
    - img [ref=e45] [cursor=pointer]
    - img [ref=e50] [cursor=pointer]
    - img [ref=e56] [cursor=pointer]
  - generic [ref=e62]:
    - list [ref=e63]:
      - listitem [ref=e64]:
        - link "Home" [ref=e65] [cursor=pointer]:
          - /url: /digit-ui/employee
        - generic [ref=e66]: /
      - listitem [ref=e67]:
        - generic [ref=e68]: Complaint Details
    - generic [ref=e69]:
      - banner [ref=e70]:
        - heading "Complaint Details" [level=1] [ref=e71]
        - generic [ref=e72]:
          - button "Download Application" [disabled]:
            - img
            - text: Download Application
      - generic [ref=e74]:
        - generic [ref=e76]:
          - generic [ref=e77]:
            - generic [ref=e78]: Complaint No.
            - generic [ref=e79]: CMS-2026-863
          - generic [ref=e80]:
            - generic [ref=e81]: Complaint Type
            - generic [ref=e82]: Security
          - generic [ref=e83]:
            - generic [ref=e84]: Complaint Sub-Type
            - generic [ref=e85]: Fake county website
          - generic [ref=e86]:
            - generic [ref=e87]: Filed Date
            - generic [ref=e88]: 10/12/2026
          - generic [ref=e89]:
            - generic [ref=e90]: County
            - generic [ref=e91]: Nairobi City
          - generic [ref=e92]:
            - generic [ref=e93]: Subcounty
            - generic [ref=e94]: Lang'ata
          - generic [ref=e95]:
            - generic [ref=e96]: Ward
            - generic [ref=e97]: Nyayo Highrise
          - generic [ref=e98]:
            - generic [ref=e99]: Current Status
            - generic [ref=e100]: Pending for assignment
          - generic [ref=e101]:
            - generic [ref=e102]: Landmark
            - generic [ref=e103]: NA
          - generic [ref=e104]:
            - generic [ref=e105]: Description
            - generic [ref=e106]: no water supply since morning.
        - generic [ref=e107]:
          - generic [ref=e109]: Complaint Timeline
          - generic [ref=e113]:
            - img [ref=e116]
            - generic [ref=e120]:
              - generic [ref=e121]: Applied
              - generic [ref=e122]:
                - generic [ref=e123]: 10/12/2026
                - generic [ref=e124]: E2E-Citizen-1796896836959
                - generic [ref=e125]: "Contact Details: 732487674"
      - button "Take action" [ref=e131] [cursor=pointer]:
        - generic [ref=e132]:
          - heading "Take action" [level=2] [ref=e133]
          - img [ref=e134]
```

# Test source

```ts
  289 |     // is `t("ES_COMMON_TAKE_ACTION")`, which is localized per deployment
  290 |     // (and renders the raw key on tenants whose localization seed omits
  291 |     // it), so pinning the English "Take Action" string is non-portable.
  292 |     // Target the SubmitBar structurally instead: the details page has a
  293 |     // single ActionBar submit button, present iff the next-actions gate
  294 |     // passes.
  295 |     const takeAction = page.locator(
  296 |       '.digit-action-bar-wrap button, .action-bar-wrap button, .action-bar-wrap button.submit-bar',
  297 |     );
  298 |     await expect(takeAction.first()).toBeVisible({ timeout: 10_000 });
  299 |     await expect(takeAction.first()).toBeEnabled();
  300 |   });
  301 | 
  302 |   test('Story 5.location — optional coordinates hide/show the complete location card (#1750)', {
  303 |     annotation: {
  304 |       type: 'description',
  305 |       description: `Files one complaint with no geoLocation and one at latitude=0/longitude=36.8, then opens each through employee PGR details. The missing location must render neither the card heading nor a map; the equator point must render both. This keeps employee details aligned with the citizen detail contract and prevents truthiness checks from rejecting a valid zero-axis coordinate.`,
  306 |     },
  307 |     tag: ['@area:pgr', '@ccrs:1750', '@kind:regression', '@layer:ui', '@persona:employee'],
  308 |   }, async ({ page }) => {
  309 |     test.setTimeout(180_000);
  310 | 
  311 |     let missingId: string;
  312 |     let equatorId: string;
  313 |     try {
  314 |       const [missing, equator] = await Promise.all([
  315 |         seedComplaintAsCitizen({
  316 |           description: 'PW #1750 employee detail without geo-location',
  317 |           geoLocation: {},
  318 |         }),
  319 |         seedComplaintAsCitizen({
  320 |           description: 'PW #1750 employee detail equator geo-location',
  321 |           geoLocation: { latitude: 0, longitude: 36.8 },
  322 |         }),
  323 |       ]);
  324 |       missingId = missing.srid;
  325 |       equatorId = equator.srid;
  326 |     } catch (error) {
  327 |       test.skip(true, `complaint create blocked on this deployment: ${(error as Error).message.slice(0, 200)}`);
  328 |       return;
  329 |     }
  330 | 
  331 |     await page.route('https://nominatim.openstreetmap.org/reverse**', (route) =>
  332 |       route.fulfill({
  333 |         status: 200,
  334 |         contentType: 'application/json',
  335 |         body: JSON.stringify({ display_name: 'Playwright employee coordinate contract' }),
  336 |       }),
  337 |     );
  338 |     const locationHeading = () =>
  339 |       page.getByText(/^(Complaint Location|CS_COMPLAINT_LOCATION)$/i, { exact: true });
  340 |     const locationMarker = () => page.locator('.leaflet-container .leaflet-marker-icon');
  341 | 
  342 |     await openDetails(page, missingId, 'fresh no-location fixture creation failed');
  343 |     await expect(
  344 |       locationHeading(),
  345 |       'employee details must hide the complete location card when coordinates are absent',
  346 |     ).toHaveCount(0);
  347 |     await expect(locationMarker()).toHaveCount(0);
  348 | 
  349 |     await openDetails(page, equatorId, 'fresh equator fixture creation failed');
  350 |     await expect(locationHeading(), 'employee details must accept latitude=0').toBeVisible();
  351 |     await expect(locationMarker()).toHaveCount(1);
  352 |   });
  353 | 
  354 |   test('Story 5.description — a description with a colon shows in full @ADH/001', {
  355 |     annotation: {
  356 |       type: 'description',
  357 |       description: `ADH/001 (CMS AdHoc Tests): a complaint whose description contains a colon shows the whole description on employee Complaint Details, not only the text after the colon. The citizen view is checked in citizen/complaint-detail-page.spec.ts.
  358 | 
  359 | Steps:
  360 | 1. File a complaint through the API as the suite's citizen with the description "RCA e2e dry run: no water supply since morning.".
  361 | 2. Sign in as an employee who can open the complaint: the employee who works the inbox (a GRO whose jurisdiction covers the complaint's ward) when this deployment has one, else the first other employee login with a complaint-handling role (GRO first; not the admin) whose complaint search returns it. Open the complaint's Complaint Details page; assert the complaint number shows (positive control).
  362 | 3. Wait for "no water supply since morning." to show, then assert that wherever the page shows it, "RCA e2e dry run:" comes with it (the full description).`,
  363 |     },
  364 |     tag: ['@area:pgr', '@kind:regression', '@layer:ui', '@persona:employee'],
  365 |   }, async ({ page }) => {
  366 |     test.setTimeout(180_000);
  367 |     const description = 'RCA e2e dry run: no water supply since morning.';
  368 | 
  369 |     let srid: string;
  370 |     try {
  371 |       srid = (await seedComplaintAsCitizen({ description })).srid;
  372 |     } catch (error) {
  373 |       test.skip(true, `complaint create blocked on this deployment: ${(error as Error).message.slice(0, 200)}`);
  374 |       return;
  375 |     }
  376 | 
  377 |     await openDetails(page, srid, 'fresh complaint creation failed', await employeeWhoCanOpen(srid));
  378 |     await expect(page.getByText(srid).first(), `employee details must show complaint ${srid} (positive control)`).toBeVisible({ timeout: 30_000 });
  379 | 
  380 |     // Wherever the page shows the text after the colon, the text before it comes too.
  381 |     const afterColon = description.slice(description.indexOf(':') + 1).trim();
  382 |     const pageText = async () => (await page.locator('body').innerText()).replace(/\s+/g, ' ');
  383 |     await expect.poll(async () => (await pageText()).includes(afterColon), {
  384 |       message: `the description must be on the page (positive control: "${afterColon}")`,
  385 |       timeout: 30_000,
  386 |     }).toBe(true);
  387 |     const shown = await pageText();
  388 |     expect(shown.split(description).length, `where the page shows "${afterColon}" it must show the full description "${description}": the text before the colon is missing`)
> 389 |       .toBe(shown.split(afterColon).length);
      |        ^ Error: where the page shows "no water supply since morning." it must show the full description "RCA e2e dry run: no water supply since morning.": the text before the colon is missing
  390 |   });
  391 | });
  392 | 
  393 | /** Roles that work complaints; an employee holding none of them is not asked to open one. */
  394 | const COMPLAINT_ROLES = ['GRO', 'DGRO', 'PGR_LME', 'CSR', 'SUPERVISOR'];
  395 | 
  396 | /**
  397 |  * Story 5.description's employee: one who can open the complaint. The inbox
  398 |  * viewer when this deployment has one; else the first other employee login
  399 |  * (GROs first, never the admin) holding a complaint role whose complaint search
  400 |  * returns the complaint. Skips, with the count tried, when none can.
  401 |  */
  402 | async function employeeWhoCanOpen(srid: string): Promise<ResolvedPersona> {
  403 |   const viewer = await resolvePersona('inbox-viewer');
  404 |   if (viewer) return viewer;
  405 |   const people: ResolvedPersona[] = [];
  406 |   for (const c of candidateCredentials()) {
  407 |     if (c.username === ADMIN_USER) continue;
  408 |     const p = await resolveCredential(c.username, c.password);
  409 |     if (p && p.roles.some((r) => COMPLAINT_ROLES.includes(r))) people.push(p);
  410 |   }
  411 |   people.sort((x, y) => Number(!x.roles.includes('GRO')) - Number(!y.roles.includes('GRO')));
  412 |   const canSee = async (p: ResolvedPersona) => {
  413 |     const r = await fetch(`${BASE_URL}/pgr-services/v2/request/_search?tenantId=${encodeURIComponent(TENANT)}&serviceRequestId=${encodeURIComponent(srid)}`, {
  414 |       method: 'POST',
  415 |       headers: { Authorization: `Bearer ${p.token}`, 'Content-Type': 'application/json' },
  416 |       body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker', authToken: p.token, userInfo: p.userInfo } }),
  417 |     }).catch(() => null);
  418 |     const j = r?.ok ? ((await r.json().catch(() => null)) as any) : null;
  419 |     return (j?.ServiceWrappers?.length ?? 0) > 0;
  420 |   };
  421 |   // A fresh complaint can take a few seconds to show in the search.
  422 |   for (let pass = 0; pass < 3; pass++) {
  423 |     for (const p of people) if (await canSee(p)) return p;
  424 |     await new Promise((r) => setTimeout(r, 5_000));
  425 |   }
  426 |   test.skip(true, `no employee login on ${TENANT} can open the fresh complaint: no inbox viewer, and none of the ${people.length} other employee login(s) with a complaint role finds it in the complaint search`);
  427 |   throw new Error('unreachable');
  428 | }
  429 | 
```