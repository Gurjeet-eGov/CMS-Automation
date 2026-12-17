/**
 * Configurator self-service sign-up, first step: a new user asks for the
 * email link that verifies their address (/configurator/signup).
 *
 * Only the part a browser can check without reading mail is here. Opening the
 * link, naming the account and creating the workspace need the mail sink, and
 * run in onboarding-real/workspace-lifecycle.spec.ts where
 * ONBOARDING_E2E_MAILPIT_URL is set.
 *
 * The link goes to an address on the suite's onboarding mail domain
 * (ONBOARDING_E2E_EMAIL_DOMAIN, default the reserved e2e.test), so nothing is
 * delivered to a real inbox and no account is created until the link is opened.
 */
import { test, expect, type Page } from '@playwright/test';
import { emailDomain, runSlug } from '../utils/workspace-setup';

test.use({ storageState: { cookies: [], origins: [] } });

const SIGNUP = '/configurator/signup';

/** The three sign-up fields by their labels, else in their order on the form. */
function fields(page: Page) {
  const inputs = page.locator('main input');
  const byLabel = (label: RegExp, index: number) => page.getByLabel(label).or(inputs.nth(index)).first();
  return { first: byLabel(/first name/i, 0), last: byLabel(/last name/i, 1), email: byLabel(/email/i, 2) };
}

test.describe('Configurator sign-up', () => {
  test('the email link is offered only once first name, last name and email are filled, and the next screen names the address @EN2.20/001', {
    annotation: {
      type: 'description',
      description: `EN2.20/001 (the part before the email is opened): on the sign-up page, 'Email me a sign-in link' is enabled only when the first name, last name and email are all filled, and 'Check your email' shows the address the link was sent to.

Steps:
1. Open /configurator/signup signed out: the button is disabled.
2. Fill the fields one by one: it stays disabled until all three are filled, then it is enabled.
3. Clear the first name: it is disabled again; fill it back.
4. Click it: the magic-link request is accepted and the next screen shows the address.`,
    },
    tag: ['@persona:admin', '@area:configurator-manage', '@layer:ui', '@kind:functional'],
  }, async ({ page }) => {
    await page.goto(SIGNUP, { waitUntil: 'domcontentloaded' });
    const send = page.getByRole('button', { name: /email me a sign-in link/i });
    await expect(send, 'the sign-up page renders its email step').toBeVisible({ timeout: 30_000 });
    await expect(send).toBeDisabled();

    const { first, last, email } = fields(page);
    const address = `${runSlug()}-signup@${emailDomain()}`;
    await first.fill('E2E');
    await expect(send, 'first name alone is not enough').toBeDisabled();
    await last.fill('Signup');
    await expect(send, 'first and last name without an email is not enough').toBeDisabled();
    await email.fill(address);
    await expect(send, 'all three filled enables the link').toBeEnabled();
    await first.fill('');
    await expect(send, 'a blank first name disables it again').toBeDisabled();
    await first.fill('E2E');
    await expect(send).toBeEnabled();

    const [requested] = await Promise.all([
      page.waitForResponse((r) => r.request().method() === 'POST' && r.url().includes('/identity/v1/authentication/magic-link-requests'), { timeout: 30_000 }),
      send.click(),
    ]);
    expect([200, 202], `the magic-link request answered ${requested.status()}`).toContain(requested.status());
    await expect(page.getByText(/check your email/i).first(), 'the next screen asks to check the inbox').toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(address).first(), 'it names the address the link went to').toBeVisible();
  });
});
