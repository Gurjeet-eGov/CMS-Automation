import { tenantSlug } from '../utils/identity-bff';
import { test, expect } from '@playwright/test';
import { citizenOtpLogin } from '../utils/citizen-login';
import { BASE_URL, TENANT } from '../utils/env';
import { getProfile } from '../utils/profile';
import { readProvisionedCitizen } from '../utils/citizen-provision';
import { seedComplaintAsCitizen } from '../utils/seed';

// Disable trace/video so the spec runs cleanly with --no-deps (the
// .playwright-artifacts-0 dir is only created by the full setup DAG).
test.use({ trace: 'off', video: 'off' });

/** ADH/001 (CMS AdHoc Tests): a description with a colon shows in full, text before the colon included. */
const COLON_DESCRIPTION = 'RCA e2e dry run: no water supply since morning.';

test('complaint details page loads without crashing for a freshly-filed complaint @ADH/001', {
  annotation: {
    type: 'description',
    description: `Robustness check for the citizen complaint detail page. API-seeds a complaint for the suite-wide provisioned citizen (so the test is tenant-agnostic and never depends on a specific seeded ID or a hardcoded phone), navigates to its detail page, and asserts both that the complaint's details grid renders and that no "Cannot read properties of undefined" JS errors fire.

Steps:
1. setTimeout 120s; attach a pageerror listener to capture uncaught JS errors.
2. API-seed a complaint for the provisioned citizen via seedComplaintAsCitizen() (the seed plan's deployment-correct serviceCode/localityCode — see personas.ts). Skip cleanly if create is blocked (e.g. no viable (serviceCode, assignee) pair exists on this deployment).
3. citizenOtpLogin as the provisioned citizen.
4. Navigate to /digit-ui/citizen/pgr/complaints/{id}, wait 12s for hydration.
5. Assert the "Complaint Details" heading and the details grid are visible and the complaint ID appears in the body.
6. Filter pageErrors for "Cannot read properties of undefined" matches and assert length === 0.
7. ADH/001: the complaint is filed with the description "RCA e2e dry run: no water supply since morning."; wait for "no water supply since morning." to show, then assert that wherever the page shows it, "RCA e2e dry run:" comes with it (the full description).

Catches the class of regressions where a service code has missing fields and the detail page deref-crashes.`,
  },
  tag: ['@area:pgr', '@kind:regression', '@layer:ui', '@persona:citizen'] }, async ({ page }) => {
  test.setTimeout(120_000);

  const provisioned = readProvisionedCitizen();
  if (!provisioned) {
    test.skip(true, 'citizen-fixture.json missing — citizen-setup project did not run');
    return;
  }

  // Track JS errors
  const pageErrors: string[] = [];
  page.on('pageerror', err => pageErrors.push(err.message));

  // API-seed a complaint owned by the provisioned citizen. A freshly-created
  // PENDINGFORASSIGNMENT complaint is enough to render the detail page — no
  // workflow transition (which needs a PGR_LME/dept) is required here.
  // seedComplaintAsCitizen() always uses a CITIZEN token (APPLY is
  // [CITIZEN, CSR] on every deployment — see seed.ts) and picks the seed
  // plan's deployment-correct (serviceCode, localityCode) rather than
  // guessing env literals that only exist on Nairobi.
  let complaintId: string;
  try {
    const created = await seedComplaintAsCitizen({ description: COLON_DESCRIPTION });
    complaintId = created.srid;
  } catch (e) {
    test.skip(true, `complaint create blocked on this deployment: ${(e as Error).message.slice(0, 200)}`);
    return;
  }

  console.log(`Testing complaint: ${complaintId}`);

  await citizenOtpLogin(page);

  // Navigate to the complaint details page
  await page.goto(`${BASE_URL}/${tenantSlug()}/digit-ui/citizen/pgr/complaints/${complaintId}`, {
    waitUntil: 'domcontentloaded',
  });
  await page.waitForTimeout(12000);

  // Page should render complaint details, not be stuck on spinner. Develop's
  // page (#2038) has no separate "Complaint Summary" card: the loaded complaint
  // is the details grid under the "Complaint Details" heading.
  await expect(page.locator('h1.cms-details-head')).toBeVisible({ timeout: 5_000 });
  await expect(page.locator('.cms-details-grid')).toBeVisible({ timeout: 5_000 });

  const complaintNo = page.locator(`text=${complaintId}`);
  await expect(complaintNo).toBeVisible({ timeout: 5_000 });

  // ADH/001: wherever the page shows the text after the colon, the text before it comes too.
  const afterColon = COLON_DESCRIPTION.slice(COLON_DESCRIPTION.indexOf(':') + 1).trim();
  const pageText = async () => (await page.locator('body').innerText()).replace(/\s+/g, ' ');
  await expect.poll(async () => (await pageText()).includes(afterColon), {
    message: `the description must be on the page (positive control: "${afterColon}")`,
    timeout: 30_000,
  }).toBe(true);
  const shown = await pageText();
  expect(shown.split(COLON_DESCRIPTION).length, `where the page shows "${afterColon}" it must show the full description "${COLON_DESCRIPTION}": the text before the colon is missing`)
    .toBe(shown.split(afterColon).length);

  // No JS errors about reading properties of undefined
  const crashErrors = pageErrors.filter(e => e.includes('Cannot read properties of undefined'));
  expect(crashErrors, `JS crash errors: ${crashErrors.join('; ')}`).toHaveLength(0);
});

test('complaint location section is hidden when absent and supports valid zero-axis coordinates (#1750)', {
  annotation: {
    type: 'description',
    description: `End-to-end coordinate-display contract for citizen complaint details. API-files four complaints owned by the logged-in citizen: an empty geoLocation, the historical (0,0) sentinel, a point on the equator, and a point on the prime meridian. The whole Complaint Location card must be absent for the first two and must render a Leaflet marker for the latter two. This catches both the empty-header bug and truthiness guards that accidentally reject a legitimate zero coordinate.`,
  },
  tag: ['@area:pgr', '@ccrs:1750', '@kind:regression', '@layer:ui', '@persona:citizen'],
}, async ({ page }) => {
  test.setTimeout(180_000);

  if (!readProvisionedCitizen()) {
    test.skip(true, 'citizen-fixture.json missing — citizen-setup project did not run');
    return;
  }

  let ids: { missing: string; legacyZero: string; equator: string; primeMeridian: string };
  try {
    const [missing, legacyZero, equator, primeMeridian] = await Promise.all([
      seedComplaintAsCitizen({
        description: 'PW #1750 missing geo-location detail test',
        geoLocation: {},
      }),
      seedComplaintAsCitizen({
        description: 'PW #1750 legacy zero geo-location detail test',
        geoLocation: { latitude: 0, longitude: 0 },
      }),
      seedComplaintAsCitizen({
        description: 'PW #1750 equator geo-location detail test',
        geoLocation: { latitude: 0, longitude: 36.8 },
      }),
      seedComplaintAsCitizen({
        description: 'PW #1750 prime-meridian geo-location detail test',
        geoLocation: { latitude: -1.2, longitude: 0 },
      }),
    ]);
    ids = {
      missing: missing.srid,
      legacyZero: legacyZero.srid,
      equator: equator.srid,
      primeMeridian: primeMeridian.srid,
    };
  } catch (error) {
    test.skip(true, `complaint create blocked on this deployment: ${(error as Error).message.slice(0, 200)}`);
    return;
  }

  await citizenOtpLogin(page);
  await page.route('https://nominatim.openstreetmap.org/reverse**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ display_name: 'Playwright coordinate contract' }),
    }),
  );

  const locationHeading = () =>
    page.getByText(/^(Complaint(?:'s)? Location|CS_COMPLAINT_LOCATION)$/i, { exact: true });
  const locationMarker = () => page.locator('.leaflet-container .leaflet-marker-icon');
  const openComplaint = async (srid: string) => {
    await page.goto(`${BASE_URL}/${tenantSlug()}/digit-ui/citizen/pgr/complaints/${srid}`, {
      waitUntil: 'domcontentloaded',
      timeout: 30_000,
    });
    await expect(page.locator('.cms-details-grid')).toBeVisible({ timeout: 30_000 });
  };

  await openComplaint(ids.missing);
  await expect(
    locationHeading(),
    'SQL NULL coordinates must hide the complete card, not leave an empty heading',
  ).toHaveCount(0);
  await expect(locationMarker()).toHaveCount(0);

  await openComplaint(ids.legacyZero);
  await expect(locationHeading(), 'historical (0,0) must remain treated as absent').toHaveCount(0);
  await expect(locationMarker()).toHaveCount(0);

  await openComplaint(ids.equator);
  await expect(locationHeading(), 'latitude=0 with non-zero longitude is a valid location').toBeVisible();
  await expect(locationMarker()).toHaveCount(1);

  await openComplaint(ids.primeMeridian);
  await expect(locationHeading(), 'longitude=0 with non-zero latitude is a valid location').toBeVisible();
  await expect(locationMarker()).toHaveCount(1);
});

// ── CMS sheet cases (2.20): address and long descriptions on citizen details ──

const detailsUrl = (srid: string) => `${BASE_URL}/${tenantSlug()}/digit-ui/citizen/pgr/complaints/${srid}`;
const flat = (t: string) => t.replace(/\s+/g, ' ').trim();

/** code -> localized boundary name. */
async function boundaryNames(hierarchyType: string, locale: string): Promise<Map<string, string>> {
  const j: any = await fetch(
    `${BASE_URL}/localization/messages/v1/_search?module=${encodeURIComponent(`rainmaker-boundary-${hierarchyType.toLowerCase()}`)}&locale=${encodeURIComponent(locale)}&tenantId=${encodeURIComponent(TENANT)}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker' } }) },
  ).then((r) => r.json()).catch(() => ({}));
  const out = new Map<string, string>();
  const prefix = `${hierarchyType.toUpperCase()}_`;
  for (const m of j?.messages ?? []) {
    out.set(m.code, m.message);
    if (String(m.code).startsWith(prefix)) out.set(String(m.code).slice(prefix.length), m.message);
  }
  return out;
}

test.describe('citizen Complaint Details — CMS sheet cases', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('the citizen\'s Complaint Details show the complete address @CMS/72', {
    annotation: {
      type: 'description',
      description: `CMS/72: the citizen's Complaint Details page shows the complaint's complete address.

Steps:
1. File a complaint through the API at the deployment's filing locality, with a unique landmark.
2. Read the locality's boundary path (deployment profile) and each level's localized name.
3. Sign in as the citizen and open the complaint (positive control: the complaint number shows).
4. Assert every boundary level shows with its localized name, and the landmark shows.`,
    },
    tag: ['@area:pgr', '@kind:functional', '@layer:ui', '@persona:citizen'],
  }, async ({ page }) => {
    test.setTimeout(150_000);
    const prof = getProfile();
    const path = prof.boundary.leafPath;
    test.skip(!path.length || !prof.boundary.hierarchyType, `no boundary path recorded for ${TENANT}`);
    const landmark = `PW landmark ${Date.now()}`;
    const { srid } = await seedComplaintAsCitizen({ localityCode: path[path.length - 1].code, landmark, description: `PW address ${Date.now()}` });
    const names = await boundaryNames(prof.boundary.hierarchyType!, prof.locales?.[0] ?? 'en_IN');

    await citizenOtpLogin(page);
    await page.goto(detailsUrl(srid), { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await expect(page.getByText(srid).first(), 'the complaint shows (positive control)').toBeVisible({ timeout: 30_000 });
    await page.waitForTimeout(2_000);
    const body = flat(await page.locator('body').innerText()).toLowerCase();
    for (const node of path) {
      const name = names.get(node.code) ?? node.code;
      expect.soft(body, `the ${node.boundaryType} level shows as "${name}"`).toContain(`${flat(node.boundaryType).toLowerCase()} ${flat(name).toLowerCase()}`);
    }
    expect(body, 'the landmark shows').toContain(landmark.toLowerCase());
  });

  test('a description over 600 characters, with a colon, is saved, returned and shown in full @CMS/126 @CMS/184', {
    annotation: {
      type: 'description',
      description: `CMS/126: a description longer than 600 characters is accepted, saved and shown in full on Complaint Details. CMS/184: the complaint search returns a description containing a colon in full.

Steps:
1. File a complaint through the API with a description of more than 600 characters that contains a colon.
2. Search the complaint (PGR _search) as the citizen; assert the description comes back exactly as filed.
3. Sign in as the citizen and open the complaint; assert the whole description shows (no truncation; the text before the colon included).`,
    },
    tag: ['@area:pgr', '@kind:edge-case', '@layer:ui', '@persona:citizen'],
  }, async ({ page }) => {
    test.setTimeout(150_000);
    const description = `PW long description ${Date.now()}: ` + 'the water main near the market road keeps leaking onto the street, '.repeat(10) + 'please fix.';
    expect(description.length).toBeGreaterThan(600);
    const { srid } = await seedComplaintAsCitizen({ description });
    const me = readProvisionedCitizen()!;
    const found: any = await fetch(`${BASE_URL}/pgr-services/v2/request/_search?tenantId=${encodeURIComponent(TENANT)}&serviceRequestId=${encodeURIComponent(srid)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${me.token}` },
      body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker', authToken: me.token } }),
    }).then((r) => r.json());
    expect(found?.ServiceWrappers?.[0]?.service?.description, '_search returns the full description').toBe(description);

    await citizenOtpLogin(page);
    await page.goto(detailsUrl(srid), { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await expect(page.getByText(srid).first(), 'the complaint shows (positive control)').toBeVisible({ timeout: 30_000 });
    await expect.poll(async () => flat(await page.locator('body').innerText()).includes(flat(description)), {
      message: 'the whole description shows on Complaint Details',
      timeout: 20_000,
    }).toBe(true);
  });
});
