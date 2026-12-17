# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: employee/login.spec.ts >> Employee sign-in and sign-out through the hosted page >> the Privacy Policy on the sign-in page opens the policy text @EN2.20/038
- Location: tests/employee/login.spec.ts:213:7

# Error details

```
Error: clicking Privacy Policy must open the policy (a new tab or a dialog)

expect(locator).toBeVisible() failed

Locator: locator('[role="dialog"], [role="alertdialog"]').filter({ hasText: /privacy/i })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - clicking Privacy Policy must open the policy (a new tab or a dialog) with timeout 5000ms
  - waiting for locator('[role="dialog"], [role="alertdialog"]').filter({ hasText: /privacy/i })

```

# Page snapshot

```yaml
- generic [ref=e4]:
  - generic [ref=e6]:
    - paragraph [ref=e9]: admin-one
    - banner [ref=e10]:
      - heading "Login" [level=1] [ref=e11]
    - generic [ref=e13]:
      - generic [ref=e14]:
        - generic [ref=e15]: Email*
        - textbox "Email" [ref=e16]
      - generic [ref=e17]:
        - generic [ref=e18]: Password*
        - generic [ref=e19]:
          - textbox "Password" [ref=e20]
          - button "Show password" [ref=e21] [cursor=pointer]:
            - img [ref=e22]
      - generic [ref=e25]:
        - generic [ref=e26]:
          - checkbox "I agree to the DIGIT's" [ref=e27] [cursor=pointer]
          - img [ref=e29] [cursor=pointer]
          - generic [ref=e31]: I agree to the DIGIT's
        - group [ref=e32]:
          - generic "Privacy Policy" [active] [ref=e33] [cursor=pointer]:
            - generic [ref=e34]: Privacy Policy
      - button "Login" [disabled]
      - button "Forgot Password?" [ref=e35] [cursor=pointer]
  - link "Powered by DIGIT" [ref=e37] [cursor=pointer]:
    - /url: https://www.digit.org/
    - img "Powered by DIGIT" [ref=e38]
```

# Test source

