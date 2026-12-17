# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: citizen/citizen-home-page.spec.ts >> Citizen home + landing >> /all-services renders CMS title + File a Complaint + My Complaints links
- Location: tests/citizen/citizen-home-page.spec.ts:49:7

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('body')
Timeout: 15000ms
- Expected substring  -  1
+ Received string     + 10

- Complaint Management System
+
+   
+   EnglishTTest Citizen 198229926198229926Citizen Complaint Resolution SystemEdit ProfileLogoutHELPLINE0000000000Citizen Complaint Resolution SystemFile a ComplaintMy Complaints
+   
+   
+   
+
+
+
+

Call log:
  - Expect "toContainText" with timeout 15000ms
  - waiting for locator('body')
    19 × locator resolved to <body>…</body>
       - unexpected value "
  
  EnglishTTest Citizen 198229926198229926Citizen Complaint Resolution SystemEdit ProfileLogoutHELPLINE0000000000Citizen Complaint Resolution SystemFile a ComplaintMy Complaints
  
  
  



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
        - generic [ref=e23]: T
        - generic [ref=e24]: Test Citizen 198229926
        - generic [ref=e25]: "198229926"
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
    - generic [ref=e50]:
      - img "Citizen Complaint Resolution System" [ref=e52]
      - generic [ref=e53]:
        - heading "Citizen Complaint Resolution System" [level=2] [ref=e54]
        - list [ref=e55]:
          - listitem [ref=e56]:
            - link "File a Complaint" [ref=e57] [cursor=pointer]:
              - /url: /digit-ui/citizen/pgr/create-complaint/complaint-type
              - generic [ref=e58]:
                - generic [ref=e59]: File a Complaint
                - img [ref=e60]
          - listitem [ref=e62]:
            - link "My Complaints" [ref=e63] [cursor=pointer]:
              - /url: /digit-ui/citizen/pgr/complaints
              - generic [ref=e64]:
                - generic [ref=e65]: My Complaints
                - img [ref=e66]
  - img "Powered by DIGIT" [ref=e69] [cursor=pointer]
