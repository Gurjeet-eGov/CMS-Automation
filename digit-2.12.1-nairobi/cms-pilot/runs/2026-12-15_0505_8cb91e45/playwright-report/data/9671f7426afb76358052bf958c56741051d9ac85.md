# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: employee/digit-ui-shell-2026-05-31.spec.ts >> employee digit-ui shell bundle >> login + chrome + visible decrypt + inbox honest drives
- Location: tests/employee/digit-ui-shell-2026-05-31.spec.ts:53:7

# Error details

```
Error: no assigned_to_employee complaint available — lifecycle.setup.ts did not seed one; set ASSIGNED_COMPLAINT_ID to override

expect(received).not.toBe(expected) // Object.is equality

Expected: not ""
```

# Test source

```ts
  1   | /**
  2   |  * Employee digit-ui shell — login + chrome + decrypted inbox bundle.
  3   |  *
  4   |  * Covers in one run:
  5   |  *   #592       /digit-ui/globalConfigs.js served + parseable
  6   |  *   #505 sub-1 login background brand-dark, not white
  7   |  *   #505 sub-2 header surfaces the logged-in user's initial (post-fix
  8   |  *              circle removal)
  9   |  *   #505 sub-3 banner/header logo actually loads and lays out
  10  |  *   #505 sub-4 dropdown icons render with dark fill (not white-on-white)
  11  |  *   #344       PGR SecurityPolicy lets PGR roles read decrypted
  12  |  *              name/mobile (not hex blobs) on complaint detail page
  13  |  *   #432       PGR inbox-v2 mounts cleanly + every visible row is in
  14  |  *              an OPEN workflow state + status filter dropdown
  15  |  *              populated + only sortable column has a sort icon
  16  |  *   #622       Post-login shell mounts (no 503/something-went-wrong)
  17  |  */
  18  | import { test, expect } from '../utils/session-test';
  19  | import {
  20  |   BASE_URL,
  21  |   EMPLOYEE_USER,
  22  |   EMPLOYEE_PASS,
  23  |   TENANT_LABEL,
  24  | } from '../utils/env';
  25  | import { readLifecycleFixtures } from '../utils/lifecycle-fixtures';
  26  | import { getPrincipal } from '../utils/employee-ui';
  27  | 
  28  | const LOGIN_URL = '/digit-ui/employee/user/login';
  29  | const INBOX_URL = '/digit-ui/employee/pgr/inbox-v2';
  30  | const GLOBAL_CONFIGS_URL = '/digit-ui/globalConfigs.js';
  31  | 
  32  | const _fixtures = readLifecycleFixtures();
  33  | /**
  34  |  * A complaint known to sit in the logged-in employee's inbox, for the #344
  35  |  * decrypt assertion. env.ts's own ASSIGNED_COMPLAINT_ID export is a dead
  36  |  * naipepea literal (always truthy, so nothing downstream ever notices it's
  37  |  * wrong) — this resolves it properly instead:
  38  |  *   explicit env override
  39  |  *   -> lifecycle.setup.ts's assigned_to_employee (the complaint it drives to
  40  |  *      PENDINGATLME and leaves assigned, specifically so a spec like this one
  41  |  *      has a real "assigned to an employee" SRID on the live deployment)
  42  |  *   -> '' (no cross-deployment fallback — an SRID from a different tenant
  43  |  *      renders "No Results Found" and burns the #344 assertion's whole
  44  |  *      timeout waiting for content that was never going to appear; see
  45  |  *      pgr-details.spec.ts for the same lesson learned the hard way).
  46  |  */
  47  | const ASSIGNED_COMPLAINT_ID =
  48  |   process.env.ASSIGNED_COMPLAINT_ID || _fixtures?.complaints?.assigned_to_employee || '';
  49  | 
  50  | test.describe('employee digit-ui shell bundle', () => {
  51  |   test.use({ storageState: { cookies: [], origins: [] } });
  52  | 
  53  |   test('login + chrome + visible decrypt + inbox honest drives', { tag: ['@persona:employee'] }, async ({ page }) => {
  54  |     // This test used to carry an unconditional `test.fixme(true, …)` blaming
  55  |     // two onboarding-data gaps. Both claims were false and are now retired:
  56  |     //   * "#344 needs a seeded ASSIGNED_COMPLAINT_ID" — lifecycle.setup.ts DOES
  57  |     //     seed one (lifecycle-fixtures.json -> complaints.assigned_to_employee),
  58  |     //     which is exactly what the resolution chain above reads.
  59  |     //   * "#505 brand chrome needs tenant branding onboarded" — the login
  60  |     //     banner renders its brand colour from the shipped stylesheet with zero
  61  |     //     branding seeded, and no stylesheet rule anywhere produces the 96x96
  62  |     //     logo the old assertion demanded (see the sizing comment below).
  63  |     // The three assertions that were genuinely stale are fixed in place instead.
  64  |     //
  65  |     // No skip guard here on purpose: an unresolved SRID is a broken
  66  |     // lifecycle-setup, not a legitimate "nothing to test" — fail loudly with the
  67  |     // cause rather than driving the UI at a blank SRID and timing out opaquely.
  68  |     expect(
  69  |       ASSIGNED_COMPLAINT_ID,
  70  |       'no assigned_to_employee complaint available — lifecycle.setup.ts did not seed one; set ASSIGNED_COMPLAINT_ID to override',
> 71  |     ).not.toBe('');
      |           ^ Error: no assigned_to_employee complaint available — lifecycle.setup.ts did not seed one; set ASSIGNED_COMPLAINT_ID to override
  72  | 
  73  |     // ============ #592 globalConfigs.js ============
  74  |     const gcResp = await page.request.get(`${BASE_URL}${GLOBAL_CONFIGS_URL}?cb=${Date.now()}`);
  75  |     expect(gcResp.status()).toBe(200);
  76  |     expect(await gcResp.text()).toMatch(/STATE_LEVEL_TENANT_ID|stateTenantId/);
  77  | 
  78  |     // ============ #505 sub-1 + sub-3 — login page UI ============
  79  |     await page.goto(`${BASE_URL}${LOGIN_URL}?cb=${Date.now()}`);
  80  |     await page.waitForLoadState('domcontentloaded');
  81  |     await page.waitForTimeout(2_500);
  82  | 
  83  |     const bannerBg = await page.evaluate(() => {
  84  |       const el = document.querySelector('.banner') as HTMLElement | null;
  85  |       return el ? getComputedStyle(el).backgroundColor : null;
  86  |     });
  87  |     expect(bannerBg, 'login banner must render with a brand color, not white').not.toMatch(
  88  |       /rgba?\(\s*255\s*,\s*255\s*,\s*255/,
  89  |     );
  90  | 
  91  |     const logoBox = await page.evaluate(() => {
  92  |       const img = document.querySelector('.bannerLogo') as HTMLImageElement | null;
  93  |       return img
  94  |         ? { w: img.offsetWidth, h: img.offsetHeight, natW: img.naturalWidth, natH: img.naturalHeight }
  95  |         : null;
  96  |     });
  97  |     expect(logoBox, '#505 sub-3 — .bannerLogo must be present in the login banner').not.toBeNull();
  98  |     /*
  99  |      * The asset must genuinely decode. A broken/404 <img> still lays out a box,
  100 |      * so a size-only check cannot tell "logo rendered" from "logo missing" —
  101 |      * naturalWidth is 0 for anything the browser failed to load.
  102 |      */
  103 |     expect(logoBox!.natW, '#505 sub-3 — bannerLogo image must actually load').toBeGreaterThan(0);
  104 |     expect(logoBox!.natH, '#505 sub-3 — bannerLogo image must actually load').toBeGreaterThan(0);
  105 |     /*
  106 |      * Size floor, deliberately NOT the old >= 96x96.
  107 |      *
  108 |      * The served digit-ui-css.css declares exactly two .bannerLogo rules:
  109 |      * `width:80px;height:40px`, and the `.login-container .bannerHeader
  110 |      * .bannerLogo{width:50%}` override that makes the rendered height
  111 |      * aspect-driven from the banner width. Nothing anywhere declares 96px, so
  112 |      * `h >= 96` demanded a size the shipped stylesheet cannot produce on ANY
  113 |      * deployment (it measures 246x56 here — width passed, height failed).
  114 |      *
  115 |      * 40x20 is half the only box the stylesheet actually declares: far below
  116 |      * what any real tenant logo renders at (so it does not re-pin a magic
  117 |      * number), and far above the 0x0 / 1px collapse that a hidden, unstyled or
  118 |      * detached logo produces — which is the regression #505 sub-3 is about.
  119 |      */
  120 |     expect(logoBox!.w, '#505 sub-3 bannerLogo laid-out width').toBeGreaterThanOrEqual(40);
  121 |     expect(logoBox!.h, '#505 sub-3 bannerLogo laid-out height').toBeGreaterThanOrEqual(20);
  122 | 
  123 |     // ============ #622 — Login completes ============
  124 |     await page.locator('input[type="text"]').first().pressSequentially(EMPLOYEE_USER, { delay: 60 });
  125 |     await page.locator('input[type="password"]').first().pressSequentially(EMPLOYEE_PASS, { delay: 60 });
  126 | 
  127 |     /*
  128 |      * The city picker's visible label is the LOCALIZED CORE_COMMON_CITY. On this
  129 |      * deployment rainmaker-common sets it to 'County', so the old
  130 |      * `getByRole('combobox', { name: /City/i })` matched nothing and burned the
  131 |      * full 120s test timeout. Swapping in /County/i would just move the
  132 |      * hardcoded English literal, so the label is kept out of the locator
  133 |      * entirely: core's employee login page renders the picker as
  134 |      * `<Select id="emp-city">` (pages/employee/Login/login.js), and that id is
  135 |      * set by the app, not by any localization or tenant config. The
  136 |      * [role="combobox"] arm is the structural fallback if the id is ever
  137 |      * renamed — the login form has exactly one combobox.
  138 |      */
  139 |     const cityCombo = page.locator('#emp-city, [role="combobox"]').first();
  140 |     if (!(await cityCombo.textContent())?.includes(TENANT_LABEL)) {
  141 |       await cityCombo.click();
  142 |       await page.waitForTimeout(700);
  143 |       await page.getByRole('option', { name: new RegExp(TENANT_LABEL, 'i') }).first().click();
  144 |       await page.waitForTimeout(700);
  145 |     }
  146 |     await page.getByText(/I agree to the DIGIT/i).click();
  147 |     await page.waitForTimeout(700);
  148 |     await page.getByRole('button', { name: /^Login$/i }).click();
  149 |     await page.waitForURL(/\/digit-ui\/employee(?!\/user\/login)/, { timeout: 30_000 });
  150 |     await page.waitForTimeout(3_000);
  151 | 
  152 |     // ============ #505 sub-2 — header initial visible ============
  153 |     /*
  154 |      * The header renders the initial of the user's DISPLAY NAME, not of their
  155 |      * username: TopBar.js passes `userDetails.info.name` to the Dropdown's
  156 |      * `profilePic` prop, and Dropdown renders a string prop as
  157 |      * `profilePic[0].toUpperCase()`. The old expectation read
  158 |      * EMPLOYEE_USER.charAt(0) — the wrong source field, and wrong on every
  159 |      * deployment whose employee login differs from their display name
  160 |      * ('EMP001' -> 'E' vs "Jane Doe" -> 'J' here; 'ADMIN' -> 'A' vs
  161 |      * "System Administrator" -> 'S' on a stock bootstrap).
  162 |      *
  163 |      * Resolve the display name live from the deployment's own user record
  164 |      * rather than deriving it from any env literal.
  165 |      */
  166 |     const principal = await getPrincipal(EMPLOYEE_USER, EMPLOYEE_PASS);
  167 |     const displayName = String(principal?.userInfo?.name ?? '').trim();
  168 |     expect(
  169 |       displayName,
  170 |       `#505 sub-2 — could not resolve a display name for ${EMPLOYEE_USER}; the header initial has no expectation to compare against`,
  171 |     ).not.toBe('');
```