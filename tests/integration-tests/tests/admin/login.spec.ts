import { test, expect, request as playwrightRequest } from '@playwright/test';
import { ADMIN_USER } from '../utils/env';
import { enterHostedUsername, selectContext, IdentityHttpError } from '../utils/identity-bff';
import { signIn } from '../utils/auth';
import { BASE_URL } from '../utils/env';
import { getPersona, type ResolvedPersona } from '../utils/personas';

/** Signs the person in to the Configurator surface and selects its context, as the Configurator does. */
async function configuratorContext(person: ResolvedPersona) {
  const cookies = await signIn(BASE_URL, 'configurator', person.username, person.password);
  const api = await playwrightRequest.newContext({ storageState: { cookies, origins: [] }, ignoreHTTPSErrors: process.env.IGNORE_HTTPS_ERRORS === '1' });
  try {
    return await selectContext(api, BASE_URL, 'configurator', person.tenant);
  } finally {
    await api.dispose();
  }
}
import { detectConfiguratorLogin } from '../utils/configurator-auth';

// Replaces the three legacy/form-conditional cases without conditional skips.
test.use({ storageState: { cookies: [], origins: [] } });
test.describe('Configurator hosted sign-in', () => {
  test('fresh configurator contains no credential or tenant inputs', { tag: ['@area:auth', '@area:configurator-manage', '@persona:admin'] }, async ({ page }) => {
    expect(await detectConfiguratorLogin(page)).toBe('hosted');
    // Credentials moved to Keycloak: a fresh configurator must hold none.
    await expect(page.locator('#username, #password, #tenantCode')).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('crs-auth-state'))).toBeNull();
    await expect(page.getByRole('button', { name: /^Log in$/ })).toBeVisible();
  });

  test('hosted credential inputs start empty and declare password autocomplete', { tag: ['@area:auth', '@area:configurator-manage', '@persona:admin'] }, async ({ page }) => {
    await detectConfiguratorLogin(page);
    await page.getByRole('button', { name: /^Log in$/ }).click();
    // The original autofill guarantee now applies at the hosted credential form.
    await expect(page.locator('#username')).toBeVisible();
    await expect(page.locator('#username')).toHaveValue('');
    await enterHostedUsername(page, ADMIN_USER);
    await expect(page.locator('#password')).toHaveValue('');
    await expect(page.locator('#password')).toHaveAttribute('autocomplete', 'current-password');
    await expect(page.locator('#tenantCode')).toHaveCount(0);
  });

  test('Log in starts the password sign-in through identity-bff', { tag: ['@area:auth', '@area:configurator-manage', '@persona:admin'] }, async ({ page }) => {
    expect(await detectConfiguratorLogin(page)).toBe('hosted');
    const [authorize] = await Promise.all([
      page.waitForRequest(r => new URL(r.url()).pathname === '/identity/v1/authorize'),
      page.getByRole('button', { name: /^Log in$/ }).click(),
    ]);
    const params = new URL(authorize.url()).searchParams;
    expect(params.get('method')).toBe('password');
    expect(params.get('intent')).toBe('signin');
    expect(params.get('tenantSlug')).toBeNull();
    await expect(page.locator('#username')).toBeVisible();
    await expect(page.locator('#username')).toHaveValue('');
  });

  test('only admins get into the Configurator: a GRO and an LME are refused at sign-in @EN2.20/043', {
    annotation: {
      type: 'description',
      description: `EN2.20/043: only users with an admin role can sign in to the Configurator; others are refused at sign-in and so can't reach its employee data.

Steps:
1. Sign the admin in to the Configurator through the identity service and select its context: it succeeds (control).
2. Do the same for the GRO and the LME, with their real passwords: the password is accepted, but selecting the Configurator is refused with HTTP 403 CONFIGURATOR_ROLE_REQUIRED.
The refusal is checked at the identity service, not through the hosted page's wording, which follows the UI language.`,
    },
    tag: ['@area:auth', '@area:configurator-manage', '@persona:admin', '@layer:api', '@kind:security'],
  }, async () => {
    const admin = await getPersona('employee');
    expect((await configuratorContext(admin)).access_token, 'the admin gets a Configurator session').toBeTruthy();

    for (const key of ['gro', 'lme'] as const) {
      const persona = await getPersona(key);
      expect(persona.roles.some((r) => /ADMIN|SUPERUSER/.test(r)), `the ${key} persona must hold no admin role`).toBe(false);
      const refusal = await configuratorContext(persona).then(() => null, (err: unknown) => err);
      expect(refusal, `the ${key} must be refused at Configurator sign-in`).toBeInstanceOf(IdentityHttpError);
      expect((refusal as IdentityHttpError).status).toBe(403);
      expect((refusal as IdentityHttpError).code).toBe('CONFIGURATOR_ROLE_REQUIRED');
    }
  });
});
