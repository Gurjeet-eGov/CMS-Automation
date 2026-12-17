import { tenantSlug } from '../utils/identity-bff';
/**
 * Citizen reopen-complaint UI — Story 7.1.
 *
 * State-gated flow. Reopen requires the complaint to be in `RESOLVED`
 * (server-side check). Same seed-plan pattern as rate-resolved-complaint.spec.ts:
 *   1. seedComplaintAsCitizen() — always a CITIZEN token → PENDINGFORASSIGNMENT.
 *   2. driveToPendingAtLme() — the seed plan's actor (GRO + department) ASSIGNs
 *      to the plan's assignee → PENDINGATLME.
 *   3. driveToResolved() — a persona holding PGR_LME RESOLVEs → RESOLVED.
 *   4. Walk the citizen reopen UI for step-0 contract.
 *
 * ADMIN can't be assumed to hold GRO/PGR_LME or an HRMS department on every
 * deployment (see tests/utils/personas.ts for the measured triple), so the
 * seed plan resolves a real (serviceCode, actor, assignee) triple instead of
 * driving ASSIGN/RESOLVE with an ADMIN token.
 *
 * Asserts step 0 (Reason) renders the catalogued title + 4 radio
 * options. Subsequent steps (Upload / Additional / Response) aren't
 * walked here — too brittle without an explicit fixture, and the doc
 * marks them inferred. If they get wired up cleanly, extend this spec
 * + Story 7.1 in the same PR.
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

test.describe('Citizen reopen-complaint UI', () => {
  let serviceRequestId: string;

  test.beforeAll(async () => {
    test.setTimeout(120_000);

    const created = await seedComplaintAsCitizen({ description: 'PW reopen UI test — auto-resolved by spec' });
    serviceRequestId = created.srid;
    await driveToPendingAtLme(serviceRequestId);
    await driveToResolved(serviceRequestId);

    console.log(`Seeded ${serviceRequestId} → RESOLVED`);
  });

  test('reopen step 0 renders title + 4 reason radios + Next button', {
    annotation: {
      type: 'description',
      description: `Story 7.1 contract for /citizen/pgr/reopen/{srid} step 0: the page renders the heading "Choose Reason to Re-open the Complaint", the four radio reasons, and a Next control. Subsequent steps (Upload / Additional / Response) aren't walked here because they're inferred in the doc and brittle without an explicit fixture.

Steps:
1. setTimeout 120s; citizenOtpLogin (the suite-wide provisioned citizen).
2. Navigate to /digit-ui/citizen/pgr/reopen/{seeded SR id} (seeded by beforeAll → seedComplaintAsCitizen + driveToPendingAtLme + driveToResolved, the seed plan's real actor/assignee triple — see tests/utils/seed.ts).
3. Wait 5s; assert body does NOT contain "Something went wrong".
4. Assert body matches /Choose Reason to Re-open the Complaint/.
5. For each reason ['No work was done','Only partial work was done','Employee did not turn up','No permanent solution'], assert body contains it.
6. Assert body matches /Next/i (Next is sometimes a styled element, not always a semantic button).

beforeAll is API-only because the reopen UI requires the complaint to be in RESOLVED state and the citizen needs to own it.`,
    },
    tag: ['@area:pgr', '@kind:regression', '@layer:api', '@persona:citizen'] }, async ({ page }) => {
    test.setTimeout(120_000);
    await citizenOtpLogin(page);
    await page.goto(`${BASE_URL}/${tenantSlug()}/digit-ui/citizen/pgr/reopen/${serviceRequestId}`, {
      waitUntil: 'domcontentloaded',
      timeout: 30_000,
    });
    await page.waitForTimeout(5000);

    const body = page.locator('body');
    await expect(body).not.toContainText('Something went wrong');
    await expect(body).toContainText(/Choose Reason to Re-open the Complaint/);

    // Four radio reasons — Story 7.1 enumeration
    for (const reason of [
      'No work was done',
      'Only partial work was done',
      'Employee did not turn up',
      'No permanent solution',
    ]) {
      await expect(
        body,
        `reopen reason "${reason}" missing`,
      ).toContainText(reason);
    }

    // Next control present (rendered as a styled element on this build,
    // not always a semantic <button>).
    await expect(
      body,
      'reopen step 0 should expose a Next control',
    ).toContainText(/Next/i);
  });
});

// ── CMS/29: the citizen completes a reopen from the UI ───────────────────────

test.describe('Citizen reopens a closed-out complaint (CMS sheet)', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  for (const state of ['RESOLVED', 'REJECTED'] as const) {
    test(`the citizen reopens a ${state.toLowerCase()} complaint from Complaint Details @CMS/29`, {
      annotation: {
        type: 'description',
        description: `CMS/29: the citizen can reopen a ${state.toLowerCase()} complaint.

Steps:
1. File a complaint through the API and move it to ${state} (${state === 'RESOLVED' ? 'assign, then resolve' : 'reject as the GRO'}).
2. Sign in as the citizen and open its Complaint Details; assert a Re-open link shows (positive control) and follow it.
3. Choose the first reason, then continue through the reopen steps (skipping the optional photo, filling any comment box) until the reopen is submitted.
4. Assert the _update response shows the complaint back at PENDINGFORASSIGNMENT.`,
      },
      tag: ['@area:pgr', '@kind:functional', '@layer:ui', '@persona:citizen'],
    }, async ({ page }) => {
      test.setTimeout(180_000);
      const { srid } = await seedComplaintAsCitizen({ description: `PW reopen ${state} ${Date.now()}` });
      if (state === 'RESOLVED') {
        await driveToPendingAtLme(srid);
        await driveToResolved(srid);
      } else {
        const gro = await getPersona('gro');
        expect(await apiReject((await getPrincipal(gro.username, gro.password))!, srid, 'PW reject before reopen')).toBe('REJECTED');
      }

      await citizenOtpLogin(page);
      await page.goto(`${BASE_URL}/${tenantSlug()}/digit-ui/citizen/pgr/complaints/${srid}`, { waitUntil: 'domcontentloaded', timeout: 30_000 });
      const reopen = page.getByRole('link', { name: /^\s*Re-?open\s*$/i }).first();
      await expect(reopen, `a ${state.toLowerCase()} complaint offers Re-open`).toBeVisible({ timeout: 30_000 });
      await reopen.click();

      const radio = page.locator('input[type="radio"]').first();
      await expect(radio, 'the reopen reasons render').toBeAttached({ timeout: 20_000 });
      await radio.evaluate((el: HTMLInputElement) => el.click());
      if (!(await radio.isChecked())) await radio.locator('xpath=ancestor::label[1] | following-sibling::*[1]').first().click();
      await expect(radio, 'a reopen reason is chosen').toBeChecked();

      let service: any = null;
      for (let step = 0; step < 6 && !service; step++) {
        const box = page.locator('textarea:visible').first();
        if (await box.count()) await box.fill(`PW reopen comment ${Date.now()}`);
        // The photo step's Next needs a photo; "Skip and continue" moves on without one.
        const skip = page.getByText(/^\s*Skip and continue\s*$/i).filter({ visible: true }).first();
        const next = (await skip.count()) ? skip : page.locator('button.submit-bar, button:has-text("Submit"), button:has-text("Next")').filter({ visible: true }).first();
        const [resp] = await Promise.all([
          page.waitForResponse((r) => /pgr-services\/v2\/request\/_update/.test(r.url()) && r.request().method() === 'POST', { timeout: 8_000 }).catch(() => null),
          next.click(),
        ]);
        if (resp) service = ((await resp.json().catch(() => ({}))) as any)?.ServiceWrappers?.[0]?.service ?? { applicationStatus: `HTTP ${resp.status()}` };
      }
      expect(service, 'the reopen must be submitted (an _update request)').toBeTruthy();
      expect(service.applicationStatus, 'the reopened complaint is back at PENDINGFORASSIGNMENT').toBe('PENDINGFORASSIGNMENT');
    });
  }
});
