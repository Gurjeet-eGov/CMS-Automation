# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: citizen/track-my-complaint.spec.ts >> Citizen track-complaint >> My Complaints list shows the seeded complaint with OPEN badge
- Location: tests/citizen/track-my-complaint.spec.ts:36:7

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('body')
Timeout: 15000ms
Expected pattern: /OPEN/
Received string:  "···
  EnglishEE2E-Citizen-1796896836959732487674Citizen Complaint Resolution SystemEdit ProfileLogoutHELPLINE0000000000BackMy ComplaintsFile a ComplaintFake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-88310-Dec-2026Fake county websitePENDING AT LAST MILE EMPLOYEEComplaint No: CMS-2026-88210-Dec-2026Fake county websitePENDING AT LAST MILE EMPLOYEEComplaint No: CMS-2026-88110-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-88010-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-87910-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-87810-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-87710-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-87610-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-87410-Dec-2026Fake county websitePENDING AT LAST MILE EMPLOYEEComplaint No: CMS-2026-87310-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-86310-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-86210-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-86110-Dec-2026Fake county websitePENDING AT LAST MILE EMPLOYEEComplaint No: CMS-2026-86010-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-85910-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-85810-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-85710-Dec-2026Fake county websitePENDING AT LAST MILE EMPLOYEEComplaint No: CMS-2026-85610-Dec-2026Fake county websitePENDING AT LAST MILE EMPLOYEEComplaint No: CMS-2026-85510-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-85410-Dec-2026············
"

Call log:
  - Expect "toContainText" with timeout 15000ms
  - waiting for locator('body')
    19 × locator resolved to <body>…</body>
       - unexpected value "
  
  EnglishEE2E-Citizen-1796896836959732487674Citizen Complaint Resolution SystemEdit ProfileLogoutHELPLINE0000000000BackMy ComplaintsFile a ComplaintFake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-88310-Dec-2026Fake county websitePENDING AT LAST MILE EMPLOYEEComplaint No: CMS-2026-88210-Dec-2026Fake county websitePENDING AT LAST MILE EMPLOYEEComplaint No: CMS-2026-88110-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-88010-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-87910-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-87810-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-87710-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-87610-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-87410-Dec-2026Fake county websitePENDING AT LAST MILE EMPLOYEEComplaint No: CMS-2026-87310-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-86310-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-86210-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-86110-Dec-2026Fake county websitePENDING AT LAST MILE EMPLOYEEComplaint No: CMS-2026-86010-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-85910-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-85810-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-85710-Dec-2026Fake county websitePENDING AT LAST MILE EMPLOYEEComplaint No: CMS-2026-85610-Dec-2026Fake county websitePENDING AT LAST MILE EMPLOYEEComplaint No: CMS-2026-85510-Dec-2026Fake county websitePENDING FOR ASSIGNMENTComplaint No: CMS-2026-85410-Dec-2026
  
  
  



"

