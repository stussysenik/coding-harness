# Runbook

## Web landing

```bash
cd /data/coding-harness/web
python3 -m http.server 4173
# http://localhost:4173
```

## IR / runtime

```bash
cd /data/coding-harness/core
bun install
npx -y tsc -p tsconfig.json          # typecheck
bun test                               # runtime tests
bun src/cli.ts example                 # print built-in IR
bun src/cli.ts validate ../schema/pipeline-ir.v1.json  # (json schema file is schema, not a pipeline)
bun src/cli.ts plan                    # topo order + hashes
bun src/cli.ts run                     # execute, write CAS artifacts
bun src/cli.ts run                     # second run -> cache hits
```

## What the runtime proves

- IR validated as DAG (cycle/missing-edge rejection).
- Deterministic topo execution.
- Content-addressed node artifacts (`runtime/artifacts/`).
- Cache hits on repeated run with same inputs.
- Run record + metrics emitted.

## Next build targets

- Real protobuf codegen (Go/Rust/Python) from `schema/pipeline-ir.v1.proto`.
- Go orchestrator (scheduler/backpressure/state machine over gRPC).
- Rust executor (sandbox + zero-copy artifact handoff).
- Python eval/model frontend (TorchScript/ONNX, distillation flywheel).
- Execution verifier (Pass@k, compiler/test sandbox).