```ts
  148 |   test('logout ends the app session, lands on the sign-in page and asks for credentials again @CMS/21 @CMS/144', {
  149 |     annotation: {
  150 |       type: 'description',
  151 |       description: `CMS/21, CMS/144: logging out of the employee app sends the user to the sign-in page and ends the session; going back or reopening a page asks for credentials again.
  152 | 
  153 | Steps:
  154 | 1. Sign the GRO in on the hosted page and open the inbox (control: the identity session is live).
  155 | 2. Log out from the profile menu and confirm: the browser lands on this realm's sign-in page for the same workspace, showing the credential form.
  156 | 3. The identity session is gone (401 SESSION_REQUIRED).
  157 | 4. Browser Back, and opening the inbox URL again, both end on the credential form.
  158 | Not checked: Keycloak's own server-side session. The identity service always starts sign-in with prompt=login, and a prompt=none probe finds no Keycloak session even while signed in, so the browser offers no signal for it.`,
  159 |     },
  160 |     tag: ['@area:auth', '@area:keycloak', '@persona:employee', '@layer:ui', '@kind:security'],
  161 |   }, async ({ page }) => {
  162 |     const gro = await getPersona('gro');
  163 |     await signInOnHostedPage(page, gro);
  164 |     await page.goto(inbox());
  165 |     await expect(page).toHaveURL(/\/pgr\/inbox/);
  166 | 
  167 |     await logOut(page);
  168 |     const signInPage = new URL(page.url());
  169 |     expect(signInPage.pathname).toBe(`/auth/realms/${KC_REALM}/protocol/openid-connect/auth`);
  170 |     expect(signInPage.searchParams.get('digit_tenant')).toBe(tenantSlug());
  171 | 
  172 |     const session = await identityJson<{ authenticated: boolean; code: string }>(
  173 |       await page.request.get(`${BASE_URL}/identity/v1/session?surface=employee`), 401);
  174 |     expect(session.code).toBe('SESSION_REQUIRED');
  175 | 
  176 |     await page.goBack();
  177 |     await expect(page.locator('#username'), 'Back after logout must ask for credentials').toBeVisible({ timeout: 20_000 });
  178 |     await page.goto(inbox());
  179 |     await expect(page.locator('#username'), 'reopening the inbox after logout must ask for credentials').toBeVisible({ timeout: 20_000 });
  180 |     await expect(page).not.toHaveURL(/\/pgr\/inbox/);
  181 |   });
  182 | 
  183 |   test('after one employee logs out another signs in to their own account, and the first signs in again @CMS/183 @EN2.20/038', {
  184 |     annotation: {
  185 |       type: 'description',
  186 |       description: `CMS/183: when the previous user has logged out, a new user can sign in in the same browser and gets their own session. EN2.20/038: an employee can sign in, log out and sign in again with the same credentials.
  187 | 
  188 | Steps:
  189 | 1. Sign the GRO in on the hosted page: the app's stored user is the GRO.
  190 | 2. Log out; sign the LME in on the same browser: the app's stored user is now the LME, not the GRO.
  191 | 3. Log out; sign the GRO in again with the same credentials: it succeeds and the stored user is the GRO.
  192 | 4. Log out.`,
  193 |     },
  194 |     tag: ['@area:auth', '@area:keycloak', '@persona:employee', '@layer:ui', '@kind:security'],
  195 |   }, async ({ page }) => {
  196 |     const gro = await getPersona('gro');
  197 |     const lme = await getPersona('lme');
  198 |     expect(lme.uuid, 'the GRO and LME personas must be different people').not.toBe(gro.uuid);
  199 | 
  200 |     await signInOnHostedPage(page, gro);
  201 |     await expect.poll(() => appUser(page)).toBe(gro.uuid);
  202 |     await logOut(page);
  203 | 
  204 |     await signInOnHostedPage(page, lme);
  205 |     await expect.poll(() => appUser(page), 'the second user must get their own session').toBe(lme.uuid);
  206 |     await logOut(page);
  207 | 
  208 |     await signInOnHostedPage(page, gro);
  209 |     await expect.poll(() => appUser(page), 'the first user signs in again with the same credentials').toBe(gro.uuid);
  210 |     await logOut(page);
  211 |   });
  212 | 
  213 |   test('the Privacy Policy on the sign-in page opens the policy text @EN2.20/038', {
  214 |     annotation: {
  215 |       type: 'description',
  216 |       description: `EN2.20/038: the Privacy Policy link on the employee sign-in page opens the policy text.
  217 | 
  218 | Steps:
  219 | 1. Open the employee sign-in page and move to the password step: the consent checkbox and its "Privacy Policy" text show (control).
  220 | 2. Click "Privacy Policy": a new tab or a dialog with the policy text opens.`,
  221 |     },
  222 |     tag: ['@area:auth', '@area:keycloak', '@persona:employee', '@layer:ui', '@kind:functional'],
  223 |   }, async ({ page }) => {
  224 |     await page.goto(authorizeUrl(BASE_URL, 'employee'));
  225 |     const username = page.locator('#username');
  226 |     await expect(username).toBeVisible();
  227 |     const consent = page.locator('#privacy-component-check');
  228 |     if (!(await consent.count())) {
  229 |       await typeQuietly(username, `pw-privacy-${Date.now()}@example.invalid`);
  230 |       await page.locator('#kc-login, button[type="submit"]').first().click();
  231 |     }
  232 |     await expect(consent).toBeAttached();
  233 |     const link = page.getByText(/privacy policy/i).last();
  234 |     await expect(link).toBeVisible();
  235 | 
  236 |     const before = (await page.locator('body').innerText()).length;
  237 |     const popup = page.context().waitForEvent('page', { timeout: 8_000 }).catch(() => null);
  238 |     await link.click();
  239 |     const opened = await popup;
  240 |     if (opened) {
  241 |       await opened.waitForLoadState();
  242 |       expect((await opened.locator('body').innerText()).length, 'the policy page must hold text').toBeGreaterThan(200);
  243 |       return;
  244 |     }
  245 |     await expect(
  246 |       page.locator('[role="dialog"], [role="alertdialog"]').filter({ hasText: /privacy/i }),
  247 |       'clicking Privacy Policy must open the policy (a new tab or a dialog)',
> 248 |     ).toBeVisible({ timeout: 5_000 });
      |       ^ Error: clicking Privacy Policy must open the policy (a new tab or a dialog)
  249 |     expect((await page.locator('body').innerText()).length).toBeGreaterThan(before + 200);
  250 |   });
  251 | });
  252 | 
```