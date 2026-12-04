# Change 0001 — Bootstrap landing page + IR scaffold

Date: 2026-12-04  
Status: implemented  
Satisfies: HC-1 (partial, local), HC-6 (id shape defined), docs/ingredient preservation

## What shipped

- `web/` static landing page (Scandinavian design) explaining the harness architecture, stack, refinement loop, and metrics.
- `openspec/` proposal 001 + core spec + this change record.
- `docs/ingredients.md` preserving the full brief (repos, research map, PLT/agent blueprint).
- `core/` TypeScript IR scaffold: node/edge/run types, DAG cycle validation, content-id helper, example pipeline.

## Verification

- `python3 -m http.server` serves `web/` (manual smoke).
- `npx -y tsc -p core/tsconfig.json` type-checks the IR scaffold (no emit).

## Not in scope (next)

- Real Go/Rust/Python runtimes, gRPC schemas, CAS store, Hyperband controller, sandboxed executor, LSP edit engine.
