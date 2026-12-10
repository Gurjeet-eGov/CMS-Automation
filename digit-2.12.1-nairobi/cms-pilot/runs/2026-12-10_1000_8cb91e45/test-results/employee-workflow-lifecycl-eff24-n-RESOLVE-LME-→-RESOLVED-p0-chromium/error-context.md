# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: employee/workflow-lifecycle-ui.spec.ts >> employee PGR lifecycle through the Take-Action UI >> ASSIGN (GRO) → PENDINGATLME, then RESOLVE (LME) → RESOLVED @p0
- Location: tests/employee/workflow-lifecycle-ui.spec.ts:101:7

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: "RESOLVED"
Received: "PENDINGATLME"

Call Log:
- Timeout 25000ms exceeded while waiting on the predicate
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
        - generic "Phillip Ocharo Oigo" [ref=e17]: Hello, Director - Investigation & Information Analysis
      - generic [ref=e19]:
        - img [ref=e20]
        - text: 10 Dec 2026, 10:52 AM
      - button "English" [ref=e25] [cursor=pointer]:
        - text: English
        - img [ref=e26]
      - button "P" [ref=e30] [cursor=pointer]:
        - generic [ref=e31]: P
        - img [ref=e32]
  - generic [ref=e35]:
    - img [ref=e39] [cursor=pointer]
    - img [ref=e45] [cursor=pointer]
    - img [ref=e51] [cursor=pointer]
  - generic [ref=e57]:
    - list [ref=e58]:
      - listitem [ref=e59]:
        - link "Home" [ref=e60] [cursor=pointer]:
          - /url: /digit-ui/employee
        - generic [ref=e61]: /
      - listitem [ref=e62]:
        - generic [ref=e63]: Complaint Details
    - generic [ref=e64]:
      - banner [ref=e65]:
        - heading "Complaint Details" [level=1] [ref=e66]
      - generic [ref=e68]:
        - img [ref=e69]
        - generic [ref=e167]: No Results Found
      - button "Take action" [ref=e172] [cursor=pointer]:
        - generic [ref=e173]:
          - heading "Take action" [level=2] [ref=e174]
          - img [ref=e175]
      - generic [ref=e179]:
        - generic [ref=e180]:
          - heading "Resolve Complaint" [level=1] [ref=e182]
          - img [ref=e186]
        - generic [ref=e188]:
          - generic [ref=e190]:
            - generic [ref=e193]:
              - banner [ref=e194]:
                - generic [ref=e196]: Attachments (Optional)
              - generic [ref=e198]:
                - button
                - 'button "Drag and drop files here or Choose files Accepted formats: JPG, PNG, PDF, DOC, DOCX, XLS, XLSX, MP4, MOV, AVI, MKV (max 5 MB per file)" [ref=e199] [cursor=pointer]':
                  - img [ref=e201]
                  - generic [ref=e204]: Drag and drop files here or
                  - generic [ref=e205]: Choose files
                  - paragraph [ref=e206]: "Accepted formats: JPG, PNG, PDF, DOC, DOCX, XLS, XLSX, MP4, MOV, AVI, MKV (max 5 MB per file)"
            - generic [ref=e209]:
              - banner [ref=e210]:
                - generic [ref=e211]:
                  - generic [ref=e212]: Comments
                  - generic [ref=e213]: "*"
              - textbox "Comments" [ref=e216]:
                - /placeholder: ""
                - text: UI-RESOLVE 1796899883020
          - generic [ref=e217]:
            - button "Cancel" [ref=e218]:
              - heading "Cancel" [level=2] [ref=e219]
            - button "SUBMIT" [active] [ref=e220] [cursor=pointer]:
              - heading "SUBMIT" [level=2] [ref=e221]
