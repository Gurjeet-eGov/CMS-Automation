/**
 * PGR Lifecycle — API-only
 *
 * Tests the complete PGR complaint lifecycle using only API calls (no browser):
 *   1. Acquire admin + citizen tokens
 *   2. Citizen creates complaint
 *   3. Admin assigns complaint
 *   4. Admin resolves complaint
 *   5. Citizen verifies resolved status
 *
 * Run: npx playwright test tests/specs/pgr-lifecycle-api.spec.ts
 */
import { test, expect, request as playwrightRequest } from '@playwright/test';
import { getDigitToken } from '../utils/auth';
import { citizenSignIn } from '../utils/identity-bff';
import { getPrincipal, fetchService, apiReject, type Principal } from '../utils/employee-ui';
import { getPersona, resolvePersona, resolveSeedPlan } from '../utils/personas';
import { pgrCreate } from '../utils/launch-fixes/api';
import { freshCitizenMobile, readProvisionedCitizen } from '../utils/citizen-provision';
import { seedComplaintAsCitizen } from '../utils/seed';
import { getProfile } from '../utils/profile';
import {
  BASE_URL, TENANT, ROOT_TENANT,
  ADMIN_USER, ADMIN_PASS, FIXED_OTP,
  DEFAULT_PASSWORD,
  GRO_USER, GRO_PASS, EMPLOYEE_USER, EMPLOYEE_PASS,
  SERVICE_CODE, LOCALITY_CODE,
  generateCitizenPhone,
} from '../utils/env';

const CITIZEN_PHONE = generateCitizenPhone();
const CITIZEN_NAME = 'E2E API Citizen';

/** Fetch the full PGR service object (needed for _update calls). */
async function fetchComplaint(token: string, userInfo: Record<string, unknown>, serviceRequestId: string): Promise<any> {
  const resp = await fetch(
    `${BASE_URL}/pgr-services/v2/request/_search?tenantId=${TENANT}&serviceRequestId=${serviceRequestId}`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker', authToken: token, userInfo } }),
    },
  );
  const data: any = await resp.json();
  return data.ServiceWrappers[0].service;
}

/** Provision by BFF phone possession; never retry with a native password. */
async function registerCitizen(phone: string): Promise<{ token: string; userInfo: Record<string, unknown> }> {
  const request = await playwrightRequest.newContext();
  try {
    const context = await citizenSignIn(request, BASE_URL, phone);
    return { token: context.access_token, userInfo: context.UserRequest };
  } finally { await request.dispose(); }
}

