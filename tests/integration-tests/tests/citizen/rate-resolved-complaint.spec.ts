import { tenantSlug } from '../utils/identity-bff';
/**
 * Citizen rate-complaint UI — Story 6.1.
 *
 * State-gated flow. Rating an `_update` requires the complaint to be in
 * `RESOLVED`. Uses the seed-plan helpers (tests/utils/seed.ts) rather than
 * driving ASSIGN/RESOLVE with an ADMIN token:
 *   1. seedComplaintAsCitizen() — always a CITIZEN token (APPLY is
 *      [CITIZEN, CSR] on every deployment) → PENDINGFORASSIGNMENT.
 *   2. driveToPendingAtLme() — the seed plan's actor (GRO + department) ASSIGNs
 *      to the plan's assignee → PENDINGATLME.
 *   3. driveToResolved() — a persona holding PGR_LME RESOLVEs → RESOLVED.
 *   4. Citizen-OTP logs in and walks the rate UI to assert the field set.
 *
 * ADMIN can't be assumed to hold GRO/PGR_LME or an HRMS department on every
 * deployment — on bomet ADMIN has no HRMS record at all (DEPARTMENT_NOT_FOUND)
 * and no CITIZEN role (INVALID ROLE on create). The seed plan resolves a real
 * (serviceCode, actor, assignee) triple instead (see personas.ts).
 *
 * Asserts the page renders for any state (UI doesn't gate by state — the
 * server rejects invalid actions on submit), the heading + 5-star row +
 * the four checkboxes + Comments textarea are all present.
 *
 * Doesn't actually submit — would mutate the resolved complaint to
 * CLOSEDAFTERRESOLUTION; happy with the UI render assertion. If a future
 * tightening wants a full submit, factor out the resolve flow into a
 * helper and add a second test there.
 */
import { test, expect } from '@playwright/test';

// Disable trace/video so the spec runs cleanly with --no-deps (the
// .playwright-artifacts-0 dir is only created by the full setup DAG).
test.use({ trace: 'off', video: 'off' });

import { citizenOtpLogin } from '../utils/citizen-login';
import { seedComplaintAsCitizen, driveToPendingAtLme, driveToResolved } from '../utils/seed';
import { BASE_URL } from '../utils/env';
import { getPrincipal, apiReject } from '../utils/employee-ui';
import { getPersona } from '../utils/personas';
import { getProfile } from '../utils/profile';
import { TENANT } from '../utils/env';
import type { Page } from '@playwright/test';

test.describe('Citizen rate-complaint UI', () => {
  let serviceRequestId: string;

  test.beforeAll(async () => {
    test.setTimeout(120_000);

    const created = await seedComplaintAsCitizen({ description: 'PW rate UI test — auto-resolved by spec' });
    serviceRequestId = created.srid;
    await driveToPendingAtLme(serviceRequestId);
    await driveToResolved(serviceRequestId);

    console.log(`Seeded ${serviceRequestId} → RESOLVED`);
  });

  test('rate page renders 5 stars + 4 feedback checkboxes + Comments textarea', {
    annotation: {
      type: 'description',
      description: `Story 6.1 contract for /citizen/pgr/rate/{srid}: page renders the rating heading, the 5-star row, the four "What was good?" checkboxes (Services / Resolution Time / Quality of Work / Others), and the Comments textarea. Doesn't actually submit — would mutate the resolved complaint to CLOSEDAFTERRESOLUTION.

Steps:
1. setTimeout 120s; citizenOtpLogin (the suite-wide provisioned citizen).
2. Navigate to /digit-ui/citizen/pgr/rate/{seeded SR id} (seeded by beforeAll → seedComplaintAsCitizen + driveToPendingAtLme + driveToResolved, the seed plan's real actor/assignee triple — see tests/utils/seed.ts).
3. Wait 5s; assert body does NOT contain "Something went wrong".
4. Assert body contains "How would you rate your experience with us?".
5. Assert body contains "What was good ?" (note spaces around ?).
6. For each label ['Services','Resolution Time','Quality of Work','Others'], assert body contains it.
7. Assert the first textarea on the page is visible.

beforeAll is API-only (file complaint as the provisioned citizen, assign, resolve) because the UI flow to RESOLVE requires a PGR_LME persona and the test needs a deterministic state to assert against. Teardown is implicit — the leftover RESOLVED complaint is harmless.`,
    },
    tag: ['@area:pgr', '@kind:regression', '@layer:api', '@persona:citizen'] }, async ({ page }) => {
    test.setTimeout(120_000);
    await citizenOtpLogin(page);
    await page.goto(`${BASE_URL}/${tenantSlug()}/digit-ui/citizen/pgr/rate/${serviceRequestId}`, {
      waitUntil: 'domcontentloaded',
      timeout: 30_000,
    });
    await page.waitForTimeout(5000);

    const body = page.locator('body');
    await expect(body).not.toContainText('Something went wrong');

    // Heading is the question itself
    await expect(body).toContainText(/How would you rate your experience with us\?/);

    // "What was good ?" — note spaces around `?`
    await expect(body).toContainText(/What was good \?/);

    // Four feedback checkboxes — labels per Story 6.1
    for (const label of ['Services', 'Resolution Time', 'Quality of Work', 'Others']) {
      await expect(
        body,
        `feedback label "${label}" missing`,
      ).toContainText(label);
    }

    // Comments textarea
    await expect(page.locator('textarea').first()).toBeVisible({ timeout: 5_000 });
  });
});

