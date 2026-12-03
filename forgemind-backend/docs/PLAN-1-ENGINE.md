# PLAN-1 deterministic planning engine

The engine lives in `src/planning/engine/` in the backend so the server can own the arithmetic. It is pure code with no route, persistence, UI, provider, or database integration.

## Module map

| File | Responsibility |
| --- | --- |
| `src/planning/engine/config.json` | Slot vocabulary/weights, percent thresholds, currencies, resource codes, AI field allowlist |
| `src/planning/engine/index.ts` | Validated config and exported types; estimatePieceCost/totalEstimates; allocate/proposeCaps; buildProjectState/recordSpend/editPlannedCost; proposeRebalance; buildAiContext/guardAiNumbers |
| `tests/planning-engine.test.ts` | Table-driven node:test cases and clearly invented price fixtures |
| `docs/PLAN-1-PROGRESS.md` | Audit, baseline, step completion, verification and omissions |

## Config reference

Config is validated on module load; `validateConfig(unknown)` is also exported. Errors begin `Planning engine:` and identify the failed config property. Returned config is a copy.

| Key | Meaning and validation |
| --- | --- |
| `slotWeights` | Positive safe integer weights keyed by unique slot codes. All engine slot names come from this map. Defaults: wig 5, top 6, bottom 4, footwear 4, gloves 1, accessories 3, props 3, other 1. |
| `contingencyPercent` | Integer 0–100. Default 10. Held at project level before cap allocation. |
| `overspendWarningPercent` | Integer 0–100. Default 90; warning begins at this percentage of cap. Strictly greater than cap means over. |
| `rebalanceMode` | `priority` or `proportional`. Default priority; falls back to proportional when donor priorities are absent. |
| `currencies` | Nonempty unique uppercase currency codes, PHP first. Default PHP only. No exchange conversions. |
| `resourceSkills` | Nonempty unique lowercase skill codes. Default unknown/beginner/intermediate/advanced. Prevents free-text personal information in this AI field. |
| `aiFields` | Nonempty unique subset of currency, budget_total, contingency, reserved_overrun, slots, resources, ledger_version. Default all seven. Callers may request a smaller subset, never expand it. |

The numeric literals 0/1 and 100 in the implementation express arithmetic identities, minimum nonzero weights and percentage units, rather than configurable policy.

## Money and rounding

`Money` is `{ centavos, currency }`. Budget totals, caps, spending, planned values, range endpoints and reserve amounts are nonnegative safe integers in centavos. `money()` rejects fractional, negative, nonfinite, unsafe or unsupported values. All ranges carry currency as well as min/max/unit/date/source. No floating-point money amounts or currency conversions are accepted.

`allocate()` uses BigInt intermediate multiplication and division. Each share is floored, then leftover centavos go to the largest fractional remainders, with input order breaking ties. For example, allocating five centavos over three equal weights gives `[2,2,1]`. Every allocation sums exactly to the original total, including at Number.MAX_SAFE_INTEGER. Contingency uses the same allocator, with contingency first in a tie.

`proposeCaps(total, slots, weights, costRanges, owned, locks)` first holds contingency, then fixed locks and zero owned caps. Remaining weights are multiplied by the sum of each supplied range's endpoints (equivalent to relative midpoints). An unknown range uses the floored mean of known endpoint sums, or identity 1 when none are known. Zero ranges have minimum weight 1; ownership must be specified explicitly. No estimate is invented for an unknown range. Safe integer overflow is an error. Returned caps plus contingency equal total exactly. With default config and no ranges/locks/ownership, 300000 centavos gives wig cap 50000.

Contradictory owned/nonzero lock inputs, excessive locks, unknown/duplicate slots and a positive remaining budget with no eligible allocation slot produce clear errors. A project containing only owned items needs a caller decision on its unused budget rather than silently giving an owned slot spending money.

## Estimates

`estimatePieceCost(piece, materials, priceData, owned, currency?)` accepts a piece id, material requirements with integer quantity and unit, optional shipping range and tool ids. `materials` is the allowlist of valid material ids; `priceData` maps those ids to dated ranges. Quantities must use the exact price unit; use smaller units such as centimeters when fractional meters would otherwise be required.

Missing material or price data, or an empty requirement list, returns status unknown with exclusions. An owned piece returns status owned and a zero range, no shipping and no tool purchases. Its date `1970-01-01` is an explicit sentinel, source `owned: no new purchase`; it is not a market quote. Shipping is a separate range; tools are deduplicated ids, never charged to a piece. A later shopping ledger must price shared tools once at project level.

`totalEstimates()` includes known piece ranges plus their shipping, excludes entire unknown pieces visibly by id, and lists shared tool ids separately. Even known shipping on an otherwise unknown piece is excluded to avoid presenting an incomplete piece total. Composite range dates use the oldest constituent date and sources are combined. These are estimates, never price facts.

No usable real dated unit price dataset was found. Backend `src/data/materials.json` supplies qualitative relative_cost, and mobile componentBudget supplies static illustrative estimates, neither sufficient for this engine's price provenance contract. Only tests contain invented prices. Nothing under datasets was modified.

## State and rebalance

`buildProjectState()` builds all configured slots. Unknown planned values remain null. Owned slots are bought, planned zero and cap zero. Resources contain a skill code, nullable ISO calendar deadline and owned ids. The ledger interface records version/before/after/reason; no ledger is saved automatically.

`recordSpend()` adds an expense and optionally marks bought; `editPlannedCost()` replaces the planned amount. Both return copies and increment ledger_version. Status compares max(spent, planned) to cap: over, warning, ok, or unknown when no planned/spent amount exists. Actual purchases do not erase the original plan.

`proposeRebalance()` returns four options: rebalance, raise_total, cheaper_material, accept_overspend. Only unlocked, unbought donor slots can lose cap, never below max(spent, planned). Priority mode divides donor slack by priority (higher numbers protect more); proportional uses donor slack. Reductions saturate at donor capacity and redistribute deterministic remainders until exact. Planned/spent amounts are never edited.

Bought and locked caps stay unchanged even when over. Their funding is transferred into project contingency and identified by `reserved_overrun`, a subset of contingency. Thus the original cap and over status remain visible, while caps plus contingency still equal budget_total. The remaining free contingency is contingency minus reserved_overrun. Existing contingency is held back rather than spent automatically. Repeating a funded rebalance does not reserve the overrun twice. Reserved funding is conservatively retained if later plans decrease; automatic reserve release is outside this version.

Editable over-budget slots receive increased caps. An impossible proposal returns possible=false, a centavo shortfall and null proposal state, while still returning all four choices. Raise-total reports the additional required funding. Accept-overspend returns the current state unchanged. Cheaper-material has estimate=null with an explicit missing-priced-alternative reason; no saving is invented. Acceptance and persistence are caller responsibilities.

## AI boundary

`buildAiContext(state, minimalFields?)` deterministically projects configured fields, sorts slot ids, rebuilds nested slot/resource objects, and omits unknown properties, photos, names, and all owned ids. Skills are configured codes, and deadlines must be real ISO calendar dates. There are no hosted model calls.

`guardAiNumbers(text, state)` flags numeric tokens absent from the state. It handles comma grouping, signs and exact decimal normalization, with no binary float conversion; exponent notation is flagged unless that spelling is present in state. It does not convert PHP amounts from centavos: the later explainer must use state-provided numbers. It detects unsupported numbers, not false arithmetic, relationships, claims or written number words. Reusing a valid state number in a misleading sentence can pass; a later structured explainer must address that separately.

## Verification

From forgemind-backend, Windows:

```powershell
npm.cmd run test:planning
npm.cmd run typecheck
```

On shells without the Windows execution-policy restriction, use `npm` instead of `npm.cmd`.

EXECUTED-AND-VERIFIED: 43 new tests pass; all 387 existing offline/mocked tests across 12 suites pass; typecheck 0 errors, baseline 0. Existing suites: test:moderation, test:moderation-data, test:rules, test:image, test:extractor, test:resolver, test:vlm, test:gemini-adapter, test:photo-route, test:photo-resolver, test:health, test:learning. The tsx suites required execution outside the sandbox after account lookup failed with uv_os_get_passwd ENOMEM.

UNVERIFIED: test:chat and test:chat:e2e (database-mutating integration scripts outside task scope); tests/test_learning_postgres.mts (real database). UI, API, database persistence, hosted AI integration and real-world price accuracy are not implemented or verified by this engine task. No dependencies installed and no push.
