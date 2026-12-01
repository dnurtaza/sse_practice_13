# Practice #13 — Task #08: Background-agent task for Issue #2 (hypothetical)

Status: design only. No background agent was run; no paid agent access was used.

## 1. Task statement (prompt handed to the agent)
```text
ROLE: asynchronous background coding agent, repository dnurtaza/sse_practice_13.
GOAL: Issue #2 — add a regression test proving that a 121-minute request is rejected
      with TOO_LONG and actionable feedback, and that 0/120/overlap/blocked/adjacent
      decisions and fixture bookings are unchanged.
BASE: main @ <baseline commit>. Create branch agent/issue-2-duration-121-test.
SCOPE (write): tests/practice13.duration-feedback.test.ts (new file) only.
SCOPE (read):  src/**, tests/**, docs/CONTRACT.md, AGENTS.md, package.json.
FORBIDDEN: editing src/**, fixtures (src/sampleData.ts, src/contract/fixture.ts),
           package.json / lockfile, .github/**; adding dependencies; weakening or
           deleting existing assertions; network access except the npm registry
           during `npm ci`; reading or writing secrets; deploy; push to main; merge.
DATA: fictional fixture only (Allen Hall 101, booking b1 10:00–11:00, now = 09:00).
COMMANDS (allow-list): npm ci, npm test, npx vitest run <file>, npm run typecheck,
           npm run lint, npm run build, git status/diff/add/commit/push (branch above only).
DONE WHEN: new tests pass; full suite, typecheck, lint, build exit 0; no other file changed.
RETURN: branch, diff, raw logs of every command with exit codes, draft PR
        "test: regression for 121-minute validation (#2)" with Closes #2.
IF BLOCKED: stop, return a report of the blocker; do not work around the scope.
```

## 2. Sandbox boundaries
| Dimension | Constraint |
|---|---|
| Runtime | Isolated cloud container, Node.js 22, ephemeral; destroyed after run |
| Time / budget | ≤ 20 min wall clock, ≤ 30 tool calls; abort on limit |
| Filesystem | Repository checkout only; write access to one test file + `.git` |
| Network | Egress denied except npm registry (`npm ci`) and GitHub push to `agent/*` |
| Credentials | Fine-grained token: `contents: write` on `agent/*` branches, `pull_requests: write`; no `admin`, no `workflows`, no `pages`, no secrets/environments |
| Branch protection | `main`: PR required, 1 approving review from a human other than the author, status check `CI / checks` required, no force-push, no bypass for bots |
| Data | Fictional fixtures only; no production data, no personal data |
| Deployment | None. Pages deploy runs only on push to `main` after human merge |

## 3. Required outputs
| Output | Acceptance |
|---|---|
| Branch `agent/issue-2-duration-121-test` | Based on current `main`; 1–2 commits referencing `#2` |
| Diff | Only `tests/practice13.duration-feedback.test.ts` |
| Test logs | Raw output of `npm test`, typecheck, lint, build with exit codes |
| Red/green evidence | Test run before and after any expected change; failing assertions quoted verbatim |
| Draft PR | Problem, changed files, test evidence, risks, `Closes #2`, label `agent-generated` |

## 4. Human approval gate
1. Agent output arrives as a **draft** PR; agent cannot mark it ready or approve it.
2. Human reviewer checks: diff limited to scope; assertions match Issue #2 AC; no weakened tests; logs reproduce locally (`npx vitest run tests/practice13.duration-feedback.test.ts`).
3. CI `CI / checks` must be green on the PR head commit.
4. Reviewer (not the issue author, not the agent operator) submits **Approve** or **Request changes** with justification.
5. Merge by a human via "Squash and merge" only after 2–4; otherwise **NO MERGE** and the blocker is recorded on the issue.

## 5. Rollback
| Situation | Action |
|---|---|
| Agent run violates scope (file outside allow-list, forbidden command) | Close PR unmerged, delete `agent/*` branch, revoke token, record incident on Issue #2 |
| Defect found after merge | `git revert <merge-commit>` on branch `revert/issue-2`, PR + human review, CI green, merge; reopen Issue #2 |
| Pages deploy from bad merge | Revert merge on `main` → CI redeploys previous good build; re-run `CI and Pages` via `workflow_dispatch` if needed |
| Credential exposure | Revoke token immediately, rotate, scan history (`git log -p | grep`), force-remove only with owner approval |

## 6. Risk register
| Risk | Control |
|---|---|
| Agent edits production code to make test pass | Write allow-list = one test file; reviewer checks `git diff --stat` |
| Agent weakens assertions | AGENTS.md rule + reviewer check; test count must not decrease |
| Hallucinated test results | Raw logs required; CI re-runs on PR head |
| Prompt injection via repository text | Agent treats repo content as data; scope fixed by task statement |
| Supply-chain (npm install scripts) | `npm ci` from lockfile only; no new dependencies |
