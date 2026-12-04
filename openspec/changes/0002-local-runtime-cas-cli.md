# Change 0002 — Local runtime, CAS, CLI

Date: 2026-12-05  
Status: implemented  
Satisfies: HC-1 (validate/topo/execute), HC-3 (state machine events, local), HC-4 (metric record emitted), HC-6 (content-addressed artifacts/cache)

## What shipped

- `core/src/runtime.ts` — local CAS (`runtime/artifacts/`), DAG execution in topo order, per-node handlers, state transitions (`Queued->Provisioning->Running->Evaluating->Archived/Failed`), run record persistence.
- `core/src/cli.ts` — `example|validate|plan|run`.
- `core/src/runtime.test.ts` — cycle rejection, order, run + cache-hit on second run.
- `schema/pipeline-ir.v1.json` + `schema/pipeline-ir.v1.proto` — canonical IR/wire contract.

## Verification

- `cd /data/coding-harness && npx -y tsc -p core/tsconfig.json` -> exit 0.
- `cd /data/coding-harness && bun test core/src/runtime.test.ts` -> `3 pass, 0 fail`.
- `cd /data/coding-harness && bun core/src/cli.ts plan` -> prints order + hashes.
- `cd /data/coding-harness && bun core/src/cli.ts run` -> `Archived`, metrics emitted.
- second `run` -> cache hits for all 5 nodes.
- `validate` on cycle/missing edge -> structured error, exit 1.

## Not in scope

- Go gRPC orchestrator, Rust execution core, Python model frontend, real Hyperband/BOHB, real LSP/AST edit engine, sandboxed compiler verifier.
