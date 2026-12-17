# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: keycloak/kc-api.spec.ts >> Keycloak SSO — API contract >> Overlay-issued JWT round-trips through the proxy: /mdms-v2 _search returns a DIGIT response (not 401)
- Location: tests/keycloak/kc-api.spec.ts:121:7

# Error details

```
Error: expect(received).toBeTruthy()

Received: false
```

# Test source

```ts
  35  |   KC_REALM,
  36  |   KC_CLIENT_ID,
  37  |   TOKEN_EXCHANGE_BASE,
  38  |   CITIZEN_BASENAME,
  39  |   decodeJwtPayload,
  40  | } from '../utils/env';
  41  | 
  42  | const REALM_BASE = `${KC_BASE}/realms/${encodeURIComponent(KC_REALM)}`;
  43  | const WELL_KNOWN = `${REALM_BASE}/.well-known/openid-configuration`;
  44  | const OVERLAY_TOKEN = `${TOKEN_EXCHANGE_BASE}/realms/${encodeURIComponent(KC_REALM)}/protocol/openid-connect/token`;
  45  | 
  46  | // Skip the whole file (rather than each test) when KC isn't deployed on the
  47  | // target — the run reports `skipped` cleanly instead of 4 individual 404s.
  48  | test.describe('Keycloak SSO — API contract', () => {
  49  |   test.beforeAll(async () => {
  50  |     const probe = await playwrightRequest.newContext({ timeout: 8000 });
  51  |     try {
  52  |       const r = await probe.get(WELL_KNOWN);
  53  |       test.skip(
  54  |         !r.ok(),
  55  |         `Keycloak realm ${KC_REALM} not reachable at ${WELL_KNOWN} ` +
  56  |           `(status=${r.status()}). Deploy KC + token-exchange-svc or set KC_BASE/KC_REALM.`,
  57  |       );
  58  |     } finally {
  59  |       await probe.dispose();
  60  |     }
  61  |   });
  62  | 
  63  |   test('OIDC discovery: issuer includes the /auth prefix (frontendUrl regression)', { tag: ['@persona:system'] }, async ({ request }) => {
  64  |     const resp = await request.get(WELL_KNOWN);
  65  |     expect(resp.ok(), `well-known unreachable at ${WELL_KNOWN}`).toBeTruthy();
  66  |     const cfg = await resp.json();
  67  | 
  68  |     // Without realm.attributes.frontendUrl, KC falls back to KC_HOSTNAME
  69  |     // with the path stripped — issuer comes out as https://host/realms/...
  70  |     // The unprefixed URL bypasses the nginx /auth/ route and 404s at Kong.
  71  |     // Pinning the issuer to /auth/realms/<realm> proves the fix is live.
  72  |     expect(cfg.issuer).toBe(`${BASE_URL}/auth/realms/${KC_REALM}`);
  73  |   });
  74  | 
  75  |   test('OIDC discovery: every endpoint URL lives under the issuer origin + /auth prefix', { tag: ['@persona:system'] }, async ({ request }) => {
  76  |     const cfg = await (await request.get(WELL_KNOWN)).json();
  77  |     const prefix = `${BASE_URL}/auth/realms/${KC_REALM}`;
  78  |     // The SPA computes its KC URLs from KC_BASE + REALM (not from the
  79  |     // well-known) — so a mismatch between what KC advertises here and what
  80  |     // the SPA constructs would break the OAuth round-trip silently. Pin
  81  |     // both shapes.
  82  |     expect(cfg.authorization_endpoint).toBe(`${prefix}/protocol/openid-connect/auth`);
  83  |     expect(cfg.token_endpoint).toBe(`${prefix}/protocol/openid-connect/token`);
  84  |     expect(cfg.end_session_endpoint).toBe(`${prefix}/protocol/openid-connect/logout`);
  85  |   });
  86  | 
  87  |   test('Overlay password grant mints a KC JWT for ADMIN (KC→DIGIT fallback on first login, KC direct after)', { tag: ['@persona:system'] }, async ({ request }) => {
  88  |     const body = new URLSearchParams({
  89  |       grant_type: 'password',
  90  |       client_id: KC_CLIENT_ID,
  91  |       username: ADMIN_USER,
  92  |       password: ADMIN_PASS,
  93  |       scope: 'openid',
  94  |       tenantId: ROOT_TENANT,
  95  |       userType: 'EMPLOYEE',
  96  |     });
  97  |     const resp = await request.post(OVERLAY_TOKEN, {
  98  |       headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  99  |       data: body.toString(),
  100 |     });
  101 |     expect(resp.ok(), `overlay refused password grant: ${resp.status()} ${await resp.text()}`).toBeTruthy();
  102 | 
  103 |     const tokens = await resp.json();
  104 |     // Both refresh + id tokens are required for the SPA's silent renewal +
  105 |     // RP-initiated logout flows. If the overlay's KC fallback drops either
  106 |     // one, the UI silently regresses — pin it here.
  107 |     expect(tokens.access_token, 'access_token').toBeTruthy();
  108 |     expect(tokens.refresh_token, 'refresh_token').toBeTruthy();
  109 |     expect(tokens.id_token, 'id_token').toBeTruthy();
  110 | 
  111 |     const claims = decodeJwtPayload(tokens.access_token);
  112 |     // Issuer + realm_access.roles together prove the token actually came
  113 |     // from our realm (overlay wasn't passing through a DIGIT opaque token
  114 |     // unchanged). 'EMPLOYEE' is on every ADMIN-seeded user; assert it.
  115 |     expect(claims.iss).toBe(`${BASE_URL}/auth/realms/${KC_REALM}`);
  116 |     expect(claims.typ).toBe('Bearer');
  117 |     expect(claims.preferred_username, 'preferred_username').toBeTruthy();
  118 |     expect(claims.realm_access?.roles, 'realm_access.roles').toEqual(expect.arrayContaining(['EMPLOYEE']));
  119 |   });
  120 | 
  121 |   test('Overlay-issued JWT round-trips through the proxy: /mdms-v2 _search returns a DIGIT response (not 401)', { tag: ['@persona:system'] }, async ({ request }) => {
  122 |     // Mint a token via the overlay.
  123 |     const tokenResp = await request.post(OVERLAY_TOKEN, {
  124 |       headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  125 |       data: new URLSearchParams({
  126 |         grant_type: 'password',
  127 |         client_id: KC_CLIENT_ID,
  128 |         username: ADMIN_USER,
  129 |         password: ADMIN_PASS,
  130 |         scope: 'openid',
  131 |         tenantId: ROOT_TENANT,
  132 |         userType: 'EMPLOYEE',
  133 |       }).toString(),
  134 |     });
> 135 |     expect(tokenResp.ok()).toBeTruthy();
      |                            ^ Error: expect(received).toBeTruthy()
  136 |     const accessToken = (await tokenResp.json()).access_token;
  137 | 
  138 |     // Use it as Authorization: Bearer against the overlay-routed MDMS API.
  139 |     // StateInfo is the canonical "any-tenant-has-this" probe (the same one
  140 |     // the deploy validation runs).
  141 |     const mdmsResp = await request.post(
  142 |       `${TOKEN_EXCHANGE_BASE}/mdms-v2/v2/_search`,
  143 |       {
  144 |         headers: {
  145 |           'Content-Type': 'application/json',
  146 |           Authorization: `Bearer ${accessToken}`,
  147 |         },
  148 |         data: {
  149 |           RequestInfo: { authToken: accessToken },
  150 |           MdmsCriteria: {
  151 |             tenantId: ROOT_TENANT,
  152 |             moduleDetails: [
  153 |               { moduleName: 'common-masters', masterDetails: [{ name: 'StateInfo' }] },
  154 |             ],
  155 |           },
  156 |         },
  157 |       },
  158 |     );
  159 |     // The overlay validates the JWT first — a 401 here means the JWT
  160 |     // didn't survive the round-trip (most often: jwks_uri pointing at the
  161 |     // wrong realm, or KC_HOSTNAME / frontendUrl mismatch making the
  162 |     // overlay-side validator reject its own issuer's tokens). Anything
  163 |     // that's NOT 401 means the bearer was accepted; we don't gate on
  164 |     // MDMS having StateInfo seeded for this tenant.
  165 |     expect(
  166 |       mdmsResp.status(),
  167 |       `overlay rejected its own JWT (likely jwks mismatch): ${await mdmsResp.text()}`,
  168 |     ).not.toBe(401);
  169 |   });
  170 | 
  171 |   test('Authorize URL with PKCE + kc_idp_hint=google does not 400 at KC (realm allows the SPA client to redirect to Google)', { tag: ['@persona:system'] }, async ({ request }) => {
  172 |     // Mimic exactly what the SPA's buildAuthorizeUrl() emits: response_type=code,
  173 |     // scope=openid, PKCE S256, kc_idp_hint=google, redirect_uri in the
  174 |     // /citizen/* allowlist. KC would 400 if any of these were missing
  175 |     // requirements the realm/client enforces — that's the regression we
  176 |     // hit twice already (missing code_challenge_method, unauthorized_client).
  177 |     const redirectUri = `${BASE_URL}${CITIZEN_BASENAME}/auth/callback`;
  178 |     const challenge = 'EXAMPLECHALLENGE_'.padEnd(43, 'A'); // any 43..128 char base64url
  179 |     const params = new URLSearchParams({
  180 |       client_id: KC_CLIENT_ID,
  181 |       redirect_uri: redirectUri,
  182 |       response_type: 'code',
  183 |       scope: 'openid',
  184 |       state: 'pwtest-state',
  185 |       code_challenge: challenge,
  186 |       code_challenge_method: 'S256',
  187 |       kc_idp_hint: 'google',
  188 |     });
  189 | 
  190 |     // Follow no redirects — we only want to know KC accepted the params.
  191 |     // A 302 to Google's accounts.google.com is success; 400/200-error-page
  192 |     // means the realm or client config drifted.
  193 |     const resp = await request.get(`${REALM_BASE}/protocol/openid-connect/auth?${params.toString()}`, {
  194 |       maxRedirects: 0,
  195 |     });
  196 |     expect([302, 303, 307]).toContain(resp.status());
  197 |     const location = resp.headers()['location'] ?? '';
  198 |     expect(location, 'no Location header on the authorize redirect').toBeTruthy();
  199 |     // kc_idp_hint=google means the redirect should go to the google IdP
  200 |     // broker (which then 302s on to Google). Either intermediate is fine.
  201 |     expect(
  202 |       location.includes('/broker/google') || location.includes('accounts.google.com'),
  203 |       `unexpected redirect target: ${location}`,
  204 |     ).toBeTruthy();
  205 |   });
  206 | 
  207 |   test('Overlay healthz: status=ok and redis connected', { tag: ['@persona:system'] }, async ({ request }) => {
  208 |     const resp = await request.get(`${TOKEN_EXCHANGE_BASE}/healthz`);
  209 |     expect(resp.ok()).toBeTruthy();
  210 |     const body = await resp.json();
  211 |     expect(body.status).toBe('ok');
  212 |     // Redis is load-bearing — the overlay caches keycloak:{sub}:{tenant}
  213 |     // → DIGIT user info there. If redis is "disconnected" every login
  214 |     // hits the slow path (DIGIT user search + provisioning) which
  215 |     // multiplies p99 by ~10x. Surface it.
  216 |     expect(body.redis).toBe('connected');
  217 |   });
  218 | });
  219 | 
```