test.describe.serial('PGR lifecycle — API only', () => {
  let adminToken: string;
  let adminUserInfo: Record<string, unknown>;
  // PGR workflow gates actions by role: ASSIGN needs GRO, RESOLVE needs PGR_LME.
  // ADMIN/SUPERUSER is authorized for neither, so each transition is driven by
  // the persona the deployment actually requires.
  let groToken: string;
  let groUserInfo: Record<string, unknown>;
  let lmeToken: string;
  let lmeUserInfo: Record<string, unknown>;
  let citizenToken: string;
  let citizenUserInfo: Record<string, unknown>;
  let serviceRequestId: string;

  test('1 — acquire admin and citizen tokens', {
    annotation: {
      type: 'description',
      description: `Token-acquisition step of the API-only PGR lifecycle. Logs the configured ADMIN user in (root tenant) and registers a brand-new citizen via the OTP/registration helper using a freshly-generated phone — so the lifecycle has both ends of the request/resolve flow.

Steps:
1. Call getDigitToken with ROOT_TENANT, ADMIN_USER, ADMIN_PASS; assert the response contains an access_token.
2. Stash adminToken + adminUserInfo for later steps.
3. Call registerCitizen(CITIZEN_PHONE) which sends OTP, then either logs in or creates the citizen + retries login.
4. Assert the citizen response has a token; stash citizenToken + citizenUserInfo.

First link in a serial chain — every later step skips if this fails.`,
    },
    tag: ['@area:pgr', '@kind:lifecycle', '@layer:api', '@persona:cross'] }, async () => {
    const adminResp = await getDigitToken({
      tenant: ROOT_TENANT,
      username: ADMIN_USER,
      password: ADMIN_PASS,
    });
    expect(adminResp.access_token).toBeTruthy();
    adminToken = adminResp.access_token;
    adminUserInfo = adminResp.UserRequest as Record<string, unknown>;

    // GRO performs ASSIGN; PGR_LME performs RESOLVE. These employee personas
    // may live at the CITY tenant (e.g. EMP001 on mz.maputo), not the root
    // where ADMIN lives — so authenticate via getPrincipal, which probes
    // CITY→ROOT and returns null only when neither tenant accepts them.
    // The ACTOR only needs the GRO role — the department check does NOT apply
    // to it. ServiceRequestValidator.validateDepartment resolves departments
    // for request.getWorkflow().getAssignes(), i.e. the ASSIGNEE, so a bare-GRO
    // actor does not by itself produce 400 DEPARTMENT_NOT_FOUND. (An earlier
    // probe read it the other way round because actor and assignee were both
    // ADMIN; the actor=PGGRO1/assignee=ADMIN probe recorded below disambiguates
    // it.) The assignee guard is the `departmented(lme)` assertion further down.
    //
    // Still prefer the 'gro-with-department' persona: it is what the pg
    // expectations require, and on a seeded tenant it is the same employee that
    // must also be assignable. But do NOT hard-require it — a deployment with a
    // departmented LME and a bare-GRO ADMIN legitimately passes ASSIGN, so
    // falling back to GRO_USER keeps that case green rather than inventing a
    // failure the service would not raise.
    const groPersona = await resolvePersona('gro-with-department').catch(() => null);
    const gro = groPersona ?? (await getPrincipal(GRO_USER, GRO_PASS));
    expect(
      gro,
      `a GRO must log in (tried persona 'gro-with-department', then ${GRO_USER} on CITY + ROOT)`,
    ).toBeTruthy();
    groToken = gro!.token;
    groUserInfo = gro!.userInfo;

    // The ASSIGNEE must carry an HRMS department too — pgr-services rejects the
    // ASSIGN with 400 DEPARTMENT_NOT_FOUND naming the ASSIGNEE's uuid, not the
    // actor's. Probed both directions to be sure:
    //   actor=PGGRO1 (DEPT_3), assignee=PGGRO1 -> 200
    //   actor=PGGRO1 (DEPT_3), assignee=ADMIN  -> 400 DEPARTMENT_NOT_FOUND [ADMIN uuid]
    // EMPLOYEE_USER defaults to ADMIN, which holds PGR_LME but no department, so
    // the bare 'lme' persona is not sufficient to be assigned work.
    const lmePersona = await resolvePersona('lme').catch(() => null);
    const departmented = (p: { departments?: string[] } | null) => (p?.departments?.length ?? 0) > 0;
    // Fall back to the departmented GRO only when it can actually do the LME's
    // job (it must still hold PGR_LME to RESOLVE later in this chain).
    const lmeFallback = departmented(groPersona) && (groPersona?.roles ?? []).includes('PGR_LME')
      ? groPersona
      : null;
    const lme = departmented(lmePersona)
      ? lmePersona
      : (lmeFallback ?? (await getPrincipal(EMPLOYEE_USER, EMPLOYEE_PASS)));
    expect(
      lme,
      `an LME must log in (tried persona 'lme', a departmented GRO, then ${EMPLOYEE_USER})`,
    ).toBeTruthy();
    expect(
      departmented(lme as { departments?: string[] }),
      `the assignee must carry an HRMS department — pgr-services returns 400 ` +
        `DEPARTMENT_NOT_FOUND otherwise. Resolved '${(lme as { username?: string })?.username ?? EMPLOYEE_USER}' ` +
        `with departments=[${((lme as { departments?: string[] })?.departments ?? []).join(',') || 'none'}]. ` +
        `Point EMPLOYEE_USER at a departmented PGR_LME employee, or seed one.`,
    ).toBe(true);
    // ...and it must be able to do the LME's job. This same principal RESOLVEs
    // further down the chain, which pgr-services only permits for PGR_LME. The
    // 'lme' persona and the GRO fallback are both role-checked on the way in,
    // but the last-resort EMPLOYEE_USER login is not — without this, a
    // departmented non-LME reaches RESOLVE and fails there with an
    // authorisation error that reads like a workflow bug rather than a
    // misconfigured EMPLOYEE_USER.
    expect(
      (lme as { roles?: string[] })?.roles ?? [],
      `the assignee must also hold PGR_LME — it RESOLVEs later in this chain. ` +
        `Resolved '${(lme as { username?: string })?.username ?? EMPLOYEE_USER}' ` +
        `with roles=[${((lme as { roles?: string[] })?.roles ?? []).join(',') || 'none'}].`,
    ).toContain('PGR_LME');
    lmeToken = lme!.token;
    lmeUserInfo = lme!.userInfo;

    const citizenResp = await registerCitizen(CITIZEN_PHONE);
    expect(citizenResp.token).toBeTruthy();
    citizenToken = citizenResp.token;
    citizenUserInfo = citizenResp.userInfo;
    console.log(`Admin and citizen (${CITIZEN_PHONE}) tokens acquired`);
  });

  test('2 — citizen creates complaint', {
    annotation: {
      type: 'description',
      description: `Drives the citizen-create leg of the PGR lifecycle directly through pgr-services. Constructs a service object with the seeded SERVICE_CODE + LOCALITY_CODE (must include a non-null geoLocation — the persister NPEs without it), POSTs APPLY, and asserts the new complaint lands in PENDINGFORASSIGNMENT.

Steps:
1. POST /pgr-services/v2/request/_create with citizen token, full service object (tenantId, serviceCode, description with timestamp, source=web, address, citizen).
2. Workflow body: { action: 'APPLY', verificationDocuments: [] }.
3. Assert the HTTP response is ok.
4. Stash data.ServiceWrappers[0].service.serviceRequestId.
5. Assert applicationStatus === 'PENDINGFORASSIGNMENT'.

geoLocation is intentionally set to {} — non-null is the contract (null drops the complaint in the persister), and {} is stored as no location (#1581).`,
    },
    tag: ['@area:pgr', '@kind:lifecycle', '@layer:api', '@persona:cross'] }, async () => {
    const resp = await fetch(`${BASE_URL}/pgr-services/v2/request/_create`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${citizenToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        RequestInfo: { apiId: 'Rainmaker', authToken: citizenToken, userInfo: citizenUserInfo },
        service: {
          tenantId: TENANT,
          serviceCode: SERVICE_CODE,
          description: `E2E API test — ${new Date().toISOString()}`,
          source: 'web',
          address: {
            city: TENANT,
            locality: { code: LOCALITY_CODE },
            geoLocation: {},
          },
          citizen: { name: CITIZEN_NAME, mobileNumber: CITIZEN_PHONE },
        },
        workflow: { action: 'APPLY', verificationDocuments: [] },
      }),
    });

    expect(resp.ok).toBe(true);
    const data: any = await resp.json();
    serviceRequestId = data.ServiceWrappers[0].service.serviceRequestId;
    expect(data.ServiceWrappers[0].service.applicationStatus).toBe('PENDINGFORASSIGNMENT');
    console.log(`Complaint created: ${serviceRequestId} → PENDINGFORASSIGNMENT`);
  });

  test('3 — admin assigns complaint', {
    annotation: {
      type: 'description',
      description: `Drives the assignment transition. PGR _update requires the FULL service object back (id, source, address — not just the SR ID), so the test re-fetches the complaint first, then POSTs the same payload with the ASSIGN workflow action.

Steps:
1. fetchComplaint() — search PGR by serviceRequestId and pull data.ServiceWrappers[0].service.
2. POST /pgr-services/v2/request/_update?tenantId=<TENANT> with admin token.
3. Body: full service object + workflow { action: 'ASSIGN', comments: 'Assigned by API E2E test' }.
4. Assert response is ok and applicationStatus === 'PENDINGATLME'.

Catches a regression where _update silently rejects payloads missing source/id (returns INVALID_SOURCE).`,
    },
    tag: ['@area:pgr', '@kind:lifecycle', '@layer:api', '@persona:cross'] }, async () => {
    const fullService = await fetchComplaint(groToken, groUserInfo, serviceRequestId);

    // The assignee must belong to the COMPLAINT's department, not merely hold
    // one: pgr rejects a mismatch with 400 INVALID_ASSIGNMENT ("cannot be
    // assigned to employee of department [X]"). resolveSeedPlan() picks its
    // assignee from the seed service's own department, so use that uuid; the
    // env LME principal still drives RESOLVE below, which is role-gated
    // (PGR_LME), not department-gated.
    const plan = await resolveSeedPlan();
    if ('error' in plan) {
      // No fallback to the env LME: assigning a department-mismatched uuid just
      // reproduces the INVALID_ASSIGNMENT this step exists to avoid, and the
      // failure would point at authorization instead of the real cause.
      throw new Error(`resolveSeedPlan failed — cannot pick a department-matched assignee: ${plan.error}`);
    }
    const assigneeUuid = plan.assigneeUuid;

    const resp = await fetch(`${BASE_URL}/pgr-services/v2/request/_update?tenantId=${TENANT}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${groToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        RequestInfo: { apiId: 'Rainmaker', authToken: groToken, userInfo: groUserInfo },
        service: fullService,
        workflow: { action: 'ASSIGN', assignes: [assigneeUuid], comments: 'Assigned by API E2E test' },
      }),
    });

    // Read the body BEFORE asserting: pgr's refusal reason (400 DEPARTMENT_NOT_FOUND
    // vs 403 ABAC scope denial vs workflow error) points at completely different
    // fixes, and asserting on resp.ok alone throws that evidence away.
    const raw = await resp.text();
    expect(
      resp.ok,
      `ASSIGN as ${GRO_USER} (GRO) should be authorized — HTTP ${resp.status}: ${raw.slice(0, 400)}`,
    ).toBe(true);
    const data: any = JSON.parse(raw);
    expect(data.ServiceWrappers[0].service.applicationStatus).toBe('PENDINGATLME');
    console.log(`${serviceRequestId} → PENDINGATLME`);
  });

  test('4 — admin resolves complaint', {
    annotation: {
      type: 'description',
      description: `Drives the resolve transition from PENDINGATLME → RESOLVED. Same shape as the assign step: re-fetch the full service object, then POST _update with action: RESOLVE.

Steps:
1. fetchComplaint() to pull the full service object as it currently sits in PGR.
2. POST /pgr-services/v2/request/_update?tenantId=<TENANT> with admin token.
3. Body: full service object + workflow { action: 'RESOLVE', comments: 'Resolved by API E2E test' }.
4. Assert response is ok and applicationStatus === 'RESOLVED'.

This is the second-to-last step in the lifecycle; the citizen-verify step that follows confirms the citizen-side search reflects the same state.`,
    },
    tag: ['@area:pgr', '@kind:lifecycle', '@layer:api', '@persona:cross'] }, async () => {
    const fullService = await fetchComplaint(lmeToken, lmeUserInfo, serviceRequestId);

    const resp = await fetch(`${BASE_URL}/pgr-services/v2/request/_update?tenantId=${TENANT}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${lmeToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        RequestInfo: { apiId: 'Rainmaker', authToken: lmeToken, userInfo: lmeUserInfo },
        service: fullService,
        workflow: { action: 'RESOLVE', comments: 'Resolved by API E2E test' },
      }),
    });

    const rawResolve = await resp.text();
    expect(
      resp.ok,
      `RESOLVE as ${EMPLOYEE_USER} (PGR_LME) should be authorized — HTTP ${resp.status}: ${rawResolve.slice(0, 400)}`,
    ).toBe(true);
    const data: any = JSON.parse(rawResolve);
    expect(data.ServiceWrappers[0].service.applicationStatus).toBe('RESOLVED');
    console.log(`${serviceRequestId} → RESOLVED`);
  });

  test('5 — citizen verifies complaint is resolved', {
    annotation: {
      type: 'description',
      description: `Closes the loop: from the citizen's token, the complaint must show as RESOLVED. Catches role-based filtering bugs where the admin sees one state but the citizen-scoped search returns a different (or empty) result.

Steps:
1. fetchComplaint() using the citizen token + userInfo.
2. Assert service.applicationStatus === 'RESOLVED'.

If the citizen sees PENDINGATLME or 0 results, role-scoped search is broken — the citizen would never know their complaint was handled.`,
    },
    tag: ['@area:pgr', '@kind:lifecycle', '@layer:api', '@persona:cross'] }, async () => {
    const service = await fetchComplaint(citizenToken, citizenUserInfo, serviceRequestId);
    expect(service.applicationStatus).toBe('RESOLVED');
    console.log(`Citizen confirms ${serviceRequestId} is RESOLVED`);
  });
});

