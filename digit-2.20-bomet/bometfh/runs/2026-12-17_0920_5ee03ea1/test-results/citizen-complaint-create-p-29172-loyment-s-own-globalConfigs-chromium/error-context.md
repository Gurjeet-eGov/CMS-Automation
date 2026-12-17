# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: citizen/complaint-create-payload-contract.spec.ts >> 03-citizen-create: pincode validation (#478) >> the discovered postal pattern is self-consistent with the deployment's own globalConfigs
- Location: tests/citizen/complaint-create-payload-contract.spec.ts:128:7

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: false
Received: true
```

# Test source

```ts
  57  | 
  58  | No HTTP, no UI — pure regex assertion. Pairs with the legacy-pattern test below.`,
  59  |     },
  60  |     tag: ['@area:pgr', '@ccrs:478', '@kind:regression', '@layer:api', '@persona:citizen'] }, () => {
  61  |     const PATTERN = new RegExp(POSTAL_CODE_PATTERN); // tenant-pinned, from env
  62  |     expect(PATTERN.test(POSTAL_CODE_VALID)).toBe(true);
  63  |     expect(PATTERN.test('abcde')).toBe(false);
  64  |     expect(PATTERN.test('999999999999')).toBe(false);
  65  |   });
  66  | 
  67  |   test('postal validation is driven by the tenant\'s own configured rule, not the legacy Indian PIN pattern', {
  68  |     annotation: {
  69  |       type: 'description',
  70  |       description: `Pins the #478 migration away from the hardcoded Indian PIN rule /^[1-9][0-9]{5}$/i, on ANY deployment — including one that legitimately uses the Indian format. Two branches, chosen from the deployment's own data:
  71  | 
  72  | Steps:
  73  | 1. Assert the tenant's own pattern accepts its own known-valid sample (precondition).
  74  | 2. If the legacy Indian rule REJECTS that sample (non-India: "00100" starts with 0, "0101-03" has a hyphen) — assert exactly that. The two rules disagree, so the migration is observably load-bearing here.
  75  | 3. Else the tenant genuinely runs the Indian 6-digit shape, and no input can distinguish the two rules. Assert PROVENANCE instead: profile.postal.pattern equals the discovered pattern AND configuredExplicitly is true — i.e. the rule is a per-tenant configuration decision, not a built-in fallback.
  76  | 
  77  | Branch 3 is what makes this non-vacuous on an Indian tenant: if a future PR drops corePostalConfigs.postalCodePattern (or re-hardcodes the Indian rule as the app default), the resolver falls back to the SPA's 5-digit default, configuredExplicitly goes false, and this goes red.`,
  78  |     },
  79  |     tag: ['@area:pgr', '@ccrs:478', '@kind:edge-case', '@kind:regression', '@layer:api', '@persona:citizen'] }, () => {
  80  |     const LEGACY = /^[1-9][0-9]{5}$/i;
  81  |     const TENANT_RULE = new RegExp(POSTAL_CODE_PATTERN);
  82  | 
  83  |     // Precondition on every deployment: the tenant's own rule accepts the
  84  |     // tenant's own sample. Everything below reads on top of this.
  85  |     expect(
  86  |       TENANT_RULE.test(POSTAL_CODE_VALID),
  87  |       `this deployment's own pattern ${POSTAL_CODE_PATTERN} must accept its own sample ${POSTAL_CODE_VALID}`,
  88  |     ).toBe(true);
  89  | 
  90  |     if (!LEGACY.test(POSTAL_CODE_VALID)) {
  91  |       // Non-India shape — the original point of this test. The legacy rule and
  92  |       // the tenant rule DISAGREE on this deployment's own valid postcode, so
  93  |       // shipping the legacy rule would have locked these citizens out of the
  94  |       // form entirely.
  95  |       expect(
  96  |         LEGACY.test(POSTAL_CODE_VALID),
  97  |         `the legacy Indian rule must reject ${POSTAL_CODE_VALID} — that disagreement is why #478 migrated off it`,
  98  |       ).toBe(false);
  99  |       return;
  100 |     }
  101 | 
  102 |     // India-shaped deployment (the `pg` playground tenant is Punjab —
  103 |     // 143001..143010). Here the tenant rule and the legacy rule accept exactly
  104 |     // the same set of strings, so NO input can tell them apart and the old
  105 |     // assertion ("legacy would have rejected it") was simply false — it used to
  106 |     // self-skip for that reason, which left the #478 guarantee untested on the
  107 |     // one deployment shape where the two rules coincide.
  108 |     //
  109 |     // What is still falsifiable, and is the regression that actually matters, is
  110 |     // PROVENANCE: the effective rule has to come from this tenant's own
  111 |     // configuration so that changing the config changes validation. Asserted
  112 |     // against the profile because it mirrors the SPA's resolution order
  113 |     // (utils/postalCode.js): MDMS common-masters.FormValidations row first, then
  114 |     // globalConfigs, then the built-in 5-digit default. The sibling test below
  115 |     // does the independent live re-read; this one asserts that a rule was
  116 |     // *chosen* at all.
  117 |     const profile = getProfile();
  118 |     expect(
  119 |       profile.postal.pattern,
  120 |       'the discovered pattern must be the one this run validates against',
  121 |     ).toBe(POSTAL_CODE_PATTERN);
  122 |     expect(
  123 |       profile.postal.configuredExplicitly,
  124 |       'the Indian 6-digit rule must be an explicit per-tenant configuration, not the app falling back to a hardcoded default',
  125 |     ).toBe(true);
  126 |   });
  127 | 
  128 |   test('the discovered postal pattern is self-consistent with the deployment\'s own globalConfigs', {
  129 |     annotation: {
  130 |       type: 'description',
  131 |       description: `Guards profile.ts's postal-pattern extraction against silent drift: deployment-profile.json's postal.pattern is baked in once per run by profile-setup, while this test re-fetches /digit-ui/globalConfigs.js live (independent of the cached profile) and compares. If the deployment configures corePostalConfigs.postalCodePattern explicitly, the profile must mirror it exactly. If it doesn't (bomet ships corePostalConfigs as '{}'), the profile must have fallen back to the SPA's own hardcoded 5-digit default rather than inventing a value — the same default the form itself validates against when unconfigured.
  132 | 
  133 | Steps:
  134 | 1. getProfile() — the run's discovered profile.
  135 | 2. fetchGlobalConfigs(BASE_URL) — a fresh, independent read of globalConfigs.js.
  136 | 3. If globalConfigs declares a pattern: assert profile.postal.pattern === that live pattern, and profile.postal.configuredExplicitly === true.
  137 | 4. Else: assert profile.postal.pattern === '^[0-9]{5}$' and profile.postal.configuredExplicitly === false.
  138 | 
  139 | Catches a regression where profile.ts's regex extraction or fallback logic disagrees with what the SPA itself boots with.`,
  140 |     },
  141 |     tag: ['@area:pgr', '@ccrs:478', '@kind:regression', '@layer:api', '@persona:citizen'] }, async () => {
  142 |     const profile = getProfile();
  143 |     const live = await fetchGlobalConfigs(BASE_URL);
  144 |     const livePattern = live.corePostalConfigs?.postalCodePattern ?? null;
  145 | 
  146 |     if (livePattern) {
  147 |       expect(
  148 |         profile.postal.pattern,
  149 |         'profile.postal.pattern must mirror the deployment\'s live globalConfigs.corePostalConfigs.postalCodePattern',
  150 |       ).toBe(livePattern);
  151 |       expect(profile.postal.configuredExplicitly).toBe(true);
  152 |     } else {
  153 |       expect(
  154 |         profile.postal.pattern,
  155 |         'no explicit postal config on this deployment — profile.postal.pattern must fall back to the SPA\'s own 5-digit default',
  156 |       ).toBe('^[0-9]{5}$');
> 157 |       expect(profile.postal.configuredExplicitly).toBe(false);
      |                                                   ^ Error: expect(received).toBe(expected) // Object.is equality
  158 |     }
  159 |   });
  160 | });
  161 | 
```