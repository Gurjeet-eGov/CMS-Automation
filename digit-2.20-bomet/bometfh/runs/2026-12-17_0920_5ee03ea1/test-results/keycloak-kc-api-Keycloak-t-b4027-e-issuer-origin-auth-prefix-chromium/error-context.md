# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: keycloak/kc-api.spec.ts >> Keycloak through identity-bff — API contract >> OIDC discovery: every endpoint URL lives under the issuer origin + /auth prefix
- Location: tests/keycloak/kc-api.spec.ts:17:7

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: "https://bometfeedbackhub.digit.org/auth/realms/digit/protocol/openid-connect/token"
Received: "https://bometfeedbackhub.digit.org:8000/auth/realms/digit/protocol/openid-connect/token"
```

# Test source

```ts
  1   | /** BFF replacement for the six token-exchange-overlay API cases. */
  2   | import { test, expect, request as playwrightRequest } from '@playwright/test';
  3   | import { BASE_URL, TENANT, ADMIN_USER, ADMIN_PASS, KC_BASE, KC_REALM } from '../utils/env';
  4   | import { staffContext } from '../utils/auth';
  5   | import { authorizeUrl, identityJson, citizenSignIn } from '../utils/identity-bff';
  6   | import { getPersona } from '../utils/personas';
  7   | 
  8   | const issuer = `${KC_BASE}/realms/${encodeURIComponent(KC_REALM)}`;
  9   | test.use({ storageState: { cookies: [], origins: [] } });
  10  | test.describe('Keycloak through identity-bff — API contract', () => {
  11  |   test('OIDC discovery: issuer includes the /auth prefix (frontendUrl regression)', { tag: ['@area:keycloak', '@persona:system'] }, async ({ request }) => {
  12  |     const discovery = await identityJson<{ issuer: string }>(await request.get(`${issuer}/.well-known/openid-configuration`));
  13  |     expect(discovery.issuer).toBe(issuer);
  14  |     expect(new URL(discovery.issuer).origin).toBe(new URL(BASE_URL).origin);
  15  |   });
  16  | 
  17  |   test('OIDC discovery: every endpoint URL lives under the issuer origin + /auth prefix', { tag: ['@area:keycloak', '@persona:system'] }, async ({ request }) => {
  18  |     const discovery = await identityJson<Record<string, string>>(await request.get(`${issuer}/.well-known/openid-configuration`));
  19  |     for (const [field, suffix] of [['authorization_endpoint', 'auth'], ['token_endpoint', 'token'], ['end_session_endpoint', 'logout']]) {
> 20  |       expect(discovery[field]).toBe(`${issuer}/protocol/openid-connect/${suffix}`);
      |                                ^ Error: expect(received).toBe(expected) // Object.is equality
  21  |     }
  22  |   });
  23  | 
  24  |   test('Hosted sign-in and _select mint an EMPLOYEE DIGIT context', { tag: ['@area:keycloak', '@persona:system'] }, async ({ page }) => {
  25  |     const context = await staffContext(page, { tenant: TENANT, username: ADMIN_USER, password: ADMIN_PASS }, 'employee');
  26  |     expect(Boolean(context.access_token)).toBe(true);
  27  |     expect(context.UserRequest.type).toBe('EMPLOYEE');
  28  |     expect(context.UserRequest.tenantId).toBe(TENANT);
  29  |     expect(context.UserRequest.roles).toEqual(expect.arrayContaining([expect.objectContaining({ code: 'EMPLOYEE' })]));
  30  |     // BFF keeps Keycloak refresh/id tokens server-side.
  31  |     expect('refresh_token' in context).toBe(false);
  32  |     expect('id_token' in context).toBe(false);
  33  |     expect((await page.request.get(`${BASE_URL}/identity/v1/session?surface=employee`)).status()).toBe(200);
  34  |   });
  35  | 
  36  |   test('Selected DIGIT token round-trips directly to MDMS', { tag: ['@area:keycloak', '@persona:system'] }, async ({ page }) => {
  37  |     const context = await staffContext(page, { tenant: TENANT, username: ADMIN_USER, password: ADMIN_PASS }, 'employee');
  38  |     const response = await page.request.post(`${BASE_URL}/mdms-v2/v2/_search`, {
  39  |       data: { RequestInfo: { authToken: context.access_token }, MdmsCriteria: { tenantId: TENANT,
  40  |         schemaCode: 'common-masters.StateInfo', limit: 1, offset: 0 } },
  41  |     });
  42  |     expect(response.status()).toBe(200);
  43  |     // mdms-v2's v2 search answers `mdms` (MdmsRes is the v1 shape).
  44  |     expect(Array.isArray((await response.json()).mdms)).toBe(true);
  45  |   });
  46  | 
  47  |   test('BFF authorize owns PKCE and the configured Google IdP hint', { tag: ['@area:keycloak', '@persona:system'] }, async ({ request }) => {
  48  |     const offered = await identityJson<{ methods?: Array<{ id?: string }> }>(
  49  |       await request.get(`${BASE_URL}/identity/v1/auth-methods?surface=citizen&intent=signin`));
  50  |     test.skip(!offered.methods?.some(m => m.id === 'google'), 'this deployment offers citizens no Google sign-in (/identity/v1/auth-methods)');
  51  |     const response = await request.get(authorizeUrl(BASE_URL, 'citizen', 'google'), { maxRedirects: 0 });
  52  |     expect(response.status()).toBe(302);
  53  |     const destination = new URL(response.headers().location);
  54  |     expect(destination.pathname).toBe(`/auth/realms/${KC_REALM}/protocol/openid-connect/auth`);
  55  |     expect(destination.searchParams.get('code_challenge_method')).toBe('S256');
  56  |     expect(destination.searchParams.get('code_challenge')).toMatch(/^[A-Za-z0-9_-]{43,128}$/);
  57  |     expect(destination.searchParams.get('kc_idp_hint')).toBe('google');
  58  |     expect(destination.searchParams.get('redirect_uri')).toBe(`${BASE_URL}/identity/v1/callback`);
  59  |   });
  60  | 
  61  |   // /readyz is the BFF container's own endpoint; deployed nginx does not route it.
  62  |   test('BFF readiness reports Redis and all identity dependencies', { tag: ['@local-only', '@area:keycloak', '@persona:system'] }, async ({ request }) => {
  63  |     const body = await identityJson<{ status: string; checks: Record<string, unknown> }>(await request.get(`${BASE_URL}/readyz`));
  64  |     expect(body.status).toBe('ready');
  65  |     expect(body.checks.redis).toBe('ok');
  66  |     expect(body.checks.jwks).toBe('ok');
  67  |     expect(body.checks.keycloakAdmin).toBe('ok');
  68  |     expect(body.checks.digit).toBe('ok');
  69  |     for (const field of ['catalog', 'poller', 'reconcile']) expect(body.checks).toHaveProperty(field);
  70  |   });
  71  | 
  72  |   test('the employee password sign-in sends the user to Keycloak with the code flow and PKCE S256 @CMS/143', {
  73  |     annotation: {
  74  |       type: 'description',
  75  |       description: `CMS/143: staff sign in through Keycloak with the authorization code flow and PKCE.
  76  | 
  77  | Steps:
  78  | 1. Ask the identity service to start an employee password sign-in (/identity/v1/authorize), without following its redirect.
  79  | 2. It redirects to this realm's Keycloak authorization endpoint with response_type=code, a code_challenge (43-128 base64url characters) and code_challenge_method=S256, a state, and the identity service's own callback as redirect_uri.
  80  | 3. No client secret travels in the browser redirect.
  81  | Landing on the app with valid credentials and the error for invalid ones are covered by employee/login.spec.ts.`,
  82  |     },
  83  |     tag: ['@area:keycloak', '@area:auth', '@persona:system', '@layer:api', '@kind:security'],
  84  |   }, async ({ request }) => {
  85  |     const response = await request.get(authorizeUrl(BASE_URL, 'employee'), { maxRedirects: 0 });
  86  |     expect(response.status()).toBe(302);
  87  |     const destination = new URL(response.headers().location, BASE_URL);
  88  |     expect(destination.pathname).toBe(`/auth/realms/${KC_REALM}/protocol/openid-connect/auth`);
  89  |     const q = destination.searchParams;
  90  |     expect(q.get('response_type')).toBe('code');
  91  |     expect(q.get('code_challenge_method')).toBe('S256');
  92  |     expect(q.get('code_challenge')).toMatch(/^[A-Za-z0-9_-]{43,128}$/);
  93  |     expect(q.get('state')).toBeTruthy();
  94  |     expect(q.get('redirect_uri')).toBe(`${BASE_URL}/identity/v1/callback`);
  95  |     expect(q.has('client_secret')).toBe(false);
  96  |   });
  97  | 
  98  |   test('an employee who signs in to the citizen app with their mobile number gets a separate citizen account @EN2.20/044', {
  99  |     annotation: {
  100 |       type: 'description',
  101 |       description: `EN2.20/044: an employee who signs in to the citizen app with the mobile number on their employee record is treated as a separate citizen.
  102 | 
  103 | Steps:
  104 | 1. Read the GRO persona's employee account (uuid, type EMPLOYEE, mobile number).
  105 | 2. Sign in to the citizen app with that mobile number and the OTP.
  106 | 3. The citizen context is a CITIZEN account with a different uuid, and without the employee's staff roles.`,
  107 |     },
  108 |     tag: ['@area:keycloak', '@area:auth', '@persona:citizen', '@layer:api', '@kind:edge-case'],
  109 |   }, async () => {
  110 |     const employee = await getPersona('gro');
  111 |     const info = employee.userInfo as { mobileNumber?: string; type?: string } | undefined;
  112 |     expect(info?.type).toBe('EMPLOYEE');
  113 |     test.skip(!info?.mobileNumber, `the ${TENANT} GRO persona has no mobile number on its employee record`);
  114 |     const api = await playwrightRequest.newContext({ ignoreHTTPSErrors: process.env.IGNORE_HTTPS_ERRORS === '1' });
  115 |     try {
  116 |       const citizen = await citizenSignIn(api, BASE_URL, info!.mobileNumber!);
  117 |       const user = citizen.UserRequest as { uuid?: string; type?: string; roles?: Array<{ code: string }> };
  118 |       expect(user.type).toBe('CITIZEN');
  119 |       expect(user.uuid, 'the citizen account must not be the employee account').not.toBe(employee.uuid);
  120 |       const roles = (user.roles || []).map((r) => r.code);
```