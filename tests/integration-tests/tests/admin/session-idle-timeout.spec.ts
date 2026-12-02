/**
 * Configurator — inactivity limit (requirements §1.5).
 *
 * Requirement: each session has an inactivity limit (3 minutes on the test
 * environment, 15 in production, configurable). One minute before it, a pop-up
 * with a countdown offers "Stay signed in" or "Log out" (the UI says "Sign out
 * now"). Any user event resets the counter; at the limit the user is signed
 * out automatically, the token is expired, and the sign-in page says why. The
 * same user stays signed in while active in any one tab of a browser; each
 * browser has its own counter, and two different users in one browser time out
 * independently.
 * Manual cases SEC/045–SEC/049, SEC/051 and SEC/058. Same checks as
 * employee/session-idle-timeout.spec.ts.
 *
 * How: the BROWSER clock is faked (context.clock), so the limit runs in
 * seconds; the server-side "token expired" checks use the real API. The limit and
 * warning are those served in globalConfigs.js for the employee UI, which this
 * test applies to the configurator too (EMPLOYEE_IDLE_TIMEOUT_MINUTES /
 * _WARNING_SECONDS; unset: 15 min, 60 s), so SEC/051 ("the limit comes from
 * configuration") checks the served value. The pop-up is found by its structure
 * (utils/ui-sign-in.ts idlePopup), not its wording; the inactivity message is
 * found as the text the sign-in page shows that a freshly opened copy does not.
 *
 * Sign-in: through the configurator's sign-in form, not the API: the faked clock
 * never fires timers a page creates while it first loads with a saved session;
 * after a form sign-in the idle timer starts once the page has loaded
 * (Portal.idleSignIn). After every clock jump the tab gets a focus event, which
 * runs the app's own idle check without counting as activity: the faked clock
 * does not reliably fire its idle timer inside a jump (Portal.afterClockJump).
 * The on-time test sends no focus event, since one would hide a late pop-up;
 * if it fails with no pop-up at all, rerun it before treating it as a defect.
 *
 * Not automated: SEC/050 (background tab / sleep) — a fake clock cannot model a
 * throttled or suspended tab. Users: two employees from PERSONA_CANDIDATES (any
 * employee may sign in to the configurator on 2.12.1); see secrets.example.
 */
import { test, type Browser } from '../utils/session-test';
import {
  PORTALS,
  activeInAnyTabKeepsSession,
  differentUsersTimeOutIndependently,
  idleConfig,
  ignoredPopupSignsOutAtLimit,
  perBrowserCounters,
  popupComesOnTime,
  popupThenStayThenSignOut,
  userEventsResetTimer,
  usersFor,
} from '../utils/session-checks';

const portal = PORTALS.configurator;
const TAGS = ['@2.12_session_checks', '@area:auth', '@kind:regression', '@layer:ui', '@persona:admin'];

/** The idle settings and users for one test, or a skip reason naming what is missing. */
async function setup(browser: Browser) {
  const cfg = await idleConfig('configurator', browser);
  test.skip('skip' in cfg, 'skip' in cfg ? cfg.skip : '');
  const u = await usersFor('configurator');
  test.skip('skip' in u, 'skip' in u ? u.skip : '');
  return { cfg: cfg as Exclude<typeof cfg, { skip: string }>, u: u as Exclude<typeof u, { skip: string }> };
}