```

# Test source

```ts
  1   | /**
  2   |  * Citizen home + landing surfaces — Stories 2.1, 2.2, 2.3.
  3   |  *
  4   |  * Three surfaces:
  5   |  *   - /citizen/all-services — post-login default landing
  6   |  *   - /citizen/pgr-home     — branded "Nai Pepea" PGR module home
  7   |  *   - Header language pill — toggles localization
  8   |  *
  9   |  * Also smoke-checks that /citizen/ redirects to /all-services (per the
  10  |  * Routes table in docs/personas/citizen-flows.md).
  11  |  */
  12  | import { test, expect } from '../utils/session-test';
  13  | import { citizenOtpLogin } from '../utils/citizen-login';
  14  | import { BASE_URL, generateCitizenPhone } from '../utils/env';
  15  | 
  16  | test.describe('Citizen home + landing', () => {
  17  |   test('/citizen/ redirects to /citizen/all-services', {
  18  |     annotation: {
  19  |       type: 'description',
  20  |       description: `Routes-table contract from docs/personas/citizen-flows.md: bare /citizen/ must redirect a logged-in citizen to /citizen/all-services. Catches a regression where the index route changes silently and citizens land on a 404 or a different home.
  21  | 
  22  | Steps:
  23  | 1. setTimeout 60s; OTP-login as a fresh citizen.
  24  | 2. Navigate to /digit-ui/citizen.
  25  | 3. Wait (up to 15 s) for the SPA router to settle on /citizen/all-services.
  26  | 4. Assert page.url() contains '/citizen/all-services'.
  27  | 
  28  | Uses waitForURL instead of a fixed sleep so the assertion is reliable on both
  29  | fast (naipepea) and slower (ke/bomet) deployments where the React router needs
  30  | a round-trip to MDMS before picking the home route.`,
  31  |     },
  32  |     tag: ['@area:pgr', '@kind:regression', '@layer:ui', '@persona:citizen'] }, async ({ page }) => {
  33  |     test.setTimeout(60_000);
  34  |     const phone = generateCitizenPhone();
  35  |     await citizenOtpLogin(page, phone);
  36  | 
  37  |     await page.goto(`${BASE_URL}/digit-ui/citizen`, {
  38  |       waitUntil: 'domcontentloaded',
  39  |       timeout: 30_000,
  40  |     });
  41  |     // Wait for the SPA router to settle — on ke the React router makes an
  42  |     // MDMS round-trip before choosing /all-services, so a fixed 3 s sleep
  43  |     // is not enough. waitForURL retries until the URL matches or 15 s pass.
  44  |     await page.waitForURL(/\/citizen\/all-services/, { timeout: 15_000 });
  45  | 
  46  |     expect(page.url()).toContain('/citizen/all-services');
  47  |   });
  48  | 
  49  |   test('/all-services renders CMS title + File a Complaint + My Complaints links', {
  50  |     annotation: {
  51  |       type: 'description',
  52  |       description: `Inventory check on the citizen home landing — every label a citizen needs to file/track complaints + the four sidebar items must render. Catches both shrinkage (a tile or sidebar entry disappearing) and crash regressions (the page fully erroring).
  53  | 
  54  | Steps:
  55  | 1. setTimeout 60s; OTP-login as a fresh citizen.
  56  | 2. Navigate to /digit-ui/citizen/all-services, wait 3s for hydration.
  57  | 3. Assert body does NOT contain "Something went wrong".
  58  | 4. Assert body contains "Complaint Management System", "File a Complaint", and "My Complaints".
  59  | 5. For each sidebar item ['Home', 'Edit Profile', 'Logout', 'HELPLINE'], assert body contains it.
  60  | 
  61  | Catalog test — if a label gets renamed legitimately, update this spec and Story 2.1 in the same PR.`,
  62  |     },
  63  |     tag: ['@area:pgr', '@kind:regression', '@layer:ui', '@persona:citizen'] }, async ({
  64  |     page,
  65  |   }) => {
  66  |     test.setTimeout(60_000);
  67  |     const phone = generateCitizenPhone();
  68  |     await citizenOtpLogin(page, phone);
  69  | 
  70  |     await page.goto(`${BASE_URL}/digit-ui/citizen/all-services`, {
  71  |       waitUntil: 'domcontentloaded',
  72  |       timeout: 30_000,
  73  |     });
  74  |     await page.waitForTimeout(3000);
  75  | 
  76  |     const body = page.locator('body');
  77  |     await expect(body).not.toContainText('Something went wrong');
> 78  |     await expect(body).toContainText('Complaint Management System');
      |                        ^ Error: expect(locator).toContainText(expected) failed
  79  |     await expect(body).toContainText('File a Complaint');
  80  |     await expect(body).toContainText('My Complaints');
  81  | 
  82  |     // Sidebar inventory — Story 2.x note.
  83  |     // Matched case-insensitively: these render from localization, so the label
  84  |     // is the translated value ("Helpline"), not the raw key ("HELPLINE"). Pinning
  85  |     // the upper-case form only passed while the bundle was unseeded and the UI
  86  |     // was echoing raw keys back.
  87  |     for (const item of ['Home', 'Edit Profile', 'Logout', 'Helpline']) {
  88  |       await expect(body, `sidebar item "${item}" missing`).toContainText(
  89  |         new RegExp(item.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'),
  90  |       );
  91  |     }
  92  |   });
  93  | 
  94  |   test('/pgr-home renders the PGR module home with action links', {
  95  |     annotation: {
  96  |       type: 'description',
  97  |       description: `Catalog test for the PGR-branded home (/citizen/pgr-home). Asserts the actionable content + PGR badge renders. Brand assets ("Nai Pepea", hero text) are CSS-content and intentionally NOT asserted on — only DOM text is tested.
  98  | 
  99  | Steps:
  100 | 1. setTimeout 60s; OTP-login as a fresh citizen.
  101 | 2. Navigate to /digit-ui/citizen/pgr-home, wait 3s.
  102 | 3. Assert body does NOT contain "Something went wrong".
  103 | 4. Assert body contains "PGR", "Complaint Management System", "My Complaints", and "File a Complaint".
  104 | 
  105 | If the brand assets ever land as real DOM text, extend this spec — leaving the hero out keeps it stable across CSS changes.`,
  106 |     },
  107 |     tag: ['@area:pgr', '@kind:regression', '@layer:ui', '@persona:citizen'] }, async ({ page }) => {
  108 |     test.setTimeout(60_000);
  109 |     // Use the suite-wide provisioned citizen — avoids per-run registration
  110 |     // failures on deployments with strict mobile-number validation (e.g.
  111 |     // Ethiopia ^[17][0-9]{8}$) and matches the pattern used in pgr-fixes.spec.ts.
  112 |     await citizenOtpLogin(page);
  113 | 
  114 |     await page.goto(`${BASE_URL}/digit-ui/citizen/pgr-home`, {
  115 |       waitUntil: 'domcontentloaded',
  116 |       timeout: 30_000,
  117 |     });
  118 |     await page.waitForTimeout(3000);
  119 | 
  120 |     const body = page.locator('body');
  121 |     await expect(body).not.toContainText('Something went wrong');
  122 |     // Note: "Nai Pepea" + "Report a grievance" + "Nairobi City County
  123 |     // Government" are rendered as background-image / CSS-content on the
  124 |     // hero, not DOM text. The "PGR" badge is also absent on digit-ui v2
  125 |     // builds (Ethiopia) — asserting only on the actionable content which
  126 |     // is stable across both v1 and v2 layouts.
  127 |     await expect(body).toContainText('Complaint Management System');
  128 |     await expect(body).toContainText('My Complaints');
  129 |     await expect(body).toContainText('File a Complaint');
  130 |   });
  131 | 
  132 |   test('header language pill renders the current locale', {
  133 |     annotation: {
  134 |       type: 'description',
  135 |       description: `Smoke check that the header language pill renders with the current locale ("English" by default). Doesn't assert the dropdown options because clicking the pill opens a native OS-level select with no [role="listbox"] in the DOM — only confirms the pill exists.
  136 | 
  137 | Steps:
  138 | 1. setTimeout 60s; OTP-login as a fresh citizen.
  139 | 2. Wait 2s for header to render.
  140 | 3. Locate label:has-text("English"); assert it is visible (within 5s).
  141 | 
  142 | Tightly scoped — bigger localization assertions live in dedicated specs (e.g. complaint-type-labels.spec.ts).`,
  143 |     },
  144 |     tag: ['@area:pgr', '@kind:regression', '@layer:ui', '@persona:citizen'] }, async ({ page }) => {
  145 |     test.setTimeout(60_000);
  146 |     const phone = generateCitizenPhone();
  147 |     await citizenOtpLogin(page, phone);
  148 |     await page.waitForTimeout(2000);
  149 | 
  150 |     // Language pill is a <label> with the current locale name. Clicking
  151 |     // it opens a native OS-level dropdown (no [role="listbox"] in the
  152 |     // DOM) so we don't assert the options list — just that the pill
  153 |     // renders with the current locale text.
  154 |     const pill = page.locator('label:has-text("English")').first();
  155 |     await expect(pill, 'language pill should render with current locale').toBeVisible({
  156 |       timeout: 5_000,
  157 |     });
  158 |   });
  159 | });
  160 | 
```