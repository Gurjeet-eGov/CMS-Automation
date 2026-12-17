/** BFF replacement for the six token-exchange-overlay API cases. */
import { test, expect, request as playwrightRequest } from '@playwright/test';
import { BASE_URL, TENANT, ADMIN_USER, ADMIN_PASS, KC_BASE, KC_REALM } from '../utils/env';
import { staffContext } from '../utils/auth';
import { authorizeUrl, identityJson, citizenSignIn } from '../utils/identity-bff';
import { getPersona } from '../utils/personas';

const issuer = `${KC_BASE}/realms/${encodeURIComponent(KC_REALM)}`;
test.use({ storageState: { cookies: [], origins: [] } });
test.describe('Keycloak through identity-bff — API contract', () => {
  test('OIDC discovery: issuer includes the /auth prefix (frontendUrl regression)', { tag: ['@area:keycloak', '@persona:system'] }, async ({ request }) => {
    const discovery = await identityJson<{ issuer: string }>(await request.get(`${issuer}/.well-known/openid-configuration`));
    expect(discovery.issuer).toBe(issuer);
    expect(new URL(discovery.issuer).origin).toBe(new URL(BASE_URL).origin);
  });

  test('OIDC discovery: every endpoint URL lives under the issuer origin + /auth prefix', { tag: ['@area:keycloak', '@persona:system'] }, async ({ request }) => {
    const discovery = await identityJson<Record<string, string>>(await request.get(`${issuer}/.well-known/openid-configuration`));
    for (const [field, suffix] of [['authorization_endpoint', 'auth'], ['token_endpoint', 'token'], ['end_session_endpoint', 'logout']]) {
      expect(discovery[field]).toBe(`${issuer}/protocol/openid-connect/${suffix}`);
    }
  });

  test('Hosted sign-in and _select mint an EMPLOYEE DIGIT context', { tag: ['@area:keycloak', '@persona:system'] }, async ({ page }) => {
    const context = await staffContext(page, { tenant: TENANT, username: ADMIN_USER, password: ADMIN_PASS }, 'employee');
    expect(Boolean(context.access_token)).toBe(true);
    expect(context.UserRequest.type).toBe('EMPLOYEE');
    expect(context.UserRequest.tenantId).toBe(TENANT);
    expect(context.UserRequest.roles).toEqual(expect.arrayContaining([expect.objectContaining({ code: 'EMPLOYEE' })]));
    // BFF keeps Keycloak refresh/id tokens server-side.
    expect('refresh_token' in context).toBe(false);
    expect('id_token' in context).toBe(false);
    expect((await page.request.get(`${BASE_URL}/identity/v1/session?surface=employee`)).status()).toBe(200);
  });

  test('Selected DIGIT token round-trips directly to MDMS', { tag: ['@area:keycloak', '@persona:system'] }, async ({ page }) => {
    const context = await staffContext(page, { tenant: TENANT, username: ADMIN_USER, password: ADMIN_PASS }, 'employee');
    const response = await page.request.post(`${BASE_URL}/mdms-v2/v2/_search`, {
      data: { RequestInfo: { authToken: context.access_token }, MdmsCriteria: { tenantId: TENANT,
        schemaCode: 'common-masters.StateInfo', limit: 1, offset: 0 } },
    });
    expect(response.status()).toBe(200);
    // mdms-v2's v2 search answers `mdms` (MdmsRes is the v1 shape).
    expect(Array.isArray((await response.json()).mdms)).toBe(true);
  });

  test('BFF authorize owns PKCE and the configured Google IdP hint', { tag: ['@area:keycloak', '@persona:system'] }, async ({ request }) => {
    const offered = await identityJson<{ methods?: Array<{ id?: string }> }>(
      await request.get(`${BASE_URL}/identity/v1/auth-methods?surface=citizen&intent=signin`));
    test.skip(!offered.methods?.some(m => m.id === 'google'), 'this deployment offers citizens no Google sign-in (/identity/v1/auth-methods)');
    const response = await request.get(authorizeUrl(BASE_URL, 'citizen', 'google'), { maxRedirects: 0 });
    expect(response.status()).toBe(302);
    const destination = new URL(response.headers().location);
    expect(destination.pathname).toBe(`/auth/realms/${KC_REALM}/protocol/openid-connect/auth`);
    expect(destination.searchParams.get('code_challenge_method')).toBe('S256');
    expect(destination.searchParams.get('code_challenge')).toMatch(/^[A-Za-z0-9_-]{43,128}$/);
    expect(destination.searchParams.get('kc_idp_hint')).toBe('google');
    expect(destination.searchParams.get('redirect_uri')).toBe(`${BASE_URL}/identity/v1/callback`);
  });

  // /readyz is the BFF container's own endpoint; deployed nginx does not route it.
  test('BFF readiness reports Redis and all identity dependencies', { tag: ['@local-only', '@area:keycloak', '@persona:system'] }, async ({ request }) => {
    const body = await identityJson<{ status: string; checks: Record<string, unknown> }>(await request.get(`${BASE_URL}/readyz`));
    expect(body.status).toBe('ready');
    expect(body.checks.redis).toBe('ok');
    expect(body.checks.jwks).toBe('ok');
    expect(body.checks.keycloakAdmin).toBe('ok');
    expect(body.checks.digit).toBe('ok');
    for (const field of ['catalog', 'poller', 'reconcile']) expect(body.checks).toHaveProperty(field);
  });

  test('the employee password sign-in sends the user to Keycloak with the code flow and PKCE S256 @CMS/143', {
    annotation: {
      type: 'description',
      description: `CMS/143: staff sign in through Keycloak with the authorization code flow and PKCE.

Steps:
1. Ask the identity service to start an employee password sign-in (/identity/v1/authorize), without following its redirect.
2. It redirects to this realm's Keycloak authorization endpoint with response_type=code, a code_challenge (43-128 base64url characters) and code_challenge_method=S256, a state, and the identity service's own callback as redirect_uri.
3. No client secret travels in the browser redirect.
Landing on the app with valid credentials and the error for invalid ones are covered by employee/login.spec.ts.`,
    },
    tag: ['@area:keycloak', '@area:auth', '@persona:system', '@layer:api', '@kind:security'],
  }, async ({ request }) => {
    const response = await request.get(authorizeUrl(BASE_URL, 'employee'), { maxRedirects: 0 });
    expect(response.status()).toBe(302);
    const destination = new URL(response.headers().location, BASE_URL);
    expect(destination.pathname).toBe(`/auth/realms/${KC_REALM}/protocol/openid-connect/auth`);
    const q = destination.searchParams;
    expect(q.get('response_type')).toBe('code');
    expect(q.get('code_challenge_method')).toBe('S256');
    expect(q.get('code_challenge')).toMatch(/^[A-Za-z0-9_-]{43,128}$/);
    expect(q.get('state')).toBeTruthy();
    expect(q.get('redirect_uri')).toBe(`${BASE_URL}/identity/v1/callback`);
    expect(q.has('client_secret')).toBe(false);
  });

  test('an employee who signs in to the citizen app with their mobile number gets a separate citizen account @EN2.20/044', {
    annotation: {
      type: 'description',
      description: `EN2.20/044: an employee who signs in to the citizen app with the mobile number on their employee record is treated as a separate citizen.

Steps:
1. Read the GRO persona's employee account (uuid, type EMPLOYEE, mobile number).
2. Sign in to the citizen app with that mobile number and the OTP.
3. The citizen context is a CITIZEN account with a different uuid, and without the employee's staff roles.`,
    },
    tag: ['@area:keycloak', '@area:auth', '@persona:citizen', '@layer:api', '@kind:edge-case'],
  }, async () => {
    const employee = await getPersona('gro');
    const info = employee.userInfo as { mobileNumber?: string; type?: string } | undefined;
    expect(info?.type).toBe('EMPLOYEE');
    test.skip(!info?.mobileNumber, `the ${TENANT} GRO persona has no mobile number on its employee record`);
    const api = await playwrightRequest.newContext({ ignoreHTTPSErrors: process.env.IGNORE_HTTPS_ERRORS === '1' });
    try {
      const citizen = await citizenSignIn(api, BASE_URL, info!.mobileNumber!);
      const user = citizen.UserRequest as { uuid?: string; type?: string; roles?: Array<{ code: string }> };
      expect(user.type).toBe('CITIZEN');
      expect(user.uuid, 'the citizen account must not be the employee account').not.toBe(employee.uuid);
      const roles = (user.roles || []).map((r) => r.code);
      expect(roles).toContain('CITIZEN');
      expect(roles.filter((r) => employee.roles.includes(r) && r !== 'CITIZEN'), 'the citizen must not carry the employee\'s staff roles').toEqual([]);
    } finally {
      await api.dispose();
    }
  });
});
