import { test, expect, type Locator, type Page } from '@playwright/test';
import { loginViaApi, staffContext } from '../utils/auth';
import { authorizeUrl, identityJson, surfacePath, tenantSlug } from '../utils/identity-bff';
import { BASE_URL, TENANT, ADMIN_USER, ADMIN_PASS, KC_REALM } from '../utils/env';
import { getPersona, type ResolvedPersona } from '../utils/personas';

/**
 * The wrong-password target: a Keycloak login with no DIGIT user and no roles
 * (scripts/seed-personas.ts seeds LOGIN_PROBE_LOGIN and writes its password),
 * so brute-force protection counts these failures against it, never a persona.
 */
const PROBE_LOGIN = process.env.LOGIN_PROBE_LOGIN?.trim() ?? '';

/** Keycloak's refusal: the stock theme's field error and feedback, the employee theme's toast and field error. */
const REFUSAL = '#input-error, #input-error-password, .kc-feedback-text, #dg-toast[role="alert"], .dg-field-error';

/**
 * Post a pair through the hosted form the way hostedSignIn does, whichever
 * Keycloak theme: one page or identity-first (username, then password), the
 * consent box ticked only where the theme has one, #kc-login or the plain
 * submit. Then Keycloak's refusal must show, and no session may result.
 */
async function expectRefused(page: Page, username: string, password: string): Promise<void> {
  await page.goto(authorizeUrl(BASE_URL, 'employee'));
  await page.locator('#username').fill(username);
  const submit = page.locator('#kc-login, button[type="submit"]').first();
  const refusal = page.locator(REFUSAL).first();
  const passwordField = page.locator('#password');
  if (!(await passwordField.isVisible())) {
    await submit.click();
    // Identity-first: an unknown login may be refused on the username page.
    await expect(passwordField.or(refusal).first()).toBeVisible();
  }
  if (await passwordField.isVisible()) {
    await passwordField.fill(password);
    const consent = page.locator('#privacy-component-check');
    // The digit-employee theme keeps #kc-login disabled until consent is ticked.
    if (await consent.count()) await consent.check({ force: true });
    await submit.click();
  }
  await expect(refusal).toBeVisible();
  // CMS/148: the refusal reads as a sentence, not a raw localization key such as
  // INVALID_CREDENTIALS or login.error.invalid.
  const message = (await refusal.innerText()).trim();
  expect(message, 'the sign-in error must say something').not.toBe('');
  expect(message, `"${message}" looks like a raw localization key`).not.toMatch(/^[A-Za-z0-9]+([._][A-Za-z0-9]+)+$/);
  expect(message, `"${message}" should be words`).toMatch(/[a-z]{2,}\s+[a-z]{2,}/i);
  const response = await page.request.get(`${BASE_URL}/identity/v1/session?surface=employee`);
  const session = await identityJson<{ authenticated: boolean; code: string }>(response, 401);
  expect(session.authenticated).toBe(false);
  expect(session.code).toBe('SESSION_REQUIRED');
}

// Wrong passwords are typed by the BFF block below. The hosted-page block at the
// end types real persona credentials (without fill(), see typeQuietly), so
// tracing is off for the whole file: Playwright can't switch it per describe.
test.use({ storageState: { cookies: [], origins: [] }, trace: 'off' });
test.describe('Employee Login — BFF', () => {
  test('valid credentials return access token', { tag: ['@area:auth', '@persona:employee'] }, async ({ page }) => {
    const context = await staffContext(page, { tenant: TENANT, username: ADMIN_USER, password: ADMIN_PASS }, 'employee');
    expect(Boolean(context.access_token)).toBe(true);
    expect(context.UserRequest.type).toBe('EMPLOYEE');
    expect(context.UserRequest.tenantId).toBe(TENANT);
    expect('refresh_token' in context).toBe(false);
  });

  test('an unknown login is rejected with a readable message @CMS/148', { tag: ['@area:auth', '@persona:employee'] }, async ({ page }) => {
    await expectRefused(page, `pw-no-such-user-${Date.now()}@example.invalid`, 'wrong-password');
  });

  test('a real account with a wrong password is rejected with a readable message @CMS/148', { tag: ['@area:auth', '@persona:employee'] }, async ({ page }) => {
    expect(PROBE_LOGIN, 'Set LOGIN_PROBE_LOGIN in the env profile and seed it with scripts/seed-personas.ts').not.toBe('');
    await expectRefused(page, PROBE_LOGIN, `wrong-${Date.now()}`);
  });

  test('API session injection loads employee home', { tag: ['@area:auth', '@persona:employee'] }, async ({ page }) => {
    await loginViaApi(page, { tenant: TENANT, username: ADMIN_USER, password: ADMIN_PASS });
    expect(page.url()).toContain('/employee');
    await expect(page).not.toHaveURL(/\/user\/login/);
    expect(await page.locator('body').innerText()).not.toContain('Something went wrong');
    expect(await page.evaluate(() => Boolean(localStorage.getItem('Employee.token')))).toBe(true);
  });
});