```

# Page snapshot

```yaml
- generic [ref=e5]:
  - generic [ref=e7] [cursor=pointer]:
    - generic [ref=e8]:
      - img "Logo" [ref=e9]
      - heading [level=3]
    - generic [ref=e13]:
      - generic [ref=e14]: English
      - img [ref=e16]
  - generic [ref=e19]:
    - complementary [ref=e20]:
      - generic [ref=e21]:
        - generic [ref=e23]: E
        - generic [ref=e24]: E2E-Citizen-1796896836959
        - generic [ref=e25]: "732487674"
      - navigation "Sidebar navigation" [ref=e26]:
        - link "Citizen Complaint Resolution System" [ref=e27] [cursor=pointer]:
          - /url: /digit-ui/citizen/pgr-home
          - img [ref=e29]
          - generic [ref=e31]: Citizen Complaint Resolution System
        - link "Edit Profile" [ref=e32] [cursor=pointer]:
          - /url: /digit-ui/citizen/user/profile
          - img [ref=e33]
          - generic [ref=e36]: Edit Profile
        - button "Logout" [ref=e37] [cursor=pointer]:
          - img [ref=e38]
          - generic [ref=e41]: Logout
        - button "HELPLINE 0000000000" [ref=e42] [cursor=pointer]:
          - img [ref=e43]
          - generic [ref=e46]:
            - generic [ref=e47]: HELPLINE
            - generic [ref=e48]: "0000000000"
    - generic [ref=e49]:
      - generic [ref=e50] [cursor=pointer]:
        - img [ref=e51]
        - paragraph [ref=e54]: Back
      - generic [ref=e55]:
        - banner [ref=e56]:
          - heading "My Complaints" [level=1] [ref=e57]
          - button "File a Complaint" [ref=e58]:
            - img [ref=e59]
            - text: File a Complaint
        - generic [ref=e63]:
          - 'button "Fake county website PENDING FOR ASSIGNMENT Complaint No: CMS-2026-883 10-Dec-2026" [ref=e64] [cursor=pointer]':
            - generic [ref=e65]:
              - generic [ref=e66]:
                - generic [ref=e67]:
                  - heading "Fake county website" [level=3] [ref=e68]
                  - generic [ref=e69]: PENDING FOR ASSIGNMENT
                - generic [ref=e70]:
                  - generic [ref=e71]:
                    - generic [ref=e72]: "Complaint No:"
                    - text: CMS-2026-883
                  - generic [ref=e73]: 10-Dec-2026
              - img [ref=e74]
          - 'button "Fake county website PENDING AT LAST MILE EMPLOYEE Complaint No: CMS-2026-882 10-Dec-2026" [ref=e76] [cursor=pointer]':
            - generic [ref=e77]:
              - generic [ref=e78]:
                - generic [ref=e79]:
                  - heading "Fake county website" [level=3] [ref=e80]
                  - generic [ref=e81]: PENDING AT LAST MILE EMPLOYEE
                - generic [ref=e82]:
                  - generic [ref=e83]:
                    - generic [ref=e84]: "Complaint No:"
                    - text: CMS-2026-882
                  - generic [ref=e85]: 10-Dec-2026
              - img [ref=e86]
          - 'button "Fake county website PENDING AT LAST MILE EMPLOYEE Complaint No: CMS-2026-881 10-Dec-2026" [ref=e88] [cursor=pointer]':
            - generic [ref=e89]:
              - generic [ref=e90]:
                - generic [ref=e91]:
                  - heading "Fake county website" [level=3] [ref=e92]
                  - generic [ref=e93]: PENDING AT LAST MILE EMPLOYEE
                - generic [ref=e94]:
                  - generic [ref=e95]:
                    - generic [ref=e96]: "Complaint No:"
                    - text: CMS-2026-881
                  - generic [ref=e97]: 10-Dec-2026
              - img [ref=e98]
          - 'button "Fake county website PENDING FOR ASSIGNMENT Complaint No: CMS-2026-880 10-Dec-2026" [ref=e100] [cursor=pointer]':
            - generic [ref=e101]:
              - generic [ref=e102]:
                - generic [ref=e103]:
                  - heading "Fake county website" [level=3] [ref=e104]
                  - generic [ref=e105]: PENDING FOR ASSIGNMENT
                - generic [ref=e106]:
                  - generic [ref=e107]:
                    - generic [ref=e108]: "Complaint No:"
                    - text: CMS-2026-880
                  - generic [ref=e109]: 10-Dec-2026
              - img [ref=e110]
          - 'button "Fake county website PENDING FOR ASSIGNMENT Complaint No: CMS-2026-879 10-Dec-2026" [ref=e112] [cursor=pointer]':
            - generic [ref=e113]:
              - generic [ref=e114]:
                - generic [ref=e115]:
                  - heading "Fake county website" [level=3] [ref=e116]
                  - generic [ref=e117]: PENDING FOR ASSIGNMENT
                - generic [ref=e118]:
                  - generic [ref=e119]:
                    - generic [ref=e120]: "Complaint No:"
                    - text: CMS-2026-879
                  - generic [ref=e121]: 10-Dec-2026
              - img [ref=e122]
          - 'button "Fake county website PENDING FOR ASSIGNMENT Complaint No: CMS-2026-878 10-Dec-2026" [ref=e124] [cursor=pointer]':
            - generic [ref=e125]:
              - generic [ref=e126]:
                - generic [ref=e127]:
                  - heading "Fake county website" [level=3] [ref=e128]
                  - generic [ref=e129]: PENDING FOR ASSIGNMENT
                - generic [ref=e130]:
                  - generic [ref=e131]:
                    - generic [ref=e132]: "Complaint No:"
                    - text: CMS-2026-878
                  - generic [ref=e133]: 10-Dec-2026
              - img [ref=e134]
          - 'button "Fake county website PENDING FOR ASSIGNMENT Complaint No: CMS-2026-877 10-Dec-2026" [ref=e136] [cursor=pointer]':
            - generic [ref=e137]:
              - generic [ref=e138]:
                - generic [ref=e139]:
                  - heading "Fake county website" [level=3] [ref=e140]
                  - generic [ref=e141]: PENDING FOR ASSIGNMENT
                - generic [ref=e142]:
                  - generic [ref=e143]:
                    - generic [ref=e144]: "Complaint No:"
                    - text: CMS-2026-877
                  - generic [ref=e145]: 10-Dec-2026
              - img [ref=e146]
          - 'button "Fake county website PENDING FOR ASSIGNMENT Complaint No: CMS-2026-876 10-Dec-2026" [ref=e148] [cursor=pointer]':
            - generic [ref=e149]:
              - generic [ref=e150]:
                - generic [ref=e151]:
                  - heading "Fake county website" [level=3] [ref=e152]
                  - generic [ref=e153]: PENDING FOR ASSIGNMENT
                - generic [ref=e154]:
                  - generic [ref=e155]:
                    - generic [ref=e156]: "Complaint No:"
                    - text: CMS-2026-876
                  - generic [ref=e157]: 10-Dec-2026
              - img [ref=e158]
          - 'button "Fake county website PENDING FOR ASSIGNMENT Complaint No: CMS-2026-874 10-Dec-2026" [ref=e160] [cursor=pointer]':
            - generic [ref=e161]:
              - generic [ref=e162]:
                - generic [ref=e163]:
                  - heading "Fake county website" [level=3] [ref=e164]
                  - generic [ref=e165]: PENDING FOR ASSIGNMENT
                - generic [ref=e166]:
                  - generic [ref=e167]:
                    - generic [ref=e168]: "Complaint No:"
                    - text: CMS-2026-874
                  - generic [ref=e169]: 10-Dec-2026
              - img [ref=e170]
          - 'button "Fake county website PENDING AT LAST MILE EMPLOYEE Complaint No: CMS-2026-873 10-Dec-2026" [ref=e172] [cursor=pointer]':
            - generic [ref=e173]:
              - generic [ref=e174]:
                - generic [ref=e175]:
                  - heading "Fake county website" [level=3] [ref=e176]
                  - generic [ref=e177]: PENDING AT LAST MILE EMPLOYEE
                - generic [ref=e178]:
                  - generic [ref=e179]:
                    - generic [ref=e180]: "Complaint No:"
                    - text: CMS-2026-873
                  - generic [ref=e181]: 10-Dec-2026
              - img [ref=e182]
          - 'button "Fake county website PENDING FOR ASSIGNMENT Complaint No: CMS-2026-863 10-Dec-2026" [ref=e184] [cursor=pointer]':
            - generic [ref=e185]:
              - generic [ref=e186]:
                - generic [ref=e187]:
                  - heading "Fake county website" [level=3] [ref=e188]
                  - generic [ref=e189]: PENDING FOR ASSIGNMENT
                - generic [ref=e190]:
                  - generic [ref=e191]:
                    - generic [ref=e192]: "Complaint No:"
                    - text: CMS-2026-863
                  - generic [ref=e193]: 10-Dec-2026
              - img [ref=e194]
          - 'button "Fake county website PENDING FOR ASSIGNMENT Complaint No: CMS-2026-862 10-Dec-2026" [ref=e196] [cursor=pointer]':
            - generic [ref=e197]:
              - generic [ref=e198]:
                - generic [ref=e199]:
                  - heading "Fake county website" [level=3] [ref=e200]
                  - generic [ref=e201]: PENDING FOR ASSIGNMENT
                - generic [ref=e202]:
                  - generic [ref=e203]:
                    - generic [ref=e204]: "Complaint No:"
                    - text: CMS-2026-862
                  - generic [ref=e205]: 10-Dec-2026
              - img [ref=e206]
          - 'button "Fake county website PENDING FOR ASSIGNMENT Complaint No: CMS-2026-861 10-Dec-2026" [ref=e208] [cursor=pointer]':
            - generic [ref=e209]:
              - generic [ref=e210]:
                - generic [ref=e211]:
                  - heading "Fake county website" [level=3] [ref=e212]
                  - generic [ref=e213]: PENDING FOR ASSIGNMENT
                - generic [ref=e214]:
                  - generic [ref=e215]:
                    - generic [ref=e216]: "Complaint No:"
                    - text: CMS-2026-861
                  - generic [ref=e217]: 10-Dec-2026
              - img [ref=e218]
          - 'button "Fake county website PENDING AT LAST MILE EMPLOYEE Complaint No: CMS-2026-860 10-Dec-2026" [ref=e220] [cursor=pointer]':
            - generic [ref=e221]:
              - generic [ref=e222]:
                - generic [ref=e223]:
                  - heading "Fake county website" [level=3] [ref=e224]
                  - generic [ref=e225]: PENDING AT LAST MILE EMPLOYEE
                - generic [ref=e226]:
                  - generic [ref=e227]:
                    - generic [ref=e228]: "Complaint No:"
                    - text: CMS-2026-860
                  - generic [ref=e229]: 10-Dec-2026
              - img [ref=e230]
          - 'button "Fake county website PENDING FOR ASSIGNMENT Complaint No: CMS-2026-859 10-Dec-2026" [ref=e232] [cursor=pointer]':
            - generic [ref=e233]:
              - generic [ref=e234]:
                - generic [ref=e235]:
                  - heading "Fake county website" [level=3] [ref=e236]
                  - generic [ref=e237]: PENDING FOR ASSIGNMENT
                - generic [ref=e238]:
                  - generic [ref=e239]:
                    - generic [ref=e240]: "Complaint No:"
                    - text: CMS-2026-859
                  - generic [ref=e241]: 10-Dec-2026
              - img [ref=e242]
          - 'button "Fake county website PENDING FOR ASSIGNMENT Complaint No: CMS-2026-858 10-Dec-2026" [ref=e244] [cursor=pointer]':
            - generic [ref=e245]:
              - generic [ref=e246]:
                - generic [ref=e247]:
                  - heading "Fake county website" [level=3] [ref=e248]
                  - generic [ref=e249]: PENDING FOR ASSIGNMENT
                - generic [ref=e250]:
                  - generic [ref=e251]:
                    - generic [ref=e252]: "Complaint No:"
                    - text: CMS-2026-858
                  - generic [ref=e253]: 10-Dec-2026
              - img [ref=e254]
          - 'button "Fake county website PENDING FOR ASSIGNMENT Complaint No: CMS-2026-857 10-Dec-2026" [ref=e256] [cursor=pointer]':
            - generic [ref=e257]:
              - generic [ref=e258]:
                - generic [ref=e259]:
                  - heading "Fake county website" [level=3] [ref=e260]
                  - generic [ref=e261]: PENDING FOR ASSIGNMENT
                - generic [ref=e262]:
                  - generic [ref=e263]:
                    - generic [ref=e264]: "Complaint No:"
                    - text: CMS-2026-857
                  - generic [ref=e265]: 10-Dec-2026
              - img [ref=e266]
          - 'button "Fake county website PENDING AT LAST MILE EMPLOYEE Complaint No: CMS-2026-856 10-Dec-2026" [ref=e268] [cursor=pointer]':
            - generic [ref=e269]:
              - generic [ref=e270]:
                - generic [ref=e271]:
                  - heading "Fake county website" [level=3] [ref=e272]
                  - generic [ref=e273]: PENDING AT LAST MILE EMPLOYEE
                - generic [ref=e274]:
                  - generic [ref=e275]:
                    - generic [ref=e276]: "Complaint No:"
                    - text: CMS-2026-856
                  - generic [ref=e277]: 10-Dec-2026
              - img [ref=e278]
          - 'button "Fake county website PENDING AT LAST MILE EMPLOYEE Complaint No: CMS-2026-855 10-Dec-2026" [ref=e280] [cursor=pointer]':
            - generic [ref=e281]:
              - generic [ref=e282]:
                - generic [ref=e283]:
                  - heading "Fake county website" [level=3] [ref=e284]
                  - generic [ref=e285]: PENDING AT LAST MILE EMPLOYEE
                - generic [ref=e286]:
                  - generic [ref=e287]:
                    - generic [ref=e288]: "Complaint No:"
                    - text: CMS-2026-855
                  - generic [ref=e289]: 10-Dec-2026
              - img [ref=e290]
          - 'button "Fake county website PENDING FOR ASSIGNMENT Complaint No: CMS-2026-854 10-Dec-2026" [ref=e292] [cursor=pointer]':
            - generic [ref=e293]:
              - generic [ref=e294]:
                - generic [ref=e295]:
                  - heading "Fake county website" [level=3] [ref=e296]
                  - generic [ref=e297]: PENDING FOR ASSIGNMENT
                - generic [ref=e298]:
                  - generic [ref=e299]:
                    - generic [ref=e300]: "Complaint No:"
                    - text: CMS-2026-854
                  - generic [ref=e301]: 10-Dec-2026
              - img [ref=e302]
  - img "Powered by DIGIT" [ref=e305] [cursor=pointer]
