# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: citizen/profile-photo-save.spec.ts >> citizen profile — photo save round-trip #556 >> upload photo, _update returns 2xx, no hard reload
- Location: tests/citizen/profile-photo-save.spec.ts:25:7

# Error details

```
Test timeout of 120000ms exceeded.
```

```
Error: locator.click: Test timeout of 120000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /verify|login|submit|continue/i }).first()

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
  - generic [ref=e22]:
    - banner [ref=e23]:
      - heading "OTP Verification" [level=1] [ref=e24]
      - paragraph [ref=e25]: Enter the OTP sent to 198680176
    - generic [ref=e26]:
      - group "One-time password" [ref=e27]:
        - textbox [ref=e28]: "1"
        - textbox [ref=e29]: "2"
        - textbox [ref=e30]: "3"
        - textbox [ref=e31]: "4"
        - textbox [ref=e32]: "5"
        - textbox [active] [ref=e33]: "6"
      - button "Next" [ref=e34]
    - generic [ref=e36]: Resend another OTP 1:09
  - img "Powered by DIGIT" [ref=e38] [cursor=pointer]
```

# Test source

```ts
  1   | /**
  2   |  * Citizen profile — photo save round-trip (CCRS #556).
  3   |  *
  4   |  * The #556 fix landed in `UserProfile.js` (include `photo` in session
  5   |  * writeback) and `CitizenSideBar.Profile` (useEffect dep). This spec
  6   |  * proves the SAVE half end-to-end: OTP login → upload photo → backend
  7   |  * `_update` returns 2xx → page stays on /user/profile (no hard reload).
  8   |  *
  9   |  * The render half (sidebar Avatar reflects the new photo) is a
  10  |  * separate concern — the live citizen sidebar on bomet is the v2
  11  |  * component (`digit-ui-components-v2/citizen-sidebar.tsx`) which has
  12  |  * no photo rendering at all. Tracked as a follow-up on #556.
  13  |  */
  14  | import path from 'node:path';
  15  | import { test, expect } from '../utils/session-test';
  16  | import { BASE_URL, generateCitizenPhone } from '../utils/env'; import { resolveCitizenOtp } from '../utils/otp';
  17  | 
  18  | const CITIZEN_LOGIN_URL = '/digit-ui/citizen/login';
  19  | const CITIZEN_PROFILE_URL = '/digit-ui/citizen/user/profile';
  20  | 
  21  | test.describe('citizen profile — photo save round-trip #556', () => {
  22  |   // Citizen flow does its own OTP login — don't reuse admin auth.json.
  23  |   test.use({ storageState: { cookies: [], origins: [] } });
  24  | 
  25  |   test('upload photo, _update returns 2xx, no hard reload', { tag: ['@persona:citizen'] }, async ({ page }) => {
  26  |     const mobile = generateCitizenPhone();
  27  | 
  28  |     // ============ OTP login ============
  29  |     await page.goto(`${BASE_URL}${CITIZEN_LOGIN_URL}?cb=${Date.now()}`);
  30  |     await page.waitForLoadState('domcontentloaded');
  31  |     await page.waitForTimeout(2_500);
  32  | 
  33  |     await page
  34  |       .locator('input[type="tel"], input[type="number"]')
  35  |       .first()
  36  |       .pressSequentially(mobile, { delay: 80 });
  37  |     const otpSentAt = Date.now(); await page.getByRole('button', { name: /get otp|continue|next/i }).first().click();
  38  |     await page.waitForTimeout(2_500);
  39  |     const otp = await resolveCitizenOtp(mobile, otpSentAt); // SMS sink, else FIXED_OTP
  40  |     const otpDigits = page.locator('input[autocomplete="one-time-code" i], input[maxlength="1"]');
  41  |     if ((await otpDigits.count()) >= 6) {
  42  |       for (let i = 0; i < otp.length; i++) await otpDigits.nth(i).fill(otp[i]);
  43  |     } else {
  44  |       await page.getByRole('textbox').first().fill(otp);
  45  |     }
> 46  |     await page.getByRole('button', { name: /verify|login|submit|continue/i }).first().click();
      |                                                                                       ^ Error: locator.click: Test timeout of 120000ms exceeded.
  47  |     // On ke/bomet the SPA performs an MDMS round-trip before settling on
  48  |     // /all-services or /select-language.  The 25 s budget is extended to
  49  |     // 45 s; the regex excludes only the /login leaf so any citizen sub-path
  50  |     // (including intermediate select-language / select-city routes) satisfies
  51  |     // the guard and the test continues without waiting for the final home.
  52  |     await page.waitForURL(/\/digit-ui\/citizen(?!\/login\b)/, { timeout: 45_000 });
  53  |     await page.waitForTimeout(3_000);
  54  | 
  55  |     // ============ Open Edit Profile ============
  56  |     await page.goto(`${BASE_URL}${CITIZEN_PROFILE_URL}?cb=${Date.now()}`);
  57  |     await page.waitForLoadState('domcontentloaded');
  58  |     await page.waitForTimeout(3_500);
  59  | 
  60  |     const sidebar = page.locator('aside, [class*="sidebar" i], [class*="SideBar" i]').first();
  61  |     const sidebarImgsBefore = await sidebar.locator('img').count();
  62  | 
  63  |     // ============ Upload photo via Change photo button + filechooser ============
  64  |     const changePhotoBtn = page.getByRole('button', { name: /change photo/i });
  65  |     if (await changePhotoBtn.isVisible().catch(() => false)) {
  66  |       const fileChooserPromise = page.waitForEvent('filechooser', { timeout: 8_000 });
  67  |       await changePhotoBtn.click();
  68  |       const fileChooser = await fileChooserPromise.catch(() => null);
  69  |       if (fileChooser) {
  70  |         await fileChooser.setFiles(path.resolve(__dirname, '../fixtures/avatar.png'));
  71  |       } else {
  72  |         await page
  73  |           .locator('input[type="file"]')
  74  |           .first()
  75  |           .setInputFiles(path.resolve(__dirname, '../fixtures/avatar.png'));
  76  |       }
  77  |     } else {
  78  |       await page
  79  |         .locator('input[type="file"]')
  80  |         .first()
  81  |         .setInputFiles(path.resolve(__dirname, '../fixtures/avatar.png'));
  82  |     }
  83  |     await page.waitForTimeout(2_500);
  84  | 
  85  |     // ============ Save — assert /_update returns non-5xx ============
  86  |     const saveResponsePromise = page.waitForResponse(
  87  |       (r) =>
  88  |         /\/user\/profile\/_update|\/user\/_updatenovalidate|\/user\/users\/_update/.test(r.url()) &&
  89  |         r.status() < 500,
  90  |       { timeout: 20_000 },
  91  |     );
  92  |     await page.getByRole('button', { name: /^save$|update profile|^update$/i }).first().click();
  93  |     const saveResp = await saveResponsePromise.catch(() => null);
  94  |     expect(saveResp, '_update endpoint must be hit and respond non-5xx').not.toBeNull();
  95  |     expect(saveResp!.status(), 'profile save round-trip must succeed').toBeLessThan(400);
  96  |     await page.waitForTimeout(3_500);
  97  | 
  98  |     // ============ No hard reload — still on /user/profile ============
  99  |     expect(page.url(), 'no hard reload should have happened — still on profile').toMatch(
  100 |       /\/digit-ui\/citizen\/user\/profile/,
  101 |     );
  102 | 
  103 |     // Record sidebar img-count delta as an observation (the render half
  104 |     // is the v2 sidebar port follow-up; we don't fail this spec on it).
  105 |     const sidebarImgsAfter = await sidebar.locator('img').count();
  106 |     test.info().annotations.push({
  107 |       type: 'observation',
  108 |       description: `sidebar <img> count before=${sidebarImgsBefore}, after=${sidebarImgsAfter} — render half tracked separately`,
  109 |     });
  110 |   });
  111 | });
  112 | 
```