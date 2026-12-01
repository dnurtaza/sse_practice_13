# Smart Campus Room Availability Checker — Practice #13

Team workflow practice (AI-Driven Software Engineering, Lesson #13): Git baseline, issue tracking,
feature branch, pull request, human code review, simulated multi-agent AI review, background-agent task design.

Student: Daniyal Nurtaza (24B031075), Tuesday 16:00–19:00. AI tool: Claude Opus 5.5 (Anthropic).
Imported from [`dnurtaza/sse_practice_12`](https://github.com/dnurtaza/sse_practice_12) (Practice #12 + Assignment #06 final state) with full commit history.

## Links
| What | Link |
|---|---|
| Live demo (GitHub Pages, published by CI on push to `main`) | `https://dnurtaza.github.io/sse_practice_13/` |
| Practice #13 report | [docs/practice13/PRACTICE13_REPORT.md](docs/practice13/PRACTICE13_REPORT.md) |
| Shared contract / acceptance criteria | [docs/CONTRACT.md](docs/CONTRACT.md) |
| Agent rules | [AGENTS.md](AGENTS.md) |

## Requirements
- Node.js 22 (CI uses `node-version: 22`), npm 10+
- No accounts, API keys or environment variables are needed. Fictional data only.

## Setup
```bash
git clone https://github.com/dnurtaza/sse_practice_13.git
cd sse_practice_13
npm ci
```

## Run
```bash
npm run dev        # local dev server (Vite)
npm run build      # production build into dist/
npm run preview    # serve dist/
```

## Test
| Command | Purpose |
|---|---|
| `npm test` | Vitest suite (all files in `tests/`) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run build` | Vite build |

Single file: `npx vitest run tests/contract.practice12.test.ts`.

## Team workflow (merge gate)
1. Issue first (problem, reproduction, acceptance criteria, owner, labels).
2. Branch per issue: `fix/<topic>` or `test/<topic>`; never push to `main`.
3. Commit messages reference the issue: `fix(validation): ... (#1)`.
4. Pull request into `main`: problem, changed files, test evidence, risks, `Closes #N`.
5. CI (`.github/workflows/ci.yml`) runs test, typecheck, lint, build on every PR.
6. Merge only after CI is green **and** a teammate (not the author) approves.

## Structure
- `src/booking.ts` — rule engine (`checkAvailability`)
- `src/contract/` — shared contract: validation (`validate.ts`), availability (`checkContract.ts`), test cases T1–T7
- `src/components/`, `src/Root.tsx` — UI
- `tests/` — Vitest suite
- `lowcode/` — Appsmith JS object and export (Practice #12)
- `.github/workflows/` — `ci.yml` (PR checks), `pages.yml` (checks + Pages deploy on `main`)
- `docs/`, `evidence/` — reports, logs, screenshots

## Data
Fictional data only. No login, no database, no backend, no booking creation. No secrets in the repository.
