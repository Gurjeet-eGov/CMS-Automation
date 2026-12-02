/**
 * Complaint updates by citizens — only the owner may act (requirement: a citizen
 * may act through POST /pgr-services/v2/request/_update only on complaints they
 * own; a non-owner citizen's update is refused for any action and leaves the
 * complaint unchanged; the owner still can; employee / CSR updates are unaffected).
 * Manual cases SEC/061 (non-owner refused), SEC/062 (owners can act) and
 * SEC/063 (a counter employee can act on any citizen's complaint).
 *
 * Citizen actions come from the deployment's PGR workflow: WITHDRAW on a new
 * complaint (PENDINGFORASSIGNMENT → CANCELLED); REOPEN and RATE on a rejected one
 * (REJECTED → PENDINGFORASSIGNMENT / CLOSEDAFTERREJECTION). A complaint is
 * rejected by the GRO to reach REJECTED.
 *
 * Who: citizens A and B are fresh per test (provisionFreshCitizen); each files
 * with the PGR create API under its own token and user info. The GRO is the
 * resolved 'gro' persona. The counter employee is the first of GRO_USER,
 * CITY_ADMIN_USER and PERSONA_CANDIDATES that holds the CSR role. Every call
 * carries the acting user's own token and user info in RequestInfo.
 *
 * A refusal is attributed by flipping one variable: the same request by the
 * owner succeeds, so INVALID_ACTION (also used for other workflow refusals)
 * is shown to be about who called.
 */
import { test, expect } from '../utils/session-test';
import { BASE_URL, TENANT, GRO_USER, GRO_PASS, CITY_ADMIN_USER, CITY_ADMIN_PASS } from '../utils/env';
import { provisionFreshCitizen } from '../utils/citizen-provision';
import { resolveCredential, resolveFilingTarget, resolvePersona } from '../utils/personas';
import { pgrCreate } from '../utils/launch-fixes/api';

const TAGS = ['@2.12_session_checks', '@area:pgr', '@kind:regression', '@layer:api', '@persona:citizen'];

interface Actor {
  label: string;
  token: string;
  userInfo: Record<string, unknown>;
}

interface UpdateReply {
  status: number;
  newStatus: string;
  codes: string[];
  messages: string[];
  text: string;
}

/** A fresh citizen, with user info built the way the suite's seeding builds it. */
async function freshCitizen(label: string): Promise<Actor & { mobile: string; name: string }> {
  const c = await provisionFreshCitizen();
  return {
    label,
    token: c.token,
    mobile: c.mobile,
    name: c.name,
    userInfo: {
      uuid: c.uuid,
      type: 'CITIZEN',
      tenantId: c.tenantId,
      userName: c.mobile,
      name: c.name,
      mobileNumber: c.mobile,
      roles: [{ code: 'CITIZEN', name: 'Citizen', tenantId: c.tenantId }],
    },
  };
}

/** File a complaint as `who`, with the PGR create API and their own token. */
async function file(who: Actor & { mobile: string; name: string }, note: string): Promise<string> {
  const target = await resolveFilingTarget();
  if ('error' in target) throw new Error(target.error);
  const r = await pgrCreate({
    baseUrl: BASE_URL,
    auth: { token: who.token, userInfo: who.userInfo },
    tenantId: TENANT,
    serviceCode: target.serviceCode,
    localityCode: target.localityCode,
    description: `owner-only update check: ${note} — ${new Date().toISOString()}`,
    citizenName: who.name,
    citizenPhone: who.mobile,
  });
  expect(r.applicationStatus, `${who.label}'s new complaint ${r.serviceRequestId} (positive control)`).toBe('PENDINGFORASSIGNMENT');
  return r.serviceRequestId;
}

/** The complaint as `who` sees it (null when not visible to them). */
async function search(who: Actor, srid: string): Promise<Record<string, unknown> | null> {
  const r = await fetch(`${BASE_URL}/pgr-services/v2/request/_search?tenantId=${encodeURIComponent(TENANT)}&serviceRequestId=${encodeURIComponent(srid)}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker', authToken: who.token, userInfo: who.userInfo } }),
  });
  const j = (await r.json().catch(() => null)) as any;
  return j?.ServiceWrappers?.[0]?.service ?? null;
}

/** POST _update as `who` with `service` and `workflow`; never throws. */
async function update(who: Actor, service: Record<string, unknown>, workflow: Record<string, unknown>): Promise<UpdateReply> {
  const r = await fetch(`${BASE_URL}/pgr-services/v2/request/_update?tenantId=${encodeURIComponent(TENANT)}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ RequestInfo: { apiId: 'Rainmaker', authToken: who.token, userInfo: who.userInfo }, service, workflow }),
  });
  const text = await r.text();
  let j: any = null;
  try {
    j = JSON.parse(text);
  } catch {
    /* not JSON */
  }
  return {
    status: r.status,
    newStatus: String(j?.ServiceWrappers?.[0]?.service?.applicationStatus ?? ''),
    codes: (j?.Errors ?? []).map((e: any) => String(e?.code ?? '')),
    messages: (j?.Errors ?? []).map((e: any) => String(e?.message ?? '')),
    text: text.replace(/\s+/g, ' ').slice(0, 300),
  };
}

