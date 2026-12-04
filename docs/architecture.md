# Architecture (short)

## Shape

```
            +---------------------------+
            |        DSL / IR (DAG)     |  declarative, typed, content-addressed
            +-------------+-------------+
                          |
                    [compile/plan]
                          |
        +-----------------v-----------------+
        |        Go Orchestrator            |  schedule, backpressure, state machine
        |  Queued->Provisioning->Running->  |
        |        Evaluating->Archived       |
        +----+-------------------------+----+
             | gRPC/protobuf           | gRPC/protobuf
   +---------v----------+     +--------v-----------+
   |  Rust/C++ Core     |     |  Python Frontend   |
   |  kernels, SIMD,    |<--->|  PyTorch->ONNX/TS  |
   |  zero-copy, sandbox|     |  eval, distillation|
   +---------+----------+     +--------------------+
             |
      CAS artifacts + metrics (PG/S3)
```

## Data flow

1. Author pipeline in DSL -> compile to canonical IR DAG.
2. Hash each node (code+data+params+env). Resolve against CAS.
3. Scheduler admits ready nodes (deps satisfied), applies priority/backpressure.
4. Execution core runs hot nodes; Python handles model authoring/eval surface.
5. Verifier gates promotion (types/tests/properties/Pass@k).
6. Metrics + lineage recorded; cached hits short-circuit future runs.

## Agent mode

Code tasks use the same runtime: AST/LSP edits as effects over a CoW workspace, verified per step, context GC'd by lexical scope, multi-agent actions gated by typed approval tokens.
