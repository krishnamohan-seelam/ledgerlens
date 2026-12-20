# ADR 0001: Adopt TypeScript incrementally in LedgerLens

- Status: Proposed
- Date: 2026-12-20
- Deciders: Claude (AI assistant), Krishna Mohan Seelam

## Context

LedgerLens is a small app for viewing and reconciling transactions. The web side (`web/`) is React 19 + Blueprint + Redux Toolkit + React Router, built with Vite. It has 5 hand-written `.js`/`.jsx` source files under `web/src` (plus `vite.config.js`), and one developer. The API (`api/`) is separate Python (FastAPI) and shares no code with the web side.

Problems today:

- The API and the UI only meet over HTTP. If a field is renamed on the server, the UI can silently show blank values, because nothing checks the shape of the response.
- Refactors are risky because nothing checks function arguments or return values unless they have been annotated.
- Types are erased at build time, so TypeScript alone cannot catch bad API data at runtime. That needs runtime validation (Zod) at the network boundary. LedgerLens proved this pattern: renaming a field on the server made `getParsed` log the exact failing path.

A big-bang rewrite is not acceptable: the app is a learning project that is built up in small steps, and each step must leave it working and runnable.

## Decision

Adopt TypeScript through the four-step ladder, one step at a time, with each step gated by an exit criterion.

| Step | What changes | Exit criterion |
| --- | --- | --- |
| 1. JSDoc + checkJs | Add `jsconfig.json` with `checkJs: true`, `strict: false`. Add `@typedef`s for domain models in `shared/types.js`. Run `tsc --noEmit` in CI as a non-blocking job. | CI job is green; domain types live in `shared/types.js` |
| 2. allowJs | Add `tsconfig.json` with `allowJs`. All new files are `.ts`/`.tsx`. | No new `.js` files appear in pull requests |
| 3. Convert leaves | Convert `shared/lib`, the API client, then Redux slices. | API and store layers are fully TypeScript |
| 4. Components + strict | Convert features by change frequency. Enable `strict`, then `noUncheckedIndexedAccess`. | Zero `@ts-expect-error`; `any` count trending to 0 |

### What step 1 looks like in this app

- Folder where it starts: `web/src/shared/` (`api/` for schemas, `lib/` for helpers like `http.js` and `money.js`)
- First `@typedef`s: Transaction, Account (both already derived from their Zod schemas with `z.infer` in `web/src/shared/api/schema.js`)
- Zod schemas at the API boundary for: the transactions endpoint (`TransactionSchema`, wrapped in `PageSchema`) and the accounts endpoint (`AccountSchema`)
- CI: there is no CI pipeline yet. For now `npm run typecheck` (`tsc -p jsconfig.json --noEmit`) is run locally by Krishna Mohan Seelam before each commit. When a pipeline is added (e.g. GitHub Actions), it runs the same script, and the owner stays the same.

Note: `web/jsconfig.json` already has `checkJs: true`, and also `strict: true` and `noUncheckedIndexedAccess: true`. That is stricter than step 1 asks for. With only 5 source files this is cheap, so we keep it rather than loosening it. The step 4 "strict" gate is effectively already met for the current code and must keep holding as files are added.

## Metric

Reported weekly, in the project's commit/PR notes (no team channel or dashboard exists yet):

- Percentage of source files that are `.ts`/`.tsx` (baseline: 0% of `web/src`; the `ts-lab/` folder is a practice sandbox and is not counted)
- Count of `any` and `@ts-expect-error` (measured with `type-coverage`; baseline: 0 found by a text search of `web/src`, to be confirmed once `type-coverage` is installed)

Target: data layer (`shared/api` and `shared/lib`) 100% TS by end of Q1 2027.

## Consequences

Positive:

- Renamed or missing API fields are caught at the boundary with a readable error.
- Typed Redux slices give typed `useSelector` everywhere.

Negative / costs:

- A little extra build/typecheck time and a learning curve for TypeScript syntax, since the author is new to JavaScript. Mitigated by converting only a few files at a time.
- Schemas must be kept in sync with the backend until types are generated from OpenAPI (FastAPI already publishes an OpenAPI document).

## Alternatives considered

- Stay on JavaScript with JSDoc only: works well for small code (we already do this), but JSDoc is verbose, awkward for generics and unions, and does not give a clear path to enforcing types as the app grows.
- Big-bang rewrite to TypeScript: rejected, see Context.
- Hand-written API types without runtime validation: rejected, types are erased at runtime.
