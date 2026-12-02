# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api/proxy-coverage.spec.ts >> Domain Configuration >> KC client has deployment domain in redirect URIs
- Location: tests/api/proxy-coverage.spec.ts:369:7

# Error details

```
SyntaxError: Unexpected token '<', "<!doctype "... is not valid JSON
```

# Test source

```ts
  280 |     ];
  281 | 
  282 |     for (const endpoint of endpoints) {
  283 |       const result = await page.evaluate(
  284 |         async ({ url, body, token }) => {
  285 |           const resp = await fetch(url, {
  286 |             method: 'POST',
  287 |             headers: {
  288 |               Authorization: `Bearer ${token}`,
  289 |               'Content-Type': 'application/json',
  290 |             },
  291 |             body: JSON.stringify(body),
  292 |           });
  293 |           return { status: resp.status, ok: resp.ok, body: (await resp.text()).slice(0, 300) };
  294 |         },
  295 |         { url: endpoint.url, body: endpoint.body, token },
  296 |       );
  297 | 
  298 |       // The endpoint must actually WORK, which is what this test's name claims.
  299 |       //
  300 |       // The previous assertion was `toBeLessThan(500)`, which cannot fail for any
  301 |       // reachable endpoint: a 400, a 401, even a 404 from a service that does not
  302 |       // exist all satisfy it. Four of the seven endpoints here were 400ing — one
  303 |       // with a server-side NullPointerException — under a green test. Verified:
  304 |       // pointing a URL at `/pgr-servicesXXX/...` returns 404, and 404 < 500, so the
  305 |       // old form stayed green even against a service that isn't there.
  306 |       expect(
  307 |         result.ok,
  308 |         `${endpoint.name} returned ${result.status}: ${result.body}`,
  309 |       ).toBe(true);
  310 |     }
  311 |   });
  312 | 
  313 |   test('KC OIDC endpoints are accessible (not blocked by proxy)', {
  314 |     tag: ['@area:proxy', '@kind:regression', '@layer:api', '@persona:cross'],
  315 |   }, async ({ page }) => {
  316 |     test.skip(!(await kcReachable()), `Keycloak realm ${KC_REALM} discovery not reachable — KC overlay not deployed here.`);
  317 |     await page.goto(`${BASE_URL}/digit-ui/citizen`, { waitUntil: 'domcontentloaded', timeout: 15_000 });
  318 | 
  319 |     // These endpoints go directly to Keycloak (not through proxy)
  320 |     const kcEndpoints = [
  321 |       `${KC_BASE}/realms/${KC_REALM}/.well-known/openid-configuration`,
  322 |       `${KC_BASE}/realms/${KC_REALM}/protocol/openid-connect/certs`,
  323 |     ];
  324 | 
  325 |     for (const url of kcEndpoints) {
  326 |       const resp = await page.evaluate(async (url) => {
  327 |         const r = await fetch(url);
  328 |         return { status: r.status, ok: r.ok };
  329 |       }, url);
  330 | 
  331 |       expect(resp.status, `${url} returned ${resp.status}`).toBe(200);
  332 |     }
  333 |   });
  334 | 
  335 |   test('citizen flow APIs work without authentication', {
  336 |     tag: ['@area:proxy', '@kind:regression', '@layer:api', '@persona:cross'],
  337 |   }, async ({ page }) => {
  338 |     // Citizen language/login page should load MDMS and localization without JWT
  339 |     await page.goto(`${BASE_URL}/digit-ui/citizen`, {
  340 |       waitUntil: 'networkidle',
  341 |       timeout: 30_000,
  342 |     });
  343 |     await page.waitForTimeout(3000);
  344 | 
  345 |     // These calls should work without JWT (proxy forwards unchanged)
  346 |     const mdmsResult = await page.evaluate(
  347 |       async ({ baseUrl, rootTenant }) => {
  348 |         const resp = await fetch(`${baseUrl}/mdms-v2/v1/_search`, {
  349 |           method: 'POST',
  350 |           headers: { 'Content-Type': 'application/json' },
  351 |           body: JSON.stringify({
  352 |             RequestInfo: { apiId: 'Rainmaker' },
  353 |             MdmsCriteria: {
  354 |               tenantId: rootTenant,
  355 |               moduleDetails: [{ moduleName: 'tenant', masterDetails: [{ name: 'tenants' }] }],
  356 |             },
  357 |           }),
  358 |         });
  359 |         return { status: resp.status };
  360 |       },
  361 |       { baseUrl: BASE_URL, rootTenant: ROOT_TENANT },
  362 |     );
  363 | 
  364 |     expect(mdmsResult.status).toBeLessThan(500);
  365 |   });
  366 | });
  367 | 
  368 | test.describe('Domain Configuration', () => {
  369 |   test('KC client has deployment domain in redirect URIs', {
  370 |     tag: ['@area:keycloak', '@layer:api', '@persona:cross'],
  371 |   }, async ({ page }) => {
  372 |     test.skip(!(await kcReachable()), `Keycloak realm ${KC_REALM} discovery not reachable — KC overlay not deployed here.`);
  373 |     const deploymentDomain = new URL(BASE_URL).origin;
  374 | 
  375 |     // Check OIDC discovery to get the client registration info. Node fetch,
  376 |     // NOT page.evaluate: a browser-context fetch from the test page's origin
  377 |     // is subject to CORS and fails with an opaque "Failed to fetch" that says
  378 |     // nothing about redirect URIs. The dedicated CORS test next door owns the
  379 |     // browser-context angle.
> 380 |     const discovery = await (
      |                       ^ SyntaxError: Unexpected token '<', "<!doctype "... is not valid JSON
  381 |       await fetch(`${KC_BASE}/realms/${KC_REALM}/.well-known/openid-configuration`)
  382 |     ).json();
  383 | 
  384 |     expect(discovery.issuer).toBeTruthy();
  385 |     expect(discovery.authorization_endpoint).toBeTruthy();
  386 | 
  387 |     // Verify the authorization endpoint is accessible and accepts our redirect_uri
  388 |     const authUrl = new URL(discovery.authorization_endpoint);
  389 |     authUrl.searchParams.set('client_id', KC_CLIENT_ID);
  390 |     authUrl.searchParams.set('redirect_uri', `${deploymentDomain}/digit-ui/user/login`);
  391 |     authUrl.searchParams.set('response_type', 'code');
  392 |     authUrl.searchParams.set('scope', 'openid');
  393 | 
  394 |     const authRaw = await fetch(authUrl.toString(), { redirect: 'manual' });
  395 |     const authResp = { status: authRaw.status, location: authRaw.headers.get('location') };
  396 | 
  397 |     // Should redirect to login page (302) or return the login page (200)
  398 |     // NOT return an error about invalid redirect_uri
  399 |     expect(
  400 |       authResp.status,
  401 |       `KC should accept redirect_uri for ${deploymentDomain}. Got ${authResp.status}. ` +
  402 |         `If this fails, add '${deploymentDomain}/*' to the KC client's redirectUris.`,
  403 |     ).not.toBe(400);
  404 |   });
  405 | 
  406 |   test('KC CORS allows deployment domain', {
  407 |     tag: ['@area:keycloak', '@layer:api', '@persona:cross'],
  408 |   }, async ({ page }) => {
  409 |     test.skip(!(await kcReachable()), `Keycloak realm ${KC_REALM} discovery not reachable — KC overlay not deployed here.`);
  410 |     await page.goto(`${BASE_URL}/digit-ui/citizen`, {
  411 |       waitUntil: 'domcontentloaded',
  412 |       timeout: 15_000,
  413 |     });
  414 | 
  415 |     // Test that KC OIDC endpoint allows CORS from our domain
  416 |     const corsResult = await page.evaluate(
  417 |       async ({ kcBase, kcRealm }) => {
  418 |         try {
  419 |           const resp = await fetch(
  420 |             `${kcBase}/realms/${kcRealm}/.well-known/openid-configuration`,
  421 |             { mode: 'cors' },
  422 |           );
  423 |           return { ok: resp.ok, status: resp.status, corsBlocked: false };
  424 |         } catch {
  425 |           return { ok: false, status: 0, corsBlocked: true };
  426 |         }
  427 |       },
  428 |       { kcBase: KC_BASE, kcRealm: KC_REALM },
  429 |     );
  430 | 
  431 |     expect(
  432 |       corsResult.corsBlocked,
  433 |       `KC CORS blocks ${BASE_URL}. Add the domain to webOrigins in KC client config.`,
  434 |     ).toBe(false);
  435 |     expect(corsResult.ok).toBe(true);
  436 |   });
  437 | });
  438 | 
```