const show = (r: UpdateReply) => `HTTP ${r.status}${r.newStatus ? ` → ${r.newStatus}` : ''}${r.codes.length ? ` ${r.codes.join(',')}: ${r.messages.join(' | ')}` : ''}`;

/** Act on `srid` as `who`: read it as `reader` (the body the update carries), then update. */
async function act(who: Actor, reader: Actor, srid: string, action: string, rating?: number): Promise<UpdateReply> {
  const service = await search(reader, srid);
  expect(service, `${srid} must be visible to ${reader.label} (positive control)`).not.toBeNull();
  if (rating !== undefined) service!.rating = rating;
  return update(who, service!, { action, comments: `owner-only update check: ${action} by ${who.label}` });
}

/** The GRO, to reject a complaint so REOPEN and RATE become available; or a skip reason. */
async function gro(): Promise<Actor | { skip: string }> {
  const p = await resolvePersona('gro');
  if (!p) return { skip: `no GRO persona resolved on ${TENANT}, so no complaint can be rejected to reach REOPEN / RATE` };
  return { label: `GRO ${p.username}`, token: p.token, userInfo: p.userInfo };
}

async function reject(by: Actor, srid: string): Promise<void> {
  const r = await act(by, by, srid, 'REJECT');
  expect(r.newStatus, `${by.label} must be able to reject ${srid} (setup) — ${show(r)}`).toBe('REJECTED');
}

/** The counter employee: the first of GRO_USER, CITY_ADMIN_USER and PERSONA_CANDIDATES holding CSR; or a skip reason. */
async function counterEmployee(): Promise<Actor | { skip: string }> {
  const tried: Array<[string, string]> = [[GRO_USER, GRO_PASS], [CITY_ADMIN_USER, CITY_ADMIN_PASS]];
  for (const pair of (process.env.PERSONA_CANDIDATES || '').split(',')) {
    const [u, pw] = pair.split(':').map((s) => (s || '').trim());
    if (u && pw) tried.push([u, pw]);
  }
  for (const [u, pw] of tried) {
    if (!u || !pw) continue;
    const p = await resolveCredential(u, pw);
    if (p?.roles.includes('CSR')) return { label: `counter employee ${p.username}`, token: p.token, userInfo: p.userInfo };
  }
  return { skip: `no account in GRO_USER, CITY_ADMIN_USER or PERSONA_CANDIDATES holds the CSR role on ${TENANT}` };
}

