/**
 * Employee "File a Complaint" form (digit-ui, /employee/pgr/create-complaint),
 * as a CSR fills it in for a citizen.
 *
 * The form's postal-code rules are tested in specs/pgr-postal-code.spec.ts;
 * this file covers the rest of the form: required fields, the mobile rule,
 * the category and location cascades, and filing a complaint end to end.
 *
 * Every test signs the CSR persona in through the API. Option labels are
 * matched against the deployment's own MDMS names and codes, and the mobile
 * rule comes from MDMS, so nothing country-specific is hardcoded.
 */
import { test, expect, type Page } from '@playwright/test';
import { loginViaApi } from '../utils/auth';
import { surfacePath } from '../utils/identity-bff';
import { BASE_URL, TENANT, ROOT_TENANT } from '../utils/env';
import { getPersona, type ResolvedPersona } from '../utils/personas';
import { getProfile } from '../utils/profile';
import { pickEveryLevel } from '../utils/citizen-filing';
import { freshCitizenMobile } from '../utils/citizen-provision';
import { getMobileValidationRule, generateInvalidMobile, generateValidMobile, type MobileRule } from '../utils/mdms-mobile';
import { loadAuth, mdmsSearch } from '../utils/manage/api';

test.use({ storageState: { cookies: [], origins: [] } });

const FORM = () => `${BASE_URL}${surfacePath('employee', 'pgr/create-complaint')}`;
const PHONE = '#employee-pgr-create-complaint-complaints_complainant_contact_number';
const NAME = 'input[name="ComplainantName"]';
const DESCRIPTION = 'textarea[name="description"]';
const CATEGORY = 'button[id^="ch-emp-"]';
const BOUNDARY = 'button[id^="boundary-"]';

let csr: ResolvedPersona;
let rule: MobileRule;

interface Level { code: string; name: string; parentCode?: string | null; department?: string; path?: string }

async function openForm(page: Page): Promise<void> {
  await loginViaApi(page, { tenant: TENANT, username: csr.username, password: csr.password });
  await page.goto(FORM(), { waitUntil: 'domcontentloaded' });
  await expect(page.locator(PHONE)).toBeVisible({ timeout: 30_000 });
}

/** The active complaint hierarchy from MDMS: the city's own, else the root's. */
async function hierarchy(): Promise<Level[]> {
  for (const tenant of [...new Set([TENANT, ROOT_TENANT])]) {
    const records = await mdmsSearch(loadAuth(), tenant, 'RAINMAKER-PGR.ComplaintHierarchy', { limit: 500, isActive: true });
    const levels = records.map((r) => r.data as unknown as Level & { active?: boolean })
      .filter((l) => l.code && l.active !== false);
    if (levels.length) return levels;
  }
  return [];
}

/** The nearest element holding every button whose id starts with `prefix`: one dropdown group. */
async function group(page: Page, prefix: string) {
  const count = await page.locator(`button[id^="${prefix}"]`).count();
  return page.locator(`xpath=(//button[starts-with(@id,"${prefix}")])[1]/ancestor::*[count(.//button[starts-with(@id,"${prefix}")]) = ${count}][1]`);
}

/** Texts of the form's validation messages: elements styled as errors that hold text themselves. */
async function messages(page: Page): Promise<string[]> {
  return page.evaluate(() => Array.from(document.querySelectorAll('[class*="error" i]'))
    .filter((el) => (el as HTMLElement).offsetParent !== null
      && Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? '').trim()))
    .map((el) => (el.textContent ?? '').trim()));
}

test.beforeAll(async () => {
  csr = await getPersona('csr');
  rule = await getMobileValidationRule(TENANT);
});

test.describe('employee File a Complaint form', () => {
  test('submitting the empty form shows the mobile rule and Required on every mandatory field, and files nothing @CMS/09', {
    annotation: {
      type: 'description',
      description: `CMS/09: the create-complaint form shows validation when mandatory details are skipped: the mobile field states its rule, the other mandatory fields say they are required.

Steps:
1. Open the form as the CSR and submit it empty.
2. No complaint is sent to PGR (_create).
3. The mobile field's message states the MDMS rule's length.
4. The complainant name, description, category and location each show a message.`,
    },
    tag: ['@persona:employee', '@area:pgr', '@layer:ui', '@kind:edge-case'],
  }, async ({ page }) => {
    await openForm(page);
    const creates: string[] = [];
    page.on('request', (r) => { if (r.method() === 'POST' && r.url().includes('/pgr-services/v2/request/_create')) creates.push(r.url()); });
    await page.locator('form').first().evaluate((f: HTMLFormElement) => f.requestSubmit());

    await expect.poll(async () => (await messages(page)).length, { message: 'the empty submit shows validation messages', timeout: 10_000 }).toBeGreaterThan(0);
    const texts = await messages(page);
    test.info().annotations.push({ type: 'messages', description: texts.join(' | ') });
    expect(texts.some((t) => t.includes(String(rule.minLength))), `a message should state the ${rule.minLength}-digit mobile rule: ${texts.join(' | ')}`).toBe(true);
    expect(texts.length, `the mobile, name, description, category and location should each show a message: ${texts.join(' | ')}`).toBeGreaterThanOrEqual(5);
    await page.waitForTimeout(1_000);
    expect(creates, 'an incomplete form must not be filed').toEqual([]);
  });

  test('the mobile number is checked against the MDMS rule while typing @CMS/139 @EN2.20/010', {
    annotation: {
      type: 'description',
      description: `CMS/139, EN2.20/010: the complainant mobile number is validated as the user types, by the tenant's MDMS mobile rule.

Steps:
1. Open the form as the CSR; type a number of the wrong length: a message stating the rule shows without submitting.
2. Replace it with a number that starts with a digit the rule forbids: the message stays.
3. Replace it with a number built from the rule: the message goes.`,
    },
    tag: ['@persona:employee', '@area:pgr', '@layer:ui', '@kind:edge-case'],
  }, async ({ page }) => {
    await openForm(page);
    const phone = page.locator(PHONE);
    const ruleShown = async () => (await messages(page)).some((t) => t.includes(String(rule.minLength)));
    await phone.fill(generateInvalidMobile(rule, 'short'));
    await expect.poll(ruleShown, { message: 'a short number is flagged while typing', timeout: 5_000 }).toBe(true);
    await phone.fill(generateInvalidMobile(rule, 'wrong-start'));
    await expect.poll(ruleShown, { message: 'a number with a forbidden first digit is flagged', timeout: 5_000 }).toBe(true);
    await phone.fill(generateValidMobile(rule));
    await expect.poll(ruleShown, { message: 'a number that fits the rule clears the message', timeout: 5_000 }).toBe(false);
  });

  test('a CSR files a complaint in another department\'s category through the form @CMS/03 @CMS/60 @CMS/98 @CMS/119 @CMS/135 @CMS/136', {
    annotation: {
      type: 'description',
      description: `CMS/03: a CSR creates a complaint through the employee form. CMS/119: for a department the CSR isn't assigned to. CMS/60, CMS/98: each category level lists only the children of the level above, from the ComplaintHierarchy master. CMS/135: the picked category stays while the rest is filled. CMS/136: the location dropdowns show and load the boundaries.

Steps:
1. From MDMS ComplaintHierarchy, pick a leaf complaint type whose department is not one of the CSR's (or any leaf, noted, if every one is).
2. Open the form; fill a fresh valid mobile, a name and a description.
3. The lower category levels are disabled until the level above is picked; pick the path to the chosen type. The lowest level offers exactly the picked parent's children in the master.
4. The location dropdowns show; pick down to the profile's leaf boundary.
5. The category dropdowns still show their picked values.
6. SUBMIT: PGR _create succeeds with the chosen type, the typed mobile and description, and the picked locality.`,
    },
    tag: ['@persona:employee', '@area:pgr', '@layer:ui', '@kind:functional'],
  }, async ({ page }) => {
    const levels = await hierarchy();
    const children = new Set(levels.map((l) => l.parentCode).filter(Boolean));
    const leaves = levels.filter((l) => !children.has(l.code) && l.department && !/(^|_)PW_/i.test(l.code));
    expect(leaves.length, 'the ComplaintHierarchy master holds leaf complaint types').toBeGreaterThan(0);
    const target = leaves.find((l) => !csr.departments.includes(String(l.department))) ?? leaves[0];
    test.info().annotations.push({ type: 'complaint-type', description: `${target.code} (${target.department}); CSR departments: ${csr.departments.join(', ') || 'none'}` });
    const path: Level[] = [];
    for (let at: Level | undefined = target; at; at = at.parentCode ? levels.find((l) => l.code === at!.parentCode) : undefined) path.unshift(at);

    await openForm(page);
    const mobile = await freshCitizenMobile();
    const description = `PW employee form ${Date.now()}`;
    await page.locator(PHONE).fill(mobile);
    await page.locator(NAME).fill('PW Form Citizen');
    await page.locator(DESCRIPTION).fill(description);

    const category = page.locator(CATEGORY);
    await expect(category.first()).toBeEnabled();
    if ((await category.count()) > 1) await expect(category.nth(1), 'a lower level waits for the level above').toBeDisabled();
    await pickEveryLevel(page, await group(page, 'ch-emp-'), undefined, path.flatMap((l) => [l.name, l.code]));
    const picked = (await category.allInnerTexts()).map((t) => t.trim());
    expect(picked.filter((t) => /^Select/i.test(t)), `every category level is picked: ${picked.join(' > ')}`).toEqual([]);
    if (path.length > 1) {
      // CMS/60: the lowest level offers exactly the picked parent's children in the master.
      const parent = path[path.length - 2];
      const siblings = levels.filter((l) => l.parentCode === parent.code).length;
      const lowest = category.nth(path.length - 1);
      await lowest.click();
      const options = page.locator('[role="listbox"] [role="option"]:visible');
      await expect(options.first(), 'the lowest category level opens').toBeVisible({ timeout: 10_000 });
      expect(await options.count(), `${parent.code} has ${siblings} active children in ComplaintHierarchy`).toBe(siblings);
      const same = options.filter({ hasText: picked[path.length - 1] }).first();
      await same.click({ timeout: 5_000 }).catch(() => same.dispatchEvent('mousedown'));
      await expect(lowest).toHaveText(picked[path.length - 1]);
    }

    const boundary = page.locator(BOUNDARY);
    await expect(boundary.first(), 'the location dropdowns show').toBeVisible();
    const leafPath = getProfile().boundary.leafPath;
    await pickEveryLevel(page, await group(page, 'boundary-'), undefined, leafPath.map((n) => n.code));
    expect((await boundary.allInnerTexts()).filter((t) => /^\s*Select/i.test(t)), 'every location level is picked').toEqual([]);
    expect((await category.allInnerTexts()).map((t) => t.trim()), 'the category stays picked while the rest is filled').toEqual(picked);

    const [created] = await Promise.all([
      page.waitForResponse((r) => r.request().method() === 'POST' && r.url().includes('/pgr-services/v2/request/_create'), { timeout: 30_000 }),
      page.getByRole('button', { name: /submit/i }).click(),
    ]);
    expect(created.ok(), `PGR _create answered ${created.status()}`).toBe(true);
    const service = ((await created.json()) as { ServiceWrappers?: Array<{ service: Record<string, any> }> }).ServiceWrappers?.[0]?.service;
    expect(service?.serviceRequestId, 'the form files a complaint').toBeTruthy();
    expect(service!.serviceCode).toBe(target.code);
    expect(service!.description).toBe(description);
    expect(service!.address?.locality?.code).toBe(leafPath[leafPath.length - 1].code);
    expect(String(service!.citizen?.mobileNumber ?? '')).toContain(mobile.slice(-6));
  });
});
