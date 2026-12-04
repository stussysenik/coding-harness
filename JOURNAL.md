# Journal

## 2026-12-04 — Bootstrap

- Created the coding-harness repo scaffold from the owner's architecture brief.
- Captured the full ingredient/context set in `docs/ingredients.md` so the conversation spec is not lost.
- Wrote OpenSpec proposal/spec/change records for a typed, DAG-based coding/model-refinement harness.
- Built a Scandinavian-style static landing page (`web/`) presenting the harness as a distributed compiler/evaluation engine.
- Added a minimal TypeScript IR scaffold (`core/`) to make the DSL/DAG contract executable and type-checkable.

## 2026-12-05 — Executable local runtime

- Added `core/src/runtime.ts`: local CAS-backed DAG executor, run state machine events, node handlers, run-record persistence.
- Added `core/src/cli.ts` (`example|validate|plan|run`) and `core/src/runtime.test.ts`.
- Added canonical contracts: `schema/pipeline-ir.v1.json` and `schema/pipeline-ir.v1.proto`.
- Verified: `npx -y tsc -p core/tsconfig.json` pass; `bun test core/src/runtime.test.ts` 3 pass; `bun core/src/cli.ts run` archived with metrics; second run returned cache hits for all nodes; invalid DAGs exit 1.