```

# Test source

```ts
  60  |   try {
  61  |     // getPersona throws (rather than returning null) when nobody on this
  62  |     // deployment carries PGR_LME — caught below and reported as a normal
  63  |     // skip reason, same as every other setup failure in this block.
  64  |     const lme = await getPersona('lme');
  65  |     lmeUser = lme.username;
  66  |     lmePass = lme.password;
  67  | 
  68  |     const created = await seedComplaintAsCitizen({ description: `lifecycle-ui seed ${new Date().toISOString()}` });
  69  |     srid = created.srid;
  70  |     if (created.status !== 'PENDINGFORASSIGNMENT') {
  71  |       setupSkip = `seed landed at ${created.status}, not PENDINGFORASSIGNMENT`;
  72  |     }
  73  |   } catch (err: any) {
  74  |     setupSkip = `seed failed: ${err?.message?.slice(0, 200)}`;
  75  |   }
  76  | });
  77  | 
  78  | /** Fresh browser context + page logged in as `user`, opened on the complaint
  79  |  *  detail page. A dedicated context per principal guarantees the session
  80  |  *  actually switches (re-injecting storage on a live SPA page does not
  81  |  *  reliably swap the logged-in employee). */
  82  | async function openDetailsAs(browser: Browser, user: string, pass: string): Promise<Page> {
  83  |   const ctx = await browser.newContext();
  84  |   const page = await ctx.newPage();
  85  |   const ok = await loginEmployeeBrowser(page, user, pass);
  86  |   test.skip(!ok, `login failed for ${user}`);
  87  |   await page.goto(`${BASE_URL}/digit-ui/employee/pgr/complaint-details/${srid}`, { waitUntil: 'domcontentloaded', timeout: 30_000 });
  88  |   await page.locator('.digit-viewcard-field-pair, .v2-pgr-details').first().waitFor({ state: 'visible', timeout: 30_000 });
  89  |   await page.waitForTimeout(3_000);
  90  |   return page;
  91  | }
  92  | 
  93  | async function timelineText(page: Page): Promise<string> {
  94  |   await expect(page.getByText('Complaint Timeline', { exact: true })).toBeVisible({ timeout: 10_000 });
  95  |   return (await page.locator('body').innerText());
  96  | }
  97  | 
  98  | test.describe('employee PGR lifecycle through the Take-Action UI', () => {
  99  |   test.use({ storageState: { cookies: [], origins: [] } });
  100 | 
  101 |   test('ASSIGN (GRO) → PENDINGATLME, then RESOLVE (LME) → RESOLVED @p0', { tag: ['@persona:employee'] }, async ({ browser }) => {
  102 |     test.skip(!!setupSkip, setupSkip);
  103 |     expect(srid).not.toBe('');
  104 | 
  105 |     const assignComment = `UI-ASSIGN ${Date.now()}`;
  106 |     const resolveComment = `UI-RESOLVE ${Date.now()}`;
  107 | 
  108 |     // ---------- 1. ASSIGN as GRO ----------
  109 |     let page = await openDetailsAs(browser, actorUser, actorPass);
  110 |     expect(await apiStatus(reader!, srid)).toBe('PENDINGFORASSIGNMENT');
  111 | 
  112 |     await takeAction(page, /^assign$/i);
  113 |     await expect(page.getByText(/Assign Complaint|CS_ACTION_ASSIGN/i).first()).toBeVisible({ timeout: 10_000 });
  114 | 
  115 |     // Pick the (first) LME assignee from the department-grouped picker.
  116 |     const empInput = page.locator('.digit-dropdown-employee-select-wrap input[type="text"]').first();
  117 |     await empInput.click();
  118 |     await page.waitForTimeout(800);
  119 |     // NOTE (2026-08-10): this currently fails on a tenant that has any DEACTIVATED
  120 |     // employee, and the failure is an APP DEFECT, not a test bug — left red on
  121 |     // purpose so it keeps reporting.
  122 |     //
  123 |     // admin/employees "5. deactivate" leaves PW_* employees with
  124 |     // eg_hrms_employee.active=false AND eg_user.active=false. The Take-Action
  125 |     // ASSIGN dropdown still OFFERS them; picking one makes PGR reject the assign:
  126 |     //     400 INVALID UUID "User not found for uuid: b8981ea2-..."
  127 |     //     (= PW_D645324A_EMPROLE, inactive in both tables)
  128 |     // so the complaint stays PENDINGFORASSIGNMENT and this poll times out.
  129 |     // The dropdown must exclude inactive employees. Any real operator hits this
  130 |     // the moment their tenant has ever deactivated staff.
  131 |     //
  132 |     // Deliberately NOT worked around here: employee display names are encrypted
  133 |     // at rest (eg_user.name is ciphertext), so the test cannot filter options by
  134 |     // text without decrypting, and picking "some other option" would hide a
  135 |     // defect that affects real users.
  136 |     const empOption = page.locator('.main-option').first();
  137 |     if (await empOption.count()) await empOption.click();
  138 |     else { await empInput.press('ArrowDown'); await empInput.press('Enter'); }
  139 |     await page.waitForTimeout(500);
  140 | 
  141 |     await page.locator('textarea').first().fill(assignComment);
  142 |     await page.getByRole('button', { name: /^SUBMIT$|^Submit$/ }).first().click();
  143 | 
  144 |     await expect.poll(async () => apiStatus(reader!, srid), { timeout: 25_000, intervals: [1500] })
  145 |       .toBe('PENDINGATLME');
  146 | 
  147 |     // Comment on the timeline.
  148 |     await page.reload({ waitUntil: 'domcontentloaded' });
  149 |     await page.waitForTimeout(3_000);
  150 |     expect(await timelineText(page)).toContain(assignComment);
  151 |     await page.context().close();
  152 | 
  153 |     // ---------- 2. RESOLVE as LME (fresh session) ----------
  154 |     page = await openDetailsAs(browser, lmeUser, lmePass);
  155 |     await takeAction(page, /^resolve$/i);
  156 |     await expect(page.getByText(/PGR_ACTION_RESOLVE|Resolve Complaint|Resolve/i).first()).toBeVisible({ timeout: 10_000 });
  157 |     await page.locator('textarea').first().fill(resolveComment);
  158 |     await page.getByRole('button', { name: /^SUBMIT$|^Submit$/ }).first().click();
  159 | 
> 160 |     await expect.poll(async () => apiStatus(reader!, srid), { timeout: 25_000, intervals: [1500] })
      |     ^ Error: expect(received).toBe(expected) // Object.is equality
  161 |       .toBe('RESOLVED');
  162 | 
  163 |     await page.reload({ waitUntil: 'domcontentloaded' });
  164 |     await page.waitForTimeout(3_000);
  165 |     expect(await timelineText(page)).toContain(resolveComment);
  166 |     await page.context().close();
  167 |   });
  168 | });
  169 | 
```