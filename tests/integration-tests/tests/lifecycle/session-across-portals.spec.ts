/**
 * One employee signed in to the employee UI, the configurator and the citizen
 * UI in the same browser (requirements §1.2–1.4, cross-portal).
 *
 * Expected (manual cases SEC/052–SEC/053):
 *   - The employee UI and the configurator, for the same user, share one auth
 *     token: logout on one ends the other's session too.
 *   - The citizen UI — signed in with the employee's registered mobile number
 *     and OTP — is a separate session with its own token: it works on its own,
 *     and logout on either side leaves the other side signed in.
 *
 * Steps live in utils/session-checks.ts. Each test signs the person in afresh
 * through the API (employee code and password; mobile number and OTP — the
 * sink or FIXED_OTP), one portal per tab, and logs out with that portal's
 * Logout control. The employee is user A of PERSONA_CANDIDATES and must have a
 * mobile number on its user record (secrets.example); it is logged out here.
 */
import { test } from '../utils/session-test';
import { employeeWithMobile, logoutFromOnePortal, samePersonAcrossPortals } from '../utils/session-checks';

const TAGS = ['@2.12_session_checks', '@area:auth', '@kind:regression', '@layer:ui', '@persona:employee'];

/** The employee and its mobile number, or a skip reason naming what is missing. */
async function person() {
  const who = await employeeWithMobile();
  test.skip('skip' in who, 'skip' in who ? who.skip : '');
  return who as Exclude<typeof who, { skip: string }>;
}

test.describe('one employee across the employee UI, configurator and citizen UI', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('the employee UI and the configurator share one session; the citizen UI is a separate one @SEC/052', {
    annotation: {
      type: 'description',
      description: `SEC/052: one employee in the employee UI, the configurator and the citizen UI of the same browser, each in its own tab.

Steps:
1. Sign the employee in to the employee UI and the configurator (code and password) and to the citizen UI (its registered mobile number and OTP), each through the API in its own tab; open a protected page in each (positive control: all three signed in, all three tokens live).
2. Assert the employee UI and the configurator are the same user with the same auth token.
3. Assert the citizen UI is a separate account with its own token.
4. Reload each tab; assert each is still signed in as its own user.`,
    },
    tag: TAGS,
  }, async ({ browser }) => {
    test.setTimeout(240_000);
    await samePersonAcrossPortals(browser, await person());
  });

  test('logout on the employee UI ends the configurator session too, but not the citizen UI session @SEC/052 @SEC/053', {
    annotation: {
      type: 'description',
      description: `SEC/052 (shared token: logout on the employee UI ends the configurator session) and SEC/053 (the citizen UI is a separate session).

Steps:
1. The employee signed in to all three portals in one browser, each on a protected page; both tokens live (positive control).
2. Log out on the employee UI with its Logout control; assert that tab lands on sign-in.
3. Assert the shared token is refused and the configurator tab, reloaded, lands on sign-in.
4. Assert the citizen token is still live and the citizen tab, reloaded, is still signed in.`,
    },
    tag: TAGS,
  }, async ({ browser }) => {
    test.setTimeout(240_000);
    await logoutFromOnePortal(browser, await person(), 'employee');
  });

  test('logout on the configurator ends the employee UI session too, but not the citizen UI session @SEC/053', {
    annotation: {
      type: 'description',
      description: `SEC/053: the employee UI and the configurator are one session, separate from the citizen UI.

Steps:
1. The employee signed in to all three portals in one browser, each on a protected page; both tokens live (positive control).
2. Log out on the configurator with its Log out control; assert that tab lands on sign-in.
3. Assert the shared token is refused and the employee UI tab, reloaded, lands on sign-in.
4. Assert the citizen token is still live and the citizen tab, reloaded, is still signed in.`,
    },
    tag: TAGS,
  }, async ({ browser }) => {
    test.setTimeout(240_000);
    await logoutFromOnePortal(browser, await person(), 'configurator');
  });

  test('logout on the citizen UI leaves the employee UI and the configurator signed in @SEC/053', {
    annotation: {
      type: 'description',
      description: `SEC/053: the citizen UI is a separate session with its own token.

Steps:
1. The employee signed in to all three portals in one browser, each on a protected page; both tokens live (positive control).
2. Log out on the citizen UI with its Logout control; assert that tab lands on sign-in.
3. Assert the citizen token is refused.
4. Assert the shared employee/configurator token is still live and both tabs, reloaded, are still signed in.`,
    },
    tag: TAGS,
  }, async ({ browser }) => {
    test.setTimeout(240_000);
    await logoutFromOnePortal(browser, await person(), 'citizen');
  });
});
