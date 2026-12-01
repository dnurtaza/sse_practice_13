# Practice #13 — Task #07: Simulated multi-agent AI review

| Field | Value |
|---|---|
| Reviewed diff | `main..fix/duration-feedback` (`ec0b0b5..4845d8e`), PR #3 for Issues #1, #2 |
| Changed files | `src/contract/validate.ts` (+16 / −5), `tests/practice13.duration-feedback.test.ts` (new, 88 lines), `evidence/practice13/*` |
| AI tool | Claude Opus 5.5 (Anthropic), model id `claude-opus-5-5` |
| Mode | Read-only: diff + repository inspection and probe runs; no edits to the branch during review |
| Roles | R-SEC security reviewer, R-PERF performance reviewer, R-TEST test reviewer (simulated roles, one model) |
| Verification rule | Each finding re-checked against code (file:line) or a reproducible probe before classification |

## Classification
- **Confirmed** — reproduced by code reading at the cited line or by a probe run.
- **Unverified** — plausible, not reproducible with the available evidence.
- **Unsupported** — contradicted by code or by a probe run; rejected.

Severity: High / Medium / Low / Info.

## Findings
| ID | Role | Finding (AI claim) | Evidence (file:line / probe) | Severity | Classification | Decision |
|---|---|---|---|---|---|---|
| F1 | R-SEC | Duration value is interpolated into the message; possible markup/script injection. | `validate.ts:38` interpolates `Number(rawDuration)` (a number), not the raw string; `ContractChecker.tsx` renders the message as React text; existing test `contract.ui.test.tsx:32-35` proves `<img …>` is escaped. | Info | Unsupported | No action. |
| F2 | R-SEC | Diff adds no secrets, dependencies, network calls, `eval`, `innerHTML`, `process.env`. | `git diff main -- src` grep: no risky constructs; `package.json`/`package-lock.json` not in diff. | Info | Confirmed (no issue) | No action. |
| F3 | R-SEC / R-TEST | Message echoes the *parsed* value, not the typed text: `"0x79"` → "121 minutes", `"1e3"` → "1000 minutes". | Probe: `checkContract({durationMinutes:"0x79"})` → `TOO_LONG`, "121 minutes is 1 minute over…"; cause `validate.ts:38` `Number(rawDuration)` (pre-existing parsing). | Low | Confirmed (pre-existing) | Out of scope: changing parsing changes validation decisions (forbidden by Issue #1). Follow-up issue. |
| F4 | R-PERF | Very large input renders exponent notation: `"999999999999999999999"` → "1e+21 minutes is 1e+21 minutes over…". | Probe output, message length 116 chars; cause `validate.ts:11` uses default `Number#toString`. | Low | Confirmed | Cosmetic; decision delegated to human reviewer (possible cap, e.g. "more than 9999 minutes"). |
| F5 | R-PERF | New string building adds cost on every validation. | `tooLongMessage` is called only on the `TOO_LONG` branch (`validate.ts:46-47`); O(1); suite time unchanged (evidence 02 vs 04). | Info | Unsupported | No action. |
| F6 | R-PERF | `minutes()` helper is re-created on each call (GC pressure). | `validate.ts:11` is a module-level `const`, created once per module load. | Info | Unsupported | No action. |
| F7 | R-TEST | Changing the message breaks reason-code derivation from message prefixes (Assignment #06 fix R1). | `REASON_PREFIXES` (`explainAvailability.ts:131-144`) maps messages of `src/booking.ts`; contract validation failures return before the engine (`checkContract.ts:22`); `booking.ts` not in diff; `assignment06.review.test.ts` 8/8 pass after fix. | High (if true) | Unsupported | No action. |
| F8 | R-TEST | Low-code solution (`lowcode/Checker.js:26`) still emits the old message → code / low-code message divergence. | `Checker.js:26` unchanged text; `docs/CONTRACT.md` fixes reason codes, not message wording; T5 still `TOO_LONG` in both. | Low | Confirmed | Out of scope (Appsmith app redeploy). Follow-up issue. |
| F9 | R-TEST | No rendered-UI assertion for the new message; screenshots are manual evidence only. | `tests/contract.ui.test.tsx` covers panel rendering for `INVALID_DURATION`, not `TOO_LONG` text. | Low | Confirmed | Optional: add SSR render assertion; decision for human reviewer. |
| F10 | R-TEST | Tests assert wording fragments (`'1 minute over'`, `'120-minute'`) → brittle to rephrasing. | `practice13.duration-feedback.test.ts` P13-02..P13-04. | Low | Confirmed | Accepted: wording is the subject of Issue #1; fragments are the acceptance criteria. |
| F11 | R-TEST | The updated message may not be announced to screen readers. | `ContractChecker.tsx:38-39` result container has `role="alert"` (unavailable) and `aria-live="polite"`. | Info | Unsupported | No action. |
| F12 | R-TEST | Singular/plural handling fails for excess = 1. | Probe 121 → "1 minute over"; test P13-02 asserts it. | Info | Unsupported | No action. |

## Summary
| Classification | Count | IDs |
|---|---|---|
| Confirmed | 6 | F2, F3, F4, F8, F9, F10 |
| Unverified | 0 | — |
| Unsupported | 6 | F1, F5, F6, F7, F11, F12 |

- No High/Medium confirmed finding; AI review does not block merge.
- Blocking authority remains with the human reviewer and CI (README "merge gate").
- 6 of 12 AI claims were rejected after verification, F7 being a plausible high-severity false positive — the reason AI output is never accepted unverified.

## Probe reproduction
```ts
// tests/zz_probe.test.ts (temporary, deleted after run)
for (const d of ['1e3','121.0',' 121 ','0x79','999999999999999999999','-121', 121.5, '1e2'])
  console.log(d, checkContract({ startTime:'11:30', durationMinutes:d, blocked:false }, CONTRACT_ROOM, CONTRACT_NOW_MINUTES));
```
| Input | Code | Message (after fix) |
|---|---|---|
| `"1e3"` | TOO_LONG | Duration too long: 1000 minutes is 880 minutes over the 120-minute limit. Enter a duration from 1 to 120 minutes. |
| `"121.0"`, `" 121 "`, `"0x79"` | TOO_LONG | Duration too long: 121 minutes is 1 minute over … |
| `"999999999999999999999"` | TOO_LONG | Duration too long: 1e+21 minutes is 1e+21 minutes over … |
| `"-121"`, `121.5` | INVALID_DURATION | Duration must be a whole number of minutes greater than 0. |
| `"1e2"` | AVAILABLE | Available: Allen Hall 101 is free 11:30–13:10. |