/**
 * Sign-in and sign-out through the hosted page, as a person does it.
 *
 * These are the only tests here that put a real persona password on a page.
 * fill() would write the value into the step title ('Fill "<value>"') of the
 * HTML report, so the credentials are set with typeQuietly(), and tracing is
 * off for this file (utils/identity-bff.ts hostedSignIn refuses traced pages
 * for the same reason).
 */
test.describe('Employee sign-in and sign-out through the hosted page', () => {

  const inbox = () => `${BASE_URL}${surfacePath('employee', 'pgr/inbox-v2')}`;

  /** Sets an input's value without the value appearing in any report step title. */
  async function typeQuietly(field: Locator, value: string): Promise<void> {
    await field.evaluate((el, v) => {
      const input = el as HTMLInputElement;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, v);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }, value);
    await expect(field).not.toHaveValue('');
  }

  async function signInOnHostedPage(page: Page, person: ResolvedPersona): Promise<void> {
    await page.goto(authorizeUrl(BASE_URL, 'employee'));
    const username = page.locator('#username');
    await expect(username).toBeVisible();
    await typeQuietly(username, person.username);
    const submit = page.locator('#kc-login, button[type="submit"]').first();
    const password = page.locator('#password');
    if (!(await password.isVisible())) await submit.click();
    await expect(password).toBeVisible();
    await typeQuietly(password, person.password);
    const consent = page.locator('#privacy-component-check');
    if (await consent.count()) await consent.check({ force: true });
    await submit.click();
    await page.waitForURL((u) => u.pathname.includes('/digit-ui/employee'), { timeout: 30_000 });
    await expect.poll(async () => (await page.request.get(`${BASE_URL}/identity/v1/session?surface=employee`)).status(),
      { message: 'the hosted sign-in should leave an employee session' }).toBe(200);
  }

  /** Logs out from the header's profile menu and confirms; returns once the sign-in page has loaded. */
  async function logOut(page: Page): Promise<void> {
    const profile = page.locator('.header-dropdown-profile').first();
    await expect(profile).toBeVisible({ timeout: 20_000 });
    const button = profile.locator('xpath=ancestor::button[1]');
    await ((await button.count()) ? button : profile).click();
    await page.locator('.header-dropdown-option, [role="menuitem"]').filter({ hasText: /log ?out/i }).first().click();
    const dialog = page.locator('.digit-logout-popup-wrapper');
    await expect(dialog).toBeVisible();
    await Promise.all([
      page.waitForURL(/\/auth\/realms\//, { timeout: 30_000 }),
      dialog.getByRole('button', { name: /log ?out/i }).click(),
    ]);
    await expect(page.locator('#username')).toBeVisible();
  }

  /** The signed-in employee's uuid, as the app stored it. */
  const appUser = (page: Page) => page
    .evaluate(() => JSON.parse(localStorage.getItem('Employee.user-info') || '{}').uuid as string | undefined)
    .catch(() => undefined); // the landing page may still be navigating; the caller polls

  test('logout ends the app session, lands on the sign-in page and asks for credentials again @CMS/21 @CMS/144', {
    annotation: {
      type: 'description',
      description: `CMS/21, CMS/144: logging out of the employee app sends the user to the sign-in page and ends the session; going back or reopening a page asks for credentials again.

Steps:
1. Sign the GRO in on the hosted page and open the inbox (control: the identity session is live).
2. Log out from the profile menu and confirm: the browser lands on this realm's sign-in page for the same workspace, showing the credential form.
3. The identity session is gone (401 SESSION_REQUIRED).
4. Browser Back, and opening the inbox URL again, both end on the credential form.
Not checked: Keycloak's own server-side session. The identity service always starts sign-in with prompt=login, and a prompt=none probe finds no Keycloak session even while signed in, so the browser offers no signal for it.`,
    },
    tag: ['@area:auth', '@area:keycloak', '@persona:employee', '@layer:ui', '@kind:security'],
  }, async ({ page }) => {
    const gro = await getPersona('gro');
    await signInOnHostedPage(page, gro);
    await page.goto(inbox());
    await expect(page).toHaveURL(/\/pgr\/inbox/);

    await logOut(page);
    const signInPage = new URL(page.url());
    expect(signInPage.pathname).toBe(`/auth/realms/${KC_REALM}/protocol/openid-connect/auth`);
    expect(signInPage.searchParams.get('digit_tenant')).toBe(tenantSlug());

    const session = await identityJson<{ authenticated: boolean; code: string }>(
      await page.request.get(`${BASE_URL}/identity/v1/session?surface=employee`), 401);
    expect(session.code).toBe('SESSION_REQUIRED');

    await page.goBack();
    await expect(page.locator('#username'), 'Back after logout must ask for credentials').toBeVisible({ timeout: 20_000 });
    await page.goto(inbox());
    await expect(page.locator('#username'), 'reopening the inbox after logout must ask for credentials').toBeVisible({ timeout: 20_000 });
    await expect(page).not.toHaveURL(/\/pgr\/inbox/);
  });

  test('after one employee logs out another signs in to their own account, and the first signs in again @CMS/183 @EN2.20/038', {
    annotation: {
      type: 'description',
      description: `CMS/183: when the previous user has logged out, a new user can sign in in the same browser and gets their own session. EN2.20/038: an employee can sign in, log out and sign in again with the same credentials.

Steps:
1. Sign the GRO in on the hosted page: the app's stored user is the GRO.
2. Log out; sign the LME in on the same browser: the app's stored user is now the LME, not the GRO.
3. Log out; sign the GRO in again with the same credentials: it succeeds and the stored user is the GRO.
4. Log out.`,
    },
    tag: ['@area:auth', '@area:keycloak', '@persona:employee', '@layer:ui', '@kind:security'],
  }, async ({ page }) => {
    const gro = await getPersona('gro');
    const lme = await getPersona('lme');
    expect(lme.uuid, 'the GRO and LME personas must be different people').not.toBe(gro.uuid);

    await signInOnHostedPage(page, gro);
    await expect.poll(() => appUser(page)).toBe(gro.uuid);
    await logOut(page);

    await signInOnHostedPage(page, lme);
    await expect.poll(() => appUser(page), 'the second user must get their own session').toBe(lme.uuid);
    await logOut(page);

    await signInOnHostedPage(page, gro);
    await expect.poll(() => appUser(page), 'the first user signs in again with the same credentials').toBe(gro.uuid);
    await logOut(page);
  });

  test('the Privacy Policy on the sign-in page opens the policy text @EN2.20/038', {
    annotation: {
      type: 'description',
      description: `EN2.20/038: the Privacy Policy link on the employee sign-in page opens the policy text.

Steps:
1. Open the employee sign-in page and move to the password step: the consent checkbox and its "Privacy Policy" text show (control).
2. Click "Privacy Policy": a new tab or a dialog with the policy text opens.`,
    },
    tag: ['@area:auth', '@area:keycloak', '@persona:employee', '@layer:ui', '@kind:functional'],
  }, async ({ page }) => {
    await page.goto(authorizeUrl(BASE_URL, 'employee'));
    const username = page.locator('#username');
    await expect(username).toBeVisible();
    const consent = page.locator('#privacy-component-check');
    if (!(await consent.count())) {
      await typeQuietly(username, `pw-privacy-${Date.now()}@example.invalid`);
      await page.locator('#kc-login, button[type="submit"]').first().click();
    }
    await expect(consent).toBeAttached();
    const link = page.getByText(/privacy policy/i).last();
    await expect(link).toBeVisible();

    const before = (await page.locator('body').innerText()).length;
    const popup = page.context().waitForEvent('page', { timeout: 8_000 }).catch(() => null);
    await link.click();
    const opened = await popup;
    if (opened) {
      await opened.waitForLoadState();
      expect((await opened.locator('body').innerText()).length, 'the policy page must hold text').toBeGreaterThan(200);
      return;
    }
    await expect(
      page.locator('[role="dialog"], [role="alertdialog"]').filter({ hasText: /privacy/i }),
      'clicking Privacy Policy must open the policy (a new tab or a dialog)',
    ).toBeVisible({ timeout: 5_000 });
    expect((await page.locator('body').innerText()).length).toBeGreaterThan(before + 200);
  });
});