test.describe('configurator — inactivity limit', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('the pop-up appears one warning period before the limit (showing by 30 s before it); Stay signed in resets it; Sign out now signs out with no inactivity message @SEC/045', {
    annotation: {
      type: 'description',
      description: `SEC/045: pop-up timing and its two buttons.

Steps:
1. Install a fake browser clock; sign configurator user A in through the sign-in form.
2. Advance to 10 s before limit − warning (limit − 70 s); assert still signed in and no pop-up.
3. Advance to 30 s before the limit (the pop-up is due 60 s before but can be a few seconds late); assert the pop-up shows both buttons.
4. Close the pop-up with the Escape key (it has no ×, and a click outside it does not close it), asserting the user stays signed in and the pop-up does not return within another limit − warning but is back by 30 s before the restarted limit; then click "Stay signed in"; assert the pop-up closes and does not return within another limit − warning.
5. Advance to 30 s before the restarted limit; assert it is back; click "Sign out now"; assert the sign-in page shows no inactivity message and the token is refused by the server.`,
    },
    tag: TAGS,
  }, async ({ browser }) => {
    test.setTimeout(360_000);
    const { cfg, u } = await setup(browser);
    await popupThenStayThenSignOut(portal, browser, u.a, cfg);
  });

  test('an ignored pop-up signs the user out at the limit, with the inactivity message, and expires the token @SEC/046 @SEC/051', {
    annotation: {
      type: 'description',
      description: `SEC/046: automatic sign-out at the limit. Also SEC/051: the sign-out happens at the CONFIGURED limit (as served in globalConfigs.js for the employee UI, else the 15-minute default); the limit used is recorded on the result.

Steps:
1. Install a fake browser clock; sign configurator user A in through the sign-in form; assert the token is live (positive control).
2. Advance to 10 s before the limit; assert still signed in. Advance past the limit.
3. Assert the sign-in page is shown with a message a fresh sign-in page does not have.
4. Assert the old token is refused by the server.
5. Sign in again; assert a new, live token.`,
    },
    tag: TAGS,
  }, async ({ browser }) => {
    test.setTimeout(240_000);
    const { cfg, u } = await setup(browser);
    await ignoredPopupSignsOutAtLimit(portal, browser, u.a, cfg);
  });

  test('user events reset the timer; the app\'s background calls do not @SEC/047', {
    annotation: {
      type: 'description',
      description: `SEC/047: mouse move, click, key press and scroll reset the counter; background requests (which keep running while the clock advances) do not.

Steps:
1. Install a fake browser clock; sign configurator user A in through the sign-in form.
2. Advance to 10 s before limit − warning; move the mouse, scroll, press a key, click.
3. Advance the same again; assert no pop-up and still signed in (the total passed the warning time, so only the reset explains it).
4. With no user events, advance to 30 s before the limit; assert the pop-up is showing.`,
    },
    tag: TAGS,
  }, async ({ browser }) => {
    test.setTimeout(240_000);
    const { cfg, u } = await setup(browser);
    await userEventsResetTimer(portal, browser, u.a, cfg);
  });

  test('the same user on several tabs of one browser stays signed in while active on any one of them @SEC/048', {
    annotation: {
      type: 'description',
      description: `SEC/048: activity in one tab keeps the user's other tabs alive.

Steps:
1. Install a fake browser clock; sign configurator user A in through the sign-in form in tab 1 and again in tab 2 of the same browser.
2. Keep tab 2 active in steps while the clock passes the limit.
3. Assert tab 1 (idle) is still signed in with no pop-up.
4. Stop all activity and pass the limit; assert the session ends (control).`,
    },
    tag: TAGS,
  }, async ({ browser }) => {
    test.setTimeout(300_000);
    const { cfg, u } = await setup(browser);
    await activeInAnyTabKeepsSession(portal, browser, u.a, cfg);
  });

  test('each browser has its own counter; an automatic sign-out in one ends the same user\'s session in the other @SEC/049', {
    annotation: {
      type: 'description',
      description: `SEC/049 (same user, two browsers): each browser's idle counter runs on its own activity; when one signs out automatically, the shared token ends, so the other browser's session ends too.

Steps:
1. Browser X and browser Y, each with its own fake clock; sign configurator user A in through the sign-in form in both; X's token is live (positive control).
2. Let browser Y pass the limit (no activity there); assert Y lands on the sign-in page.
3. Assert browser X shows no pop-up (its counter did not move with Y's).
4. Assert X's token is now refused by the server: the automatic sign-out in Y ended the session.`,
    },
    tag: TAGS,
  }, async ({ browser }) => {
    test.setTimeout(300_000);
    const { cfg, u } = await setup(browser);
    await perBrowserCounters(portal, browser, u.a, cfg);
  });

  test('two different users in two windows of one browser time out independently @SEC/058', {
    annotation: {
      type: 'description',
      description: `SEC/058: two different configurator users in two windows of the same browser — each window has its own idle timer — the idle one gets the pop-up and is signed out at the limit, "Stay signed in" for one must not touch the other's pop-up, and activity by one must not keep the other signed in.

Steps:
1. One browser with a fake clock: configurator user A in window 1, user B in window 2 (both through the sign-in form); both start idle at the same moment.
2. Advance to 10 s before limit − warning; assert both still signed in and neither has a pop-up.
3. Advance to 30 s before the limit; assert B has the pop-up, and A has its own.
4. Click "Stay signed in" in A's window; assert A's pop-up closes and B's pop-up is still showing.
5. User events in A's window, then advance past B's limit; assert B is signed out (sign-in page) and A is still signed in.`,
    },
    tag: TAGS,
  }, async ({ browser }) => {
    test.setTimeout(300_000);
    const { cfg, u } = await setup(browser);
    await differentUsersTimeOutIndependently(portal, browser, u.a, u.b, cfg);
  });

  test('the pop-up comes on time: showing 5 s after it is due, with its countdown near the full warning, in three idle periods in a row @SEC/045', {
    annotation: {
      type: 'description',
      description: `SEC/045 (on time): the pop-up appears one warning period before the limit, not a check-interval later. Unlike the other configurator idle tests, no focus event follows the clock jumps, so a late pop-up would show.

Steps:
1. Install a fake browser clock; sign configurator user A in through the sign-in form.
2. Advance to 10 s before limit − warning; assert still signed in and no pop-up.
3. Advance 15 s, to 5 s after the pop-up is due; assert it is showing and its countdown reads at least warning − 6 s (0:54 for a 60 s warning) and at most the warning.
4. Click "Stay signed in"; repeat steps 2–3 for two more idle periods.`,
    },
    tag: TAGS,
  }, async ({ browser }) => {
    test.setTimeout(240_000);
    const { cfg, u } = await setup(browser);
    await popupComesOnTime(portal, browser, u.a, cfg);
  });
});