```

# Test source

```ts
  1   | /**
  2   |  * Citizen track-complaint flow — Stories 4.1, 5.1, 5.2.
  3   |  *
  4   |  * Files a complaint via seedComplaintAsCitizen() (tests/utils/seed.ts) as
  5   |  * the suite-wide provisioned citizen, then walks the citizen UI for the My
  6   |  * Complaints list + Complaint Detail + Timeline sections. API-creates so we
  7   |  * don't depend on deployment inventory state — the same provisioned citizen
  8   |  * hits the UI later for browse-only, matching the pattern every other
  9   |  * citizen spec now uses (complaint-detail-page, rate-resolved-complaint,
  10  |  * reopen-closed-complaint) rather than each spec re-implementing
  11  |  * register+resolveServiceCode/resolveLocalityCode+pgrCreate.
  12  |  *
  13  |  * Asserts the route divergence flagged in the catalogue Routes table:
  14  |  * the detail URL is `/citizen/pgr/complaints/:id` (PLURAL), NOT
  15  |  * `/complaint/details/:id` as `Routes.js` exports.
  16  |  */
  17  | import { test, expect } from '../utils/session-test';
  18  | import { citizenOtpLogin } from '../utils/citizen-login';
  19  | import { seedComplaintAsCitizen } from '../utils/seed';
  20  | import { BASE_URL, PGR_ID_PREFIX } from '../utils/env';
  21  | import { readProvisionedCitizen } from '../utils/citizen-provision';
  22  | 
  23  | // Disable trace/video so the spec runs cleanly with --no-deps (the
  24  | // .playwright-artifacts-0 dir is only created by the full setup DAG).
  25  | test.use({ trace: 'off', video: 'off' });
  26  | 
  27  | test.describe.serial('Citizen track-complaint', () => {
  28  |   let serviceRequestId: string;
  29  | 
  30  |   test.beforeAll(async () => {
  31  |     const created = await seedComplaintAsCitizen({ description: 'PW track-complaint test — auto-filed' });
  32  |     serviceRequestId = created.srid;
  33  |     console.log(`Seeded complaint ${serviceRequestId}`);
  34  |   });
  35  | 
  36  |   test('My Complaints list shows the seeded complaint with OPEN badge', {
  37  |     annotation: {
  38  |       type: 'description',
  39  |       description: `Story 4.1 contract for /citizen/pgr/complaints: a freshly-filed complaint (still in PENDINGFORASSIGNMENT) must appear in the citizen's My Complaints list with the OPEN badge and the localized "Pending for assignment" status text.
  40  | 
  41  | Steps:
  42  | 1. setTimeout 120s; citizenOtpLogin.
  43  | 2. Navigate to /digit-ui/citizen/pgr/complaints, wait 5s.
  44  | 3. Assert body contains "My Complaints", the seeded serviceRequestId, /OPEN/, and /Pending for assignment/i.
  45  | 4. Assert body does NOT contain "Something went wrong".
  46  | 
  47  | beforeAll is API-only — files a complaint as the suite-wide provisioned citizen via seedComplaintAsCitizen() — so the test isn't tied to whatever's currently seeded on the deployment.`,
  48  |     },
  49  |     tag: ['@area:pgr', '@kind:regression', '@layer:ui', '@persona:citizen'] }, async ({ page }) => {
  50  |     test.setTimeout(120_000);
  51  |     await citizenOtpLogin(page);
  52  |     await page.goto(`${BASE_URL}/digit-ui/citizen/pgr/complaints`, {
  53  |       waitUntil: 'domcontentloaded',
  54  |       timeout: 30_000,
  55  |     });
  56  |     await page.waitForTimeout(5000);
  57  | 
  58  |     const body = page.locator('body');
  59  |     await expect(body).toContainText('My Complaints');
  60  |     await expect(body).toContainText(serviceRequestId);
> 61  |     await expect(body).toContainText(/OPEN/);
      |                        ^ Error: expect(locator).toContainText(expected) failed
  62  |     await expect(body).toContainText(/Pending for assignment/i);
  63  |     await expect(body).not.toContainText('Something went wrong');
  64  |   });
  65  | 
  66  |   test('Detail page renders Summary / Details / Map / Timeline sections', {
  67  |     annotation: {
  68  |       type: 'description',
  69  |       description: `Story 5.1 / 5.2 contract for the complaint detail page. Asserts the four canonical sections are visible — Complaint Summary, Complaint Details, Complaint Timeline, plus the Application Status row and the SR id itself.
  70  | 
  71  | Steps:
  72  | 1. setTimeout 120s; citizenOtpLogin.
  73  | 2. Navigate to /digit-ui/citizen/pgr/complaints/{seeded id}, wait 5s.
  74  | 3. Assert body contains "Complaint Summary", "Complaint Details", "Complaint Timeline", the SR id, and "Application Status".
  75  | 4. Assert body does NOT contain "Something went wrong".
  76  | 
  77  | The Map widget + "Open in Maps" only render when geoLocation has non-zero coords. This spec API-seeds with {0,0} so the map isn't asserted here — wizard.spec.ts walks the UI and drops a real pin so the map renders there.`,
  78  |     },
  79  |     tag: ['@area:pgr', '@kind:regression', '@layer:ui', '@persona:citizen'] }, async ({ page }) => {
  80  |     test.setTimeout(120_000);
  81  |     await citizenOtpLogin(page);
  82  |     await page.goto(
  83  |       `${BASE_URL}/digit-ui/citizen/pgr/complaints/${serviceRequestId}`,
  84  |       { waitUntil: 'domcontentloaded', timeout: 30_000 },
  85  |     );
  86  |     await page.waitForTimeout(5000);
  87  | 
  88  |     const body = page.locator('body');
  89  |     await expect(body).toContainText('Complaint Summary');
  90  |     await expect(body).toContainText('Complaint Details');
  91  |     // Ethiopia renders "Activity timeline"; Kenya renders "Complaint Timeline".
  92  |     await expect(body).toContainText(/Complaint Timeline|Activity timeline/i);
  93  |     await expect(body).toContainText(serviceRequestId);
  94  |     await expect(body).toContainText('Application Status');
  95  | 
  96  |     // Map widget + "Open in Maps" button only render when geoLocation
  97  |     // has non-zero coords. This spec API-seeds with {0,0} so the map
  98  |     // can't be asserted here — wizard.spec.ts walks the UI and drops a
  99  |     // real pin, so the map renders there. Tracked under Story 5.1.
  100 | 
  101 |     // No crash fallback
  102 |     await expect(body).not.toContainText('Something went wrong');
  103 |   });
  104 | 
  105 |   test('Detail URL uses /complaints/:id (PLURAL) — Routes.js export diverges', {
  106 |     annotation: {
  107 |       type: 'description',
  108 |       description: `Documents the route divergence flagged in citizen-flows.md Routes table. The detail URL is /citizen/pgr/complaints/:id (PLURAL), NOT /complaint/details/:id as Routes.js exports. The card click is implemented via an onClick on a div (no <a> href to inspect), so the test navigates to the plural URL directly and asserts the page serves correctly.
  109 | 
  110 | Steps:
  111 | 1. setTimeout 120s; citizenOtpLogin and visit /citizen/pgr/complaints (warm cache).
  112 | 2. Navigate directly to /digit-ui/citizen/pgr/complaints/{seeded id}; wait 4s.
  113 | 3. Assert page.url() matches /\\/digit-ui\\/citizen\\/pgr\\/complaints\\/<PGR_ID_PREFIX>-PGR-\\d{4}-\\d{2}-\\d{2}-\\d+/ (prefix from env).
  114 | 4. Assert page.url() does NOT contain '/complaint/details/' (no auto-redirect to the singular form).
  115 | 5. Assert body contains "Complaint Summary".
  116 | 6. Assert body does NOT contain "Something went wrong".
  117 | 
  118 | If the SPA ever redirects plural → singular (or 404s), this test catches the change.`,
  119 |     },
  120 |     tag: ['@area:pgr', '@kind:regression', '@layer:ui', '@persona:citizen'] }, async ({ page }) => {
  121 |     test.setTimeout(120_000);
  122 |     await citizenOtpLogin(page);
  123 |     await page.goto(`${BASE_URL}/digit-ui/citizen/pgr/complaints`, {
  124 |       waitUntil: 'domcontentloaded',
  125 |       timeout: 30_000,
  126 |     });
  127 |     await page.waitForTimeout(5000);
  128 | 
  129 |     // The card click is implemented via an onClick handler on a div,
  130 |     // not an <a> anchor — there's no href to inspect. Navigate to the
  131 |     // PLURAL detail URL directly and assert it loads the detail page
  132 |     // (URL stays plural after redirect-resolution; detail content
  133 |     // renders rather than 404). The complementary test — that the
  134 |     // singular form does NOT serve the page — is captured by
  135 |     // verifying the page didn't redirect to /complaint/details/.
  136 |     await page.goto(
  137 |       `${BASE_URL}/digit-ui/citizen/pgr/complaints/${serviceRequestId}`,
  138 |       { waitUntil: 'domcontentloaded', timeout: 30_000 },
  139 |     );
  140 |     await page.waitForTimeout(4000);
  141 | 
  142 |     const url = page.url();
  143 |     // Deployment-specific complaint-ID prefix is discovered live by
  144 |     // citizen.setup.ts (egov-idgen) and persisted on the provisioned citizen;
  145 |     // PGR_ID_PREFIX (env) is the fallback.
  146 |     const pgrIdPrefix = readProvisionedCitizen()?.pgrIdPrefix ?? PGR_ID_PREFIX;
  147 |     const detailUrlRe = new RegExp(
  148 |       `/digit-ui/citizen/pgr/complaints/${pgrIdPrefix}-PGR-\\d{4}-\\d{2}-\\d{2}-\\d+`,
  149 |     );
  150 |     expect(url, 'plural /complaints/:id URL should serve the detail page').toMatch(detailUrlRe);
  151 |     expect(url, 'should NOT have redirected to the Routes.js-exported singular form').not.toContain(
  152 |       '/complaint/details/',
  153 |     );
  154 | 
  155 |     // Detail content renders (not a 404 / not the error fallback)
  156 |     const body = page.locator('body');
  157 |     await expect(body).toContainText('Complaint Summary');
  158 |     await expect(body).not.toContainText('Something went wrong');
  159 |   });
  160 | });
  161 | 
```