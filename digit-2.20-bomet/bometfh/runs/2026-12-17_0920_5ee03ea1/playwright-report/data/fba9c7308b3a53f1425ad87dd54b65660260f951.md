# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: employee/pgr-details.spec.ts >> employee Complaint Details — CMS sheet cases >> Story 5.actors — each timeline entry names the user who took that action @CMS/137
- Location: tests/employee/pgr-details.spec.ts:560:7

# Error details

```
Error: the ASSIGN entry must name the user who took it

expect(received).toContain(expected) // indexOf

Expected substring: "Benedita Langa"
Received string:    "17/12/2026
Cândida Mucavele
Contact Details: 743120455
Comments : \"seed assign\""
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
          - generic [ref=e27]: B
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
                - generic [ref=e87]: KE-ADMIN-ONE-PGR-2026-12-17-440226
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
                - generic [ref=e117]: Pending for assignment
              - generic [ref=e118]:
                - generic [ref=e119]: Landmark
                - generic [ref=e120]: NA
              - generic [ref=e121]:
                - generic [ref=e122]: Description
                - generic [ref=e123]: PW timeline actors 1797501245977
            - generic [ref=e124]:
              - generic [ref=e126]: Complaint Timeline
              - generic [ref=e129]:
                - generic [ref=e130]:
                  - img [ref=e133]
                  - generic [ref=e138]:
                    - generic [ref=e139]: Reopened
                    - generic [ref=e140]:
                      - generic [ref=e141]: 17/12/2026
                      - generic [ref=e142]: "707312083"
                      - generic [ref=e143]: "Contact Details: 707312083"
                      - generic [ref=e144]: "Comments : \"PW reopen 1797501262535\""
                - generic [ref=e146]:
                  - img [ref=e149]
                  - generic [ref=e154]:
                    - generic [ref=e155]: Resolved
                    - generic [ref=e156]:
                      - generic [ref=e157]: 17/12/2026
                      - generic [ref=e158]: Cândida Mucavele
                      - generic [ref=e159]: "Contact Details: 743120455"
                      - generic [ref=e160]: "Comments : \"seed resolve\""
                - generic [ref=e162]:
                  - img [ref=e165]
                  - generic [ref=e170]:
                    - generic [ref=e171]: Assigned
                    - generic [ref=e172]:
                      - generic [ref=e173]: 17/12/2026
                      - generic [ref=e174]: Cândida Mucavele
                      - generic [ref=e175]: "Contact Details: 743120455"
                      - generic [ref=e176]: "Comments : \"seed assign\""
                - generic [ref=e178]:
                  - img [ref=e181]
                  - generic [ref=e185]:
                    - generic [ref=e186]: Applied
                    - generic [ref=e187]:
                      - generic [ref=e188]: 17/12/2026
                      - generic [ref=e189]: "707312083"
                      - generic [ref=e190]: "Contact Details: 707312083"
          - button "Take action" [ref=e196] [cursor=pointer]:
            - generic [ref=e197]:
              - heading "Take action" [level=2] [ref=e198]
              - img [ref=e199]
      - img "Powered by DIGIT" [ref=e203] [cursor=pointer]
  - img
```

# Test source

```ts
  487 | 
  488 | Steps:
  489 | 1. Upload a photo to filestore and file a complaint with it through the API, the way the citizen wizard attaches photos.
  490 | 2. Sign in as the GRO and open Complaint Details while the complaint waits for assignment; assert the page fetches the filed photo and shows a loaded attachment thumbnail (positive control: attachments render on this page).
  491 | 3. Assign the complaint to the LME through the API.
  492 | 4. For each of the GRO, the LME and the CSR (each login checked once; one login may hold several of these roles), open Complaint Details again and assert the filed photo is still fetched and shown.`,
  493 |     },
  494 |     tag: ['@area:pgr', '@kind:functional', '@layer:ui', '@persona:employee'],
  495 |   }, async ({ page }) => {
  496 |     test.setTimeout(240_000);
  497 |     const photo = await seedOrSkip(() => uploadCitizenPhoto());
  498 |     const { srid } = await seedOrSkip(() => seedComplaintAsCitizen({ description: `PW attachment ${Date.now()}`, photoFileStoreIds: [photo] }));
  499 | 
  500 |     const showsPhoto = async (who: ResolvedPersona, label: string, soft: boolean) => {
  501 |       const requested = trackFilestoreIds(page);
  502 |       await openDetailsAs(page, who, srid);
  503 |       const thumb = page.locator(ATTACHMENT_THUMB).filter({ visible: true }).first();
  504 |       const shown = await thumb.waitFor({ state: 'visible', timeout: 20_000 }).then(() => true, () => false);
  505 |       const ex = soft ? expect.soft : expect;
  506 |       ex(shown, `${label}: the Attachments section must show the citizen's photo`).toBe(true);
  507 |       if (shown) await expect.poll(() => loadedWidth(thumb), { message: `${label}: the attachment must load`, timeout: 15_000 }).toBeGreaterThan(0);
  508 |       ex(requested, `${label}: the page must fetch the photo the citizen filed`).toContain(photo);
  509 |       await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  510 |     };
  511 | 
  512 |     const gro = await getPersona('inbox-viewer');
  513 |     await showsPhoto(gro, 'GRO, before assignment', false);
  514 | 
  515 |     await seedOrSkip(() => driveToPendingAtLme(srid));
  516 |     const checked = new Map<string, string[]>();
  517 |     for (const key of ['inbox-viewer', 'lme', 'csr'] as const) {
  518 |       const who = await getPersona(key);
  519 |       const roles = checked.get(who.username);
  520 |       if (roles) { roles.push(key); continue; }
  521 |       checked.set(who.username, [key]);
  522 |       await showsPhoto(who, `${key}, after assignment`, true);
  523 |     }
  524 |     test.info().annotations.push({ type: 'personas', description: [...checked.values()].map((k) => k.join('+')).join(', ') });
  525 |   });
  526 | 
  527 |   test('Story 5.reopen-photo — the photo a citizen attaches on reopen shows in the timeline @CMS/16', {
  528 |     annotation: {
  529 |       type: 'description',
  530 |       description: `CMS/16: when a citizen reopens a complaint with a photo, employee Complaint Details shows that photo in the timeline (on the reopen entry).
  531 | 
  532 | Steps:
  533 | 1. File a complaint with photo A through the API, assign it, resolve it, then reopen it as the citizen with photo B and a unique comment (all through the API).
  534 | 2. Sign in as the GRO and open Complaint Details; assert the reopen entry (its comment) shows in the timeline (positive control).
  535 | 3. Assert the timeline (not the Attachments section) holds an image.`,
  536 |     },
  537 |     tag: ['@area:pgr', '@kind:functional', '@layer:ui', '@persona:employee'],
  538 |   }, async ({ page }) => {
  539 |     test.setTimeout(240_000);
  540 |     const comment = `PW reopen photo ${Date.now()}`;
  541 |     const [photoA, photoB] = await seedOrSkip(() => Promise.all([uploadCitizenPhoto(), uploadCitizenPhoto()]));
  542 |     const { srid } = await seedOrSkip(() => seedComplaintAsCitizen({ description: `PW reopen photo complaint ${Date.now()}`, photoFileStoreIds: [photoA] }));
  543 |     await seedOrSkip(async () => { await driveToPendingAtLme(srid); await driveToResolved(srid); await driveToReopened(srid, [photoB], comment); });
  544 | 
  545 |     await openDetailsAs(page, await getPersona('inbox-viewer'), srid);
  546 |     await expect(page.locator('.timeline-subelements').filter({ hasText: comment }), 'the reopen entry must show in the timeline').toHaveCount(1, { timeout: 20_000 });
  547 | 
  548 |     // Images inside the timeline: the smallest element holding every timeline entry.
  549 |     const inTimeline = await page.evaluate(() => {
  550 |       const entries = Array.from(document.querySelectorAll('.timeline-subelements'));
  551 |       let box: Element | null = entries[0]?.parentElement ?? null;
  552 |       while (box && !entries.every((e) => box!.contains(e))) box = box.parentElement;
  553 |       if (!box || box.querySelector('.digit-viewcard-field-pair')) return { isolated: false, images: 0 };
  554 |       return { isolated: true, images: box.querySelectorAll('img').length };
  555 |     });
  556 |     expect(inTimeline.isolated, 'the timeline must be a section of its own (not the details card)').toBe(true);
  557 |     expect(inTimeline.images, 'the reopen photo must show in the timeline').toBeGreaterThan(0);
  558 |   });
  559 | 
  560 |   test('Story 5.actors — each timeline entry names the user who took that action @CMS/137', {
  561 |     annotation: {
  562 |       type: 'description',
  563 |       description: `CMS/137: the timeline shows, for each action, the name of the user who performed it (not the assignee); the ASSIGN entry also names the employee it was assigned to.
  564 | 
  565 | Steps:
  566 | 1. File a complaint through the API, then assign it (GRO), resolve it (LME) and reopen it (citizen), each with its own comment.
  567 | 2. Read the complaint's workflow record: for each step, the user who took it (assigner), the comment, and for ASSIGN the assignee.
  568 | 3. Sign in as the GRO and open Complaint Details.
  569 | 4. For each step with a comment, find its timeline entry by the comment (positive control) and assert the entry shows the name of the user who took that step.
  570 | 5. The ASSIGN entry also shows the name of the employee it was assigned to.`,
  571 |     },
  572 |     tag: ['@area:pgr', '@kind:functional', '@layer:ui', '@persona:employee'],
  573 |   }, async ({ page }) => {
  574 |     test.setTimeout(240_000);
  575 |     const { srid } = await seedOrSkip(() => seedComplaintAsCitizen({ description: `PW timeline actors ${Date.now()}` }));
  576 |     await seedOrSkip(async () => { await driveToPendingAtLme(srid); await driveToResolved(srid); await driveToReopened(srid, undefined, `PW reopen ${Date.now()}`); });
  577 | 
  578 |     const gro = await getPersona('inbox-viewer');
  579 |     const steps = (await workflowSteps(gro.token, srid)).filter((s) => s.comment && s.assigner?.name);
  580 |     expect(steps.map((s) => s.action).sort(), 'the workflow record must hold the three commented steps').toEqual(['ASSIGN', 'REOPEN', 'RESOLVE']);
  581 | 
  582 |     await openDetailsAs(page, gro, srid);
  583 |     for (const step of steps) {
  584 |       const entry = page.locator('.timeline-subelements').filter({ hasText: step.comment });
  585 |       await expect(entry, `the ${step.action} entry must show in the timeline`).toHaveCount(1, { timeout: 20_000 });
  586 |       const text = (await entry.innerText()).normalize('NFC');
> 587 |       expect.soft(text, `the ${step.action} entry must name the user who took it`).toContain(String(step.assigner.name).normalize('NFC'));
      |                                                                                    ^ Error: the ASSIGN entry must name the user who took it
  588 |       if (step.action === 'ASSIGN') {
  589 |         const assignee = String(step.assignes?.[0]?.name ?? '').normalize('NFC');
  590 |         expect(assignee, 'the workflow record names the assignee').toBeTruthy();
  591 |         expect.soft(text, 'the ASSIGN entry must also name the employee it was assigned to').toContain(assignee);
  592 |       }
  593 |     }
  594 |   });
  595 | });
  596 | 
```