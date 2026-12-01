# AI-Driven Software Engineering — Practice #13: Team Workflow and Collaboration

| Field | Value |
|---|---|
| Student | Daniyal Nurtaza, 24B031075 |
| Class | Tuesday 16:00–19:00 |
| Group | Daniyal Nurtaza (`dnurtaza`) — author / maintainer; Asset Abdirakhman (`assetbyte`) — reviewer / QA owner |
| AI tool | Claude Opus 5.5 (Anthropic), model `claude-opus-5-5` |
| Repository | https://github.com/dnurtaza/sse_practice_13 (public) |
| Live demo | https://dnurtaza.github.io/sse_practice_13/ (deployed by `CI and Pages` run [46639982998](https://github.com/dnurtaza/sse_practice_13/actions/runs/46639982998) after merge) |
| Baseline commit | `ec0b0b5` (main) |
| Final commit | `82d8f66` — merge of PR #3 into `main` |

## 1. Roles and contribution
| Member | Role | Contribution | Links |
|---|---|---|---|
| Daniyal Nurtaza | Author, maintainer | Repository baseline, Issues #1–#2, branch `fix/duration-feedback`, fix + regression tests, PR #3, AI review log, background-agent task, merge | [#1](https://github.com/dnurtaza/sse_practice_13/issues/1), [#2](https://github.com/dnurtaza/sse_practice_13/issues/2), [PR #3](https://github.com/dnurtaza/sse_practice_13/pull/3), commits `66c1ef8`, `4845d8e` |
| Asset Abdirakhman | Reviewer, QA owner of Issue #2 | Independent review of PR #3 (diff vs AC), local test re-run, review decision | [review](https://github.com/dnurtaza/sse_practice_13/pull/3#pullrequestreview-6130316238) (3 comments) |

## 2. Task #01 — Repository
| Item | Evidence |
|---|---|
| Import | Final Smart Campus code (`sse_practice_12` main + `assignment-06`) imported with full history into `sse_practice_13` |
| README | Requirements, setup, run, test commands, merge-gate workflow |
| `.gitignore` | Added `.env.*` (except `.env.example`), `*.pem`, `*.key`, `coverage`, `*.tsbuildinfo`; verified by `git check-ignore` (`evidence/practice13/01_baseline_gitignore.txt`): 10/10 secret/generated paths ignored, 0 secret-pattern files tracked, 0 credential strings, 0 generated files tracked |
| PR gate | `.github/workflows/ci.yml`: test, typecheck, lint, build on every PR; read-only token; no deploy |
| Baseline checks | 147/147 tests, typecheck/lint/build exit 0 (`02_baseline_checks.txt`) |
| Baseline commit | `ec0b0b5` |

## 3. Task #02 — Issues
| Issue | Title | Owner | Labels | Milestone | Status |
|---|---|---|---|---|---|
| #1 | Improve feedback for invalid duration > 120 minutes | `dnurtaza` | bug, validation, ux-feedback, practice-13, priority-low | Practice #13 — duration feedback | Open → closes with PR #3 |
| #2 | Add regression test for 121-minute duration validation | `assetbyte` (QA) / `dnurtaza` (impl.) | test, validation, practice-13 | same | Open → closes with PR #3 |