// ── CMS sheet cases (2.20): submitting a rating ──────────────────────────────

/** A UI label's text in the deployment's first locale (rainmaker-pgr, then rainmaker-common). */
async function uiLabel(key: string): Promise<string | undefined> {
  const locale = getProfile().locales?.[0] ?? 'en_IN';
  for (const module of ['rainmaker-pgr', 'rainmaker-common']) {
    const j: any = await fetch(`${BASE_URL}/localization/messages/v1/_search?module=${module}&locale=${encodeURIComponent(locale)}&tenantId=${encodeURIComponent(TENANT)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker' } }),
    }).then((r) => r.json()).catch(() => ({}));
    const hit = (j?.messages ?? []).find((m: any) => m.code === key);
    if (hit?.message) return hit.message;
  }
  return undefined;
}

const citizenDetailsUrl = (srid: string) => `${BASE_URL}/${tenantSlug()}/digit-ui/citizen/pgr/complaints/${srid}`;

/** Rate `srid` on the citizen rate page; returns the complaint from the _update response. */
async function rateViaUi(page: Page, srid: string, stars: number, comment: string): Promise<any> {
  await page.goto(`${BASE_URL}/${tenantSlug()}/digit-ui/citizen/pgr/rate/${srid}`, { waitUntil: 'domcontentloaded', timeout: 30_000 });
  const star = page.getByRole('radio', { name: new RegExp(`^\\s*${stars} stars?\\s*$`, 'i') });
  await expect(star, 'the rating stars render (positive control)').toBeVisible({ timeout: 20_000 });
  await star.click();
  await expect(star).toHaveAttribute('aria-checked', 'true');
  await page.locator('textarea').first().fill(comment);
  // The form is interactive before its data is: until the complaint has loaded, Submit
  // no-ops into the "please rate" message (see pgr-home-layout-and-scroll #441). Retry
  // Submit until one reaches PGR rather than sleeping a fixed time.
  const before = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
  let resp: import('@playwright/test').Response | null = null;
  for (let attempt = 0; attempt < 6 && !resp; attempt++) {
    [resp] = await Promise.all([
      page.waitForResponse((r) => /pgr-services\/v2\/request\/_update/.test(r.url()) && r.request().method() === 'POST', { timeout: 8_000 }).catch(() => null),
      page.getByRole('button', { name: /^\s*submit\s*$/i }).first().click(),
    ]);
  }
  if (!resp) {
    const after = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
    const added = after.split(/(?<=[.?!*])\s+/).filter((line) => !before.includes(line)).join(' ').slice(0, 200);
    expect(resp, `Submit sent no rating to PGR with ${stars} stars chosen; the page says: "${added}"`).toBeTruthy();
  }
  expect(resp!.status(), 'the rating is accepted').toBeLessThan(300);
  return ((await resp!.json().catch(() => ({}))) as any)?.ServiceWrappers?.[0]?.service;
}

test.describe('Citizen rating closes the complaint (CMS sheet)', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('rating a resolved complaint closes it, and the rating and comment show in the citizen timeline @CMS/13 @CMS/71', {
    annotation: {
      type: 'description',
      description: `CMS/13: the citizen can rate a resolved complaint, which closes it. CMS/71: the citizen's rating shows in the timeline with the comment.

Steps:
1. File a complaint through the API, assign and resolve it.
2. Sign in as the citizen, open the rate page (positive control: the stars render), pick 4 stars, write a unique comment and submit.
3. Assert the _update response shows the complaint CLOSEDAFTERRESOLUTION with rating 4.
4. Open the citizen's Complaint Details; assert the timeline shows the comment, the "You rated" label (CS_ADDCOMPLAINT_YOU_RATED, localized) and the rating's stars.`,
    },
    tag: ['@area:pgr', '@kind:functional', '@layer:ui', '@persona:citizen'],
  }, async ({ page }) => {
    test.setTimeout(180_000);
    const { srid } = await seedComplaintAsCitizen({ description: `PW rate submit ${Date.now()}` });
    await driveToPendingAtLme(srid);
    await driveToResolved(srid);
    const comment = `PW rating comment ${Date.now()}`;

    await citizenOtpLogin(page);
    const service = await rateViaUi(page, srid, 4, comment);
    expect(service?.applicationStatus, 'rating closes the resolved complaint').toBe('CLOSEDAFTERRESOLUTION');
    expect(Number(service?.rating), 'the rating is saved').toBe(4);

    await page.goto(citizenDetailsUrl(srid), { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await expect(page.getByText(comment).first(), 'the rating comment shows in the timeline').toBeVisible({ timeout: 30_000 });
    // The citizen timeline shows a rating as stars under the "You rated" label (CS_ADDCOMPLAINT_YOU_RATED).
    const youRated = await uiLabel('CS_ADDCOMPLAINT_YOU_RATED');
    const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
    if (youRated) expect.soft(body, `the timeline labels the rating ("${youRated}")`).toContain(youRated);
    expect.soft(await page.locator('[class*="star" i]').filter({ visible: true }).count(), 'the timeline shows the rating as stars').toBeGreaterThan(0);
  });

  test('rating a rejected complaint closes it @CMS/13', {
    annotation: {
      type: 'description',
      description: `CMS/13: the citizen can rate a rejected complaint, which closes it.

Steps:
1. File a complaint through the API and reject it as the GRO.
2. Sign in as the citizen and open its Complaint Details; assert a Rate link shows (positive control).
3. Rate it 2 stars with a comment and submit; assert the _update response shows the complaint CLOSEDAFTERREJECTION.`,
    },
    tag: ['@area:pgr', '@kind:functional', '@layer:ui', '@persona:citizen'],
  }, async ({ page }) => {
    test.setTimeout(180_000);
    const { srid } = await seedComplaintAsCitizen({ description: `PW rate rejected ${Date.now()}` });
    const gro = await getPersona('gro');
    expect(await apiReject((await getPrincipal(gro.username, gro.password))!, srid, 'PW reject before rating')).toBe('REJECTED');

    await citizenOtpLogin(page);
    await page.goto(citizenDetailsUrl(srid), { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await expect(page.getByRole('link', { name: /^\s*Rate\s*$/i }).first(), 'a rejected complaint offers Rate').toBeVisible({ timeout: 30_000 });
    const service = await rateViaUi(page, srid, 2, `PW rating a rejected complaint ${Date.now()}`);
    expect(service?.applicationStatus, 'rating closes the rejected complaint').toBe('CLOSEDAFTERREJECTION');
  });
});