/**
 * Manual cases CMS/61 and CMS/121, API only: the GRO assigns and rejects a
 * complaint a CSR filed, and the routed department is stamped on assignment.
 */
test.describe('GRO acts on a complaint a CSR filed', () => {
  /** The CSR files a complaint for a fresh citizen mobile, on the seed plan's complaint type and ward. */
  async function fileAsCsr(serviceCode: string, localityCode: string): Promise<string> {
    const csr = await getPersona('csr');
    const filed = await pgrCreate({
      baseUrl: BASE_URL,
      auth: { token: csr.token, userInfo: csr.userInfo },
      tenantId: TENANT,
      serviceCode,
      localityCode,
      description: `CSR-filed for CMS/61 ${new Date().toISOString()}`,
      citizenName: 'PW Complainant',
      citizenPhone: await freshCitizenMobile(),
    });
    expect(filed.applicationStatus, `${filed.serviceRequestId}: a CSR-filed complaint starts unassigned`).toBe('PENDINGFORASSIGNMENT');
    return filed.serviceRequestId;
  }

  /** The complaint type's department, as the deployment profile read it from MDMS
   *  (ComplaintHierarchy, then ServiceDefs). */
  function departmentOf(serviceCode: string): string {
    return getProfile().complaintTypes.services.find((c) => c.serviceCode === serviceCode)?.department ?? '';
  }

  test('the GRO assigns a CSR-filed complaint, and its department is stamped on it @CMS/61 @CMS/121', {
    tag: ['@persona:api', '@area:pgr', '@layer:api', '@kind:lifecycle'],
    annotation: {
      type: 'description',
      description: [
        'CMS/61: the GRO can assign a complaint a CSR filed. CMS/121: on assignment, the routed department is recorded in the complaint\'s additional details.',
        'Steps:',
        '1. The CSR persona files a complaint (PGR _create) on the seed plan\'s complaint type and ward.',
        '2. The GRO ASSIGNs it to the seed plan\'s assignee (PGR _update).',
        '3. From the _update response: status PENDINGATLME, and additionalDetail holds the complaint type\'s department (MDMS, as the profile read it).',
      ].join('\n'),
    },
  }, async () => {
    const plan = await resolveSeedPlan();
    test.skip('error' in plan, 'error' in plan ? plan.error : '');
    if ('error' in plan) return;
    const gro: Principal = { token: plan.actor.token, userInfo: plan.actor.userInfo, roles: plan.actor.roles, authTenant: plan.actor.tenant };
    const department = departmentOf(plan.serviceCode);
    test.skip(!department, `${plan.serviceCode} has no department in RAINMAKER-PGR ComplaintHierarchy or ServiceDefs on ${TENANT}`);

    const srid = await fileAsCsr(plan.serviceCode, plan.localityCode);
    const service = await fetchService(gro, srid);
    const r = await fetch(`${BASE_URL}/pgr-services/v2/request/_update?tenantId=${encodeURIComponent(TENANT)}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${gro.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        RequestInfo: { apiId: 'Rainmaker', authToken: gro.token, userInfo: gro.userInfo },
        service,
        workflow: { action: 'ASSIGN', assignes: [plan.assigneeUuid], comments: 'CMS/61 assign' },
      }),
    });
    expect(r.ok, `ASSIGN ${srid} as ${plan.actor.username}: HTTP ${r.status}`).toBe(true);
    const updated = ((await r.json()) as any)?.ServiceWrappers?.[0]?.service ?? {};
    expect(updated.applicationStatus, 'the GRO\'s ASSIGN moves the CSR-filed complaint to PENDINGATLME').toBe('PENDINGATLME');
    const detail = updated.additionalDetail ?? {};
    const stamped = Object.entries(detail).filter(([, v]) => v === department).map(([k]) => k);
    expect(stamped, `additionalDetail records the routed department ${department} (additionalDetail: ${JSON.stringify(detail).slice(0, 300)})`).not.toEqual([]);
  });

  test('the GRO rejects a CSR-filed complaint @CMS/61', {
    tag: ['@persona:api', '@area:pgr', '@layer:api', '@kind:lifecycle'],
    annotation: {
      type: 'description',
      description: [
        'CMS/61: the GRO can reject a complaint a CSR filed.',
        'Steps:',
        '1. The CSR persona files a complaint (PGR _create).',
        '2. The GRO REJECTs it with a reason (PGR _update); the response status is REJECTED.',
      ].join('\n'),
    },
  }, async () => {
    const plan = await resolveSeedPlan();
    test.skip('error' in plan, 'error' in plan ? plan.error : '');
    if ('error' in plan) return;
    const gro: Principal = { token: plan.actor.token, userInfo: plan.actor.userInfo, roles: plan.actor.roles, authTenant: plan.actor.tenant };
    const srid = await fileAsCsr(plan.serviceCode, plan.localityCode);
    expect(await apiReject(gro, srid), 'the GRO\'s REJECT moves the CSR-filed complaint to REJECTED').toBe('REJECTED');
  });
});

// ── CMS/128: a citizen's search returns only their own complaints ────────────

test.describe('citizen complaint search is limited to the citizen\'s own complaints', () => {
  test('a citizen\'s complaint search returns only complaints they filed @CMS/128', {
    tag: ['@persona:citizen', '@area:pgr', '@layer:api', '@kind:security'],
    annotation: {
      type: 'description',
      description: [
        'CMS/128: the citizen complaint search returns only the complaints that belong to the signed-in citizen.',
        'Steps:',
        '1. The run\'s citizen files a complaint (PGR _create); the CSR files another one for a different, new mobile number.',
        '2. As the run\'s citizen, search the own complaint by number: exactly one result (positive control).',
        '3. As the run\'s citizen, search the CSR-filed complaint by number: no result.',
        '4. As the run\'s citizen, search without a complaint number: every result belongs to the run\'s citizen.',
      ].join('\n'),
    },
  }, async () => {
    const me = readProvisionedCitizen();
    test.skip(!me, 'citizen-fixture.json missing — citizen-setup did not run');
    const plan = await resolveSeedPlan();
    test.skip('error' in plan, `no filing plan on ${TENANT}: ${'error' in plan ? plan.error : ''}`);
    if ('error' in plan) return;
    const own = (await seedComplaintAsCitizen({ description: `CMS/128 own ${Date.now()}` })).srid;
    const csr = await getPersona('csr');
    const other = (await pgrCreate({
      baseUrl: BASE_URL,
      auth: { token: csr.token, userInfo: csr.userInfo },
      tenantId: TENANT,
      serviceCode: plan.serviceCode,
      localityCode: plan.localityCode,
      description: `CMS/128 someone else's ${Date.now()}`,
      citizenName: 'PW Other Citizen',
      citizenPhone: await freshCitizenMobile(),
    })).serviceRequestId;

    const search = async (query: string): Promise<{ status: number; services: any[] }> => {
      const r = await fetch(`${BASE_URL}/pgr-services/v2/request/_search?tenantId=${encodeURIComponent(TENANT)}${query}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${me!.token}` },
        body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker', authToken: me!.token } }),
      });
      const j: any = await r.json().catch(() => ({}));
      return { status: r.status, services: (j?.ServiceWrappers ?? []).map((w: any) => w.service) };
    };
    const owner = (s: any) => s?.accountId ?? s?.citizen?.uuid;

    const mine = await search(`&serviceRequestId=${encodeURIComponent(own)}`);
    expect(mine.services.map((s) => s.serviceRequestId), 'the citizen finds their own complaint').toEqual([own]);
    expect(owner(mine.services[0]), 'the own complaint belongs to the citizen').toBe(me!.uuid);

    const theirs = await search(`&serviceRequestId=${encodeURIComponent(other)}`);
    expect(theirs.services.map((s) => s.serviceRequestId), 'another citizen\'s complaint is not returned').toEqual([]);

    const all = await search('&limit=100');
    expect(all.services.length, 'the unfiltered search returns the citizen\'s complaints').toBeGreaterThan(0);
    expect(all.services.filter((s) => owner(s) !== me!.uuid).map((s) => s.serviceRequestId), 'every result belongs to the citizen').toEqual([]);
  });
});
