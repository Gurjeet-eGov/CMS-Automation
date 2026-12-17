# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: employee/change-password-visibility-812.spec.ts >> employee account — password action visibility #812 >> Account and security shows a styled password button
- Location: tests/employee/change-password-visibility-812.spec.ts:21:7

# Error details

```
Error: expect(received).not.toBe(expected) // Object.is equality

Expected: not "rgba(0, 0, 0, 0)"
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
          - generic [ref=e27]: G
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
    - main [ref=e69]:
      - generic [ref=e70]:
        - heading "Account and security" [level=1] [ref=e71]
        - generic [ref=e72]:
          - heading "gurjeet.singh+testone@egovernments.org" [level=2] [ref=e73]
          - generic [ref=e74]:
            - button "Set or update password" [ref=e75]
            - button "Set up an authenticator" [ref=e76]
            - button "Change email address" [ref=e77]
        - generic [ref=e78]:
          - heading "Signed-in sessions" [level=2] [ref=e79]
          - list [ref=e80]:
            - listitem [ref=e81]:
              - generic [ref=e82]: Configurator
              - generic [ref=e83]: 17/12/2026, 9:20:23 am
            - listitem [ref=e84]:
              - generic [ref=e85]: Employee portal
              - generic [ref=e86]: 17/12/2026, 9:20:36 am
            - listitem [ref=e87]:
              - generic [ref=e88]: Configurator
              - generic [ref=e89]: 17/12/2026, 9:20:43 am
            - listitem [ref=e90]:
              - generic [ref=e91]: Configurator
              - generic [ref=e92]: 17/12/2026, 9:29:50 am
            - listitem [ref=e93]:
              - generic [ref=e94]: Configurator
              - generic [ref=e95]: 17/12/2026, 9:20:52 am
            - listitem [ref=e96]:
              - generic [ref=e97]: Configurator
              - generic [ref=e98]: 17/12/2026, 9:21:16 am
            - listitem [ref=e99]:
              - generic [ref=e100]: Configurator
              - generic [ref=e101]: 17/12/2026, 9:21:35 am
            - listitem [ref=e102]:
              - generic [ref=e103]: Configurator
              - generic [ref=e104]: 17/12/2026, 9:23:28 am
            - listitem [ref=e105]:
              - generic [ref=e106]: Configurator
              - generic [ref=e107]: 17/12/2026, 9:24:22 am
            - listitem [ref=e108]:
              - generic [ref=e109]: Configurator
              - generic [ref=e110]: 17/12/2026, 9:26:33 am
            - listitem [ref=e111]:
              - generic [ref=e112]: Configurator
              - generic [ref=e113]: 17/12/2026, 9:26:59 am
            - listitem [ref=e114]:
              - generic [ref=e115]: Configurator
              - generic [ref=e116]: 17/12/2026, 9:27:02 am
            - listitem [ref=e117]:
              - generic [ref=e118]: Configurator
              - generic [ref=e119]: 17/12/2026, 9:28:56 am
            - listitem [ref=e120]:
              - generic [ref=e121]: Configurator
              - generic [ref=e122]: 17/12/2026, 9:30:02 am
            - listitem [ref=e123]:
              - generic [ref=e124]: Configurator
              - generic [ref=e125]: 17/12/2026, 9:33:21 am
            - listitem [ref=e126]:
              - generic [ref=e127]: Employee portal (this session)
              - generic [ref=e128]: 17/12/2026, 9:41:03 am
          - generic [ref=e129]:
            - button "Sign out other sessions" [ref=e130]
            - button "Sign out everywhere" [ref=e131]
            - button "Logout" [ref=e132]
  - img
```

# Test source

```ts
  1  | /**
  2  |  * Employee password action is a visible button (CCRS #812).
  3  |  *
  4  |  * #812 was a "Change password" control that rendered as plain text. Since
  5  |  * #1999 the profile's change-password form is gone: identity-managed staff
  6  |  * reach Keycloak's UPDATE_PASSWORD action from "Account and security"
  7  |  * (UserProfile.js -> /employee/user/account, IdentityAccount.js). This
  8  |  * spec walks that path and keeps the original styling assertion on the
  9  |  * password button. UPDATE_PASSWORD is in keycloak/realm.json's
  10 |  * clientPolicy.accountActions, so the button is expected on every deployment.
  11 |  */
  12 | import { test, expect } from '@playwright/test';
  13 | import { BASE_URL, TENANT, ADMIN_USER, ADMIN_PASS } from '../utils/env';
  14 | import { loginViaApi } from '../utils/auth';
  15 | import { surfacePath } from '../utils/identity-bff';
  16 | 
  17 | 
  18 | test.describe('employee account — password action visibility #812', () => {
  19 |   test.use({ storageState: { cookies: [], origins: [] } });
  20 | 
  21 |   test('Account and security shows a styled password button', { tag: ['@persona:employee'] }, async ({ page }) => {
  22 |     await loginViaApi(page, { tenant: TENANT, username: ADMIN_USER, password: ADMIN_PASS });
  23 | 
  24 |     await page.goto(`${BASE_URL}${surfacePath('employee', 'user/profile')}?cb=${Date.now()}`);
  25 |     const accountButton = page.getByRole('button', { name: /account and security/i });
  26 |     await expect(accountButton, 'identity-managed profile must link to Account and security').toBeVisible({ timeout: 15_000 });
  27 |     await accountButton.click();
  28 | 
  29 |     await expect(page).toHaveURL(/\/employee\/user\/account/);
  30 |     await expect(page.getByRole('heading', { name: /account and security/i })).toBeVisible({ timeout: 15_000 });
  31 | 
  32 |     // IdentityAccount.js ACTIONS.UPDATE_PASSWORD: "Set or update password".
  33 |     const passwordButton = page.getByRole('button', { name: /password/i }).first();
  34 |     await expect(passwordButton).toBeVisible({ timeout: 15_000 });
  35 | 
  36 |     // The #812 assertion: a real button surface, not transparent or white text.
  37 |     const backgroundColor = await passwordButton.evaluate((el) => getComputedStyle(el).backgroundColor);
> 38 |     expect(backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
     |                                 ^ Error: expect(received).not.toBe(expected) // Object.is equality
  39 |     expect(backgroundColor).not.toBe('rgb(255, 255, 255)');
  40 |   });
  41 | });
  42 | 
```