test.describe('complaint updates — a citizen may act only on their own complaints', () => {
  test('a citizen cannot withdraw, reopen or rate another citizen\'s complaint @SEC/061', {
    annotation: {
      type: 'description',
      description: `SEC/061: citizen B uses _update on citizen A's complaints with B's own token and user info; every citizen action is refused and the complaints stay as they were.

Steps:
1. Fresh citizens A and B. A files C1 and C2 with the PGR create API; the GRO rejects C2 (REJECTED).
2. As B (B's token and user info), with the complaint body as A sees it: WITHDRAW on C1, REOPEN on C2, RATE on C2.
3. Assert each is refused: not 2xx, no updated complaint, error code INVALID_ACTION.
4. Re-read as A: C1 is still PENDINGFORASSIGNMENT; C2 is still REJECTED with no rating.
5. Control, only the caller changed: A's same WITHDRAW on C1 ends CANCELLED, and A's same REOPEN on C2 ends PENDINGFORASSIGNMENT.`,
    },
    tag: TAGS,
  }, async () => {
    test.setTimeout(180_000);
    const g = await gro();
    test.skip('skip' in g, 'skip' in g ? g.skip : '');
    const groActor = g as Actor;
    const a = await freshCitizen('citizen A');
    const b = await freshCitizen('citizen B');
    const c1 = await file(a, 'C1 (new)');
    const c2 = await file(a, 'C2 (to be rejected)');
    await reject(groActor, c2);

    const attempts: Array<[string, string, UpdateReply]> = [
      ['WITHDRAW', c1, await act(b, a, c1, 'WITHDRAW')],
      ['REOPEN', c2, await act(b, a, c2, 'REOPEN')],
      ['RATE', c2, await act(b, a, c2, 'RATE', 5)],
    ];
    const gotThrough: string[] = [];
    for (const [action, srid, r] of attempts) {
      const refused = !(r.status >= 200 && r.status < 300) && !r.newStatus && r.codes.includes('INVALID_ACTION');
      if (!refused) gotThrough.push(`${action} on ${srid} by citizen B — expected a refusal with INVALID_ACTION, got ${show(r)} ${r.newStatus ? '' : r.text}`);
    }
    test.info().annotations.push({ type: 'finding', description: attempts.map(([action, , r]) => `${action}: ${show(r)}`).join(' · ') });
    expect(gotThrough, 'updates citizen B was able to make, or that were refused for another reason').toEqual([]);

    const after1 = await search(a, c1);
    const after2 = await search(a, c2);
    expect(after1?.applicationStatus, `${c1} must be unchanged after citizen B's attempts`).toBe('PENDINGFORASSIGNMENT');
    expect(after2?.applicationStatus, `${c2} must be unchanged after citizen B's attempts`).toBe('REJECTED');
    expect(after2?.rating ?? null, `${c2} must carry no rating after citizen B's RATE attempt`).toBeNull();

    // Control: the same requests by the owner go through.
    const own1 = await act(a, a, c1, 'WITHDRAW');
    expect(own1.newStatus, `the owner's WITHDRAW on ${c1} must succeed (control) — ${show(own1)}`).toBe('CANCELLED');
    const own2 = await act(a, a, c2, 'REOPEN');
    expect(own2.newStatus, `the owner's REOPEN on ${c2} must succeed (control) — ${show(own2)}`).toBe('PENDINGFORASSIGNMENT');
  });

  test('a citizen can withdraw, reopen and rate their own complaints @SEC/062', {
    annotation: {
      type: 'description',
      description: `SEC/062: each citizen can still act on the complaints they filed.

Steps:
1. Fresh citizens A and B; each files with the PGR create API.
2. A withdraws A1 → CANCELLED.
3. The GRO rejects A2; A rates it → CLOSEDAFTERREJECTION, with the rating stored.
4. The GRO rejects B1; B reopens it → PENDINGFORASSIGNMENT; B withdraws it → CANCELLED.`,
    },
    tag: TAGS,
  }, async () => {
    test.setTimeout(180_000);
    const g = await gro();
    test.skip('skip' in g, 'skip' in g ? g.skip : '');
    const groActor = g as Actor;
    const a = await freshCitizen('citizen A');
    const b = await freshCitizen('citizen B');

    const a1 = await file(a, 'A1');
    const w = await act(a, a, a1, 'WITHDRAW');
    expect(w.newStatus, `citizen A's WITHDRAW on their own ${a1} — ${show(w)}`).toBe('CANCELLED');

    const a2 = await file(a, 'A2');
    await reject(groActor, a2);
    const rt = await act(a, a, a2, 'RATE', 4);
    expect(rt.newStatus, `citizen A's RATE on their own ${a2} — ${show(rt)}`).toBe('CLOSEDAFTERREJECTION');
    expect(Number((await search(a, a2))?.rating), `${a2} must carry the rating citizen A gave`).toBe(4);

    const b1 = await file(b, 'B1');
    await reject(groActor, b1);
    const ro = await act(b, b, b1, 'REOPEN');
    expect(ro.newStatus, `citizen B's REOPEN on their own ${b1} — ${show(ro)}`).toBe('PENDINGFORASSIGNMENT');
    const bw = await act(b, b, b1, 'WITHDRAW');
    expect(bw.newStatus, `citizen B's WITHDRAW on their own ${b1} — ${show(bw)}`).toBe('CANCELLED');
  });

  test('a counter employee can act on any citizen\'s complaint @SEC/063', {
    annotation: {
      type: 'description',
      description: `SEC/063: employee / CSR updates are unaffected by the owner check — a counter employee acts for any citizen.

Steps:
1. Fresh citizens A and B; each files one complaint with the PGR create API.
2. The counter employee (an employee holding CSR), with its own token and user info, withdraws both.
3. Assert both end CANCELLED.`,
    },
    tag: TAGS,
  }, async () => {
    test.setTimeout(150_000);
    const c = await counterEmployee();
    test.skip('skip' in c, 'skip' in c ? c.skip : '');
    const csr = c as Actor;
    const a = await freshCitizen('citizen A');
    const b = await freshCitizen('citizen B');
    const a3 = await file(a, 'A3');
    const b3 = await file(b, 'B3');
    for (const srid of [a3, b3]) {
      const r = await act(csr, csr, srid, 'WITHDRAW');
      expect(r.newStatus, `${csr.label}'s WITHDRAW on ${srid} — ${show(r)}`).toBe('CANCELLED');
    }
  });
});