Each issue contains current behavior, expected behavior, reproduction steps, acceptance criteria, scope (in/out) and cross-link (#1 ↔ #2). Issue texts were drafted before implementation; the GitHub issues were created once repository access was connected (timestamps: commits 15:53–15:55, issues 15:57, PR 15:58, UTC+5).

## 4. Tasks #03–#04 — Branch, implementation, tests
| Step | Commit | Content |
|---|---|---|
| Regression test (red) | `66c1ef8` `test(validation): … (#2)` | `tests/practice13.duration-feedback.test.ts`, 13 cases |
| Fix | `4845d8e` `fix(validation): … (#1)` | `src/contract/validate.ts`: `tooLongMessage()`; wording only |

Not changed: `src/booking.ts`, fixtures, `package.json`, reason codes, evaluation order. No push to `main` from the feature branch.

**Message change (11:30, 121 min)**
| Before | After |
|---|---|
| Duration must be at most 120 minutes (you entered 121). | Duration too long: 121 minutes is 1 minute over the 120-minute limit. Enter a duration from 1 to 120 minutes. |

Screenshots: `evidence/practice13/screenshots/before_121_min.png`, `after_121_min.png`.

**Test table** (`npx vitest run tests/practice13.duration-feedback.test.ts`; fixture: Allen Hall 101, booking 10:00–11:00, now 09:00)
| ID | Input | Expected | Observed before fix | Observed after fix |
|---|---|---|---|---|
| P13-01 | 11:30, 121 | unavailable, TOO_LONG, validationError | pass | pass |
| P13-02 | 11:30, 121 | message has "121 minutes", "120-minute", "1 minute over" | **fail** | pass |
| P13-03 | 11:30, 121 | message has "Enter a duration from 1 to 120 minutes" | **fail** | pass |
| P13-04 | 11:30, 180 | "60 minutes over" | **fail** | pass |
| P13-05 | 11:30, 121 | ≤ 140 chars, no error/markup text | pass | pass |
| P13-06 | "121" vs 121 | identical result | pass | pass |
| P13-07 | 11:30, 0 | INVALID_DURATION, original message | pass | pass |
| P13-08 | 11:30, 120 | AVAILABLE | pass | pass |
| P13-09 | 10:30, 60 | OVERLAP | pass | pass |
| P13-10 | 11:30, 60, blocked | BLOCKED | pass | pass |
| P13-11 | 11:00, 60 (adjacent) | AVAILABLE | pass | pass |
| P13-12 | 08:00, 121 | TOO_LONG before PAST_TIME | pass | pass |
| P13-13 | all of the above | bookings unchanged | pass | pass |

| Gate | Baseline (`ec0b0b5`) | After fix (`4845d8e`) | CI on PR #3 |
|---|---|---|---|
| `npm test` | 147/147 | 160/160 | success |
| `npm run typecheck` | exit 0 | exit 0 | success |
| `npm run lint` | exit 0 | exit 0 | success |
| `npm run build` | exit 0 | exit 0 | success |

Logs: `evidence/practice13/02_baseline_checks.txt`, `03_test_red_before_fix.txt`, `04_checks_after_fix.txt`; CI run: https://github.com/dnurtaza/sse_practice_13/actions/runs/46632013873.
Note: logs 02–04 were captured before commit messages were normalised; SHA mapping old → current: `31027eb`→`efe978d`, `ea66389`→`ec0b0b5`, `14183a5`→`66c1ef8`, `a6713b7`→`4845d8e` (file trees identical).

## 5. Task #05 — Pull request
PR #3 `fix/duration-feedback` → `main`: `Closes #1`, `Closes #2`; problem, changed files, before/after screenshots, test evidence, risks; reviewer `assetbyte`; no self-approval.

## 6. Task #06 — Human code review
Reviewer: `assetbyte`, review submitted 2026-12-01 16:36 (UTC+5) on `4845d8e`, state COMMENTED (requested changes in text; reviewer not yet a collaborator). Reviewer re-ran `npm ci`, `npm test` (160/160) and the new test file (13/13) locally.
| # | Reviewer comment (file:line) | Author response | Change commit |
|---|---|---|---|
| 1 | `validate.ts:21` (posted on `evidence/.../03_test_red_before_fix.txt:21`): huge input renders `1e+21 minutes`; cap or format | Values > 9999 shown as "more than 9999 minutes"; tests P13-14, P13-15 red → green | `088d49a` |
| 2 | `tests/practice13.duration-feedback.test.ts:1`: no UI render assertion for new text | Added C-UI6 in `tests/contract.ui.test.tsx` (panel text, TOO_LONG, `role="alert"`) | `a814999` |
| 3 | `validate.ts:18`: low-code `Checker.js` keeps old text — intentional? | Out of scope; follow-up [#4](https://github.com/dnurtaza/sse_practice_13/issues/4) opened and linked under Risks | — |

After fixes: 163/163 tests, typecheck/lint/build exit 0 (`06_checks_after_review_fix.txt`); CI success on `a814999` (run 46638345560).
Round 2: reviewer re-checked `a814999` — review COMMENTED 16:45 (Approve option not selected), then **APPROVED** 16:46 ([review](https://github.com/dnurtaza/sse_practice_13/pull/3#pullrequestreview-6130606360)).
Decision: **Approve** — all requested changes addressed, CI green on the approved commit.

## 7. Task #07 — AI-agent review
Full log: `docs/practice13/AI_REVIEW_LOG.md`; summary posted on PR #3.
| Classification | Count | Notable |
|---|---|---|
| Confirmed | 6 | F3 parsed-value echo, F4 `1e+21` rendering, F8 low-code divergence (all Low) |
| Unverified | 0 | — |
| Unsupported | 6 | F7 "breaks A06 prefix mapping" (High if true) rejected by code + tests |

## 8. Task #08 — Background-agent task
Full spec: `docs/practice13/BACKGROUND_AGENT_TASK.md`. Write scope = one test file; command allow-list; egress limited to npm registry and `agent/*` push; token without admin/workflows/pages; output = branch + diff + raw logs + draft PR; human approval + green CI before merge; rollback via `git revert` PR.

## 9. Task #09 — Resolve and merge
| Gate (slide 29) | Status | Evidence |
|---|---|---|
| Issue clear and linked to PR | yes | #1, #2 ↔ PR #3 (`Closes #1`, `Closes #2`) |
| Diff focused; no secrets / unrelated changes | yes | 9 files (+208 −5): `validate.ts`, 2 test files, evidence; secret scan clean |
| Required tests pass, evidence visible | yes | CI `CI / checks` success on `a814999` (run 46638345560); 163/163 locally |
| Reviewer questions answered | yes | 3/3 replied; 2 fixed (`088d49a`, `a814999`), 1 → follow-up #4 |
| Human reviewer approval before merge | yes | `assetbyte` APPROVED 16:46 on `a814999` |
| Decision | **MERGE** | merged by `dnurtaza` 16:48 (merge commit `82d8f66`) |

Post-merge: Issues #1 and #2 closed automatically (completed); #4 open as follow-up. `main` at `82d8f66`: 163/163 tests, typecheck/lint/build exit 0 (`evidence/practice13/07_final_main_checks.txt`); `CI and Pages` build + deploy success.

Final history:
```
*   82d8f66 Merge pull request #3 from dnurtaza/fix/duration-feedback
|\
| * a814999 test(ui): render assertion for TOO_LONG feedback in result panel (#2)
| * 088d49a fix(validation): no exponent notation in TOO_LONG feedback for huge values (#1)
| * 4845d8e fix(validation): actionable feedback for duration > 120 minutes (#1)
| * 66c1ef8 test(validation): regression tests for 121-minute duration feedback (#2)
|/
* ec0b0b5 chore(p13): Practice #13 baseline — README setup/test/workflow, .gitignore secrets+generated, PR CI gate
```

## 10. Evidence matrix
| Issue | Branch | Commits | PR | Reviewer | Test result | Merge |
|---|---|---|---|---|---|---|
| #1 | `fix/duration-feedback` | `4845d8e`, `088d49a` | #3 | `assetbyte` (APPROVED) | 163/163, CI success | merged `82d8f66`, issue closed |
| #2 | `fix/duration-feedback` | `66c1ef8`, `a814999` | #3 | `assetbyte` (APPROVED) | red 3/13 → green 15/15; C-UI6 green | merged `82d8f66`, issue closed |
| #4 | — | — | — | — | — | open (follow-up) |

## 11. Reflection
- **Prevented:** the human review caught a defect that the author's tests did not cover — very large input rendered as `1e+21 minutes` (AC6). It was fixed before merge (`088d49a`) instead of reaching `main` and the live demo.
- **Improved:** the reviewer's request added a UI-level assertion (C-UI6), so the feedback text is now protected by CI, not only by manual screenshots.
- **Scope control:** the low-code divergence was recorded as follow-up #4 instead of expanding PR #3; the merged diff stayed limited to the validation message and tests.
- **Issue-first + red-green tests:** acceptance criteria in #1/#2 defined the assertions before the fix; 3 tests were red on the old code, which proves they test the change.
- **AI review vs human review:** 6 of 12 AI findings were rejected after verification (incl. a plausible High-severity false positive, F7); the human reviewer's decision, CI and approval were the actual merge gate.
- **Process gap observed:** the first two reviews were submitted as "Comment" instead of "Request changes"/"Approve"; branch protection on `main` (required approval + required `CI / checks`) would enforce the gate instead of relying on discipline.
