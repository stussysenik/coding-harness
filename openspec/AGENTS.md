# OpenSpec — Coding Harness

> Coding Harness. Single source of truth for architecture, capability specs, and change records.
> The harness is a **distributed compiler and evaluation engine** for coding agents and small-model refinement.

## Structure

```
openspec/
├── AGENTS.md
├── proposals/   # why + what (approved before build)
├── specs/       # living capability contract (SHALL/WHEN/THEN)
└── changes/     # atomic delivered slices (one per spec scenario set)
```

## Conventions

- **Proposals** name the IR, ownership lines, state machines, and data flow. Approved before code.
- **Specs** are requirement + scenario format. A change must satisfy its referenced scenarios.
- **Changes** are the smallest reviewable, shippable slice. One change = one end-to-end scenario.

## Non-negotiable decisions

- Pipeline is a program: `Data -> Transform -> Model -> Eval -> Metric` expressed as a typed DAG IR (DSL).
- Control plane (Go) / execution core (Rust/C++) / model interface (Python) are decoupled by gRPC+protobuf.
- Every run is content-addressed (code+data+hyperparams hash) for idempotent provenance.
- Agent edits are structural (AST/LSP) and effect-virtualized (CoW snapshots), never blind text mutation.
- Small-model power is measured by Frontier Parity / Reasoning Depth / Efficiency Ratio, not accuracy alone.
