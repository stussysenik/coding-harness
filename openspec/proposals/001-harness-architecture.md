# Proposal 001 — Typed DAG Harness Architecture

Status: accepted (bootstrap)  
Date: 2026-12-04

## Why

Current "harnesses" are script runners: linear, mutable, untyped across boundaries, and impossible to reproduce or prune. To reach Codex/Claude-Code/DeepSeek-V3 class reliability and to showcase small-model power, the harness must be a **distributed compiler and evaluation engine** with a typed IR, deterministic replay, and verification at every step.

## What

### 1. Pipeline as a program (IR/DSL)
- A declarative DSL (YAML/Lisp-shaped, compiled to a canonical JSON IR) describes:
  `Data -> Transform -> Model -> Eval -> Metric`.
- The IR is a **DAG** of typed nodes (task) and edges (data dependency).
- Execution is lazy/content-addressed: only nodes whose inputs/hash changed run.
- The IR is the stable contract; Go/Rust/Python are replaceable executors.

### 2. Type safety across boundaries
- Protobuf schemas define node specs, artifacts, events, and metrics.
- gRPC between orchestrator (Go), execution core (Rust/C++), and model interface (Python).
- No untyped blob crosses a process boundary without a schema.

### 3. Decoupled control plane
- **Orchestrator (Go, CSP):** priority scheduler, backpressure (channels), experiment state machine
  `Queued -> Provisioning -> Running -> Evaluating -> Archived`; can signal low-priority workers to checkpoint/pause.
- **Execution core (Rust/C++):** zero-copy CPU<->GPU transfers, memory pinning, Triton/CUDA kernels wrapped in Rust, SIMD/LLVM (AVX-512/AMX).
- **Model interface (Python):** frontend only; PyTorch authored then compiled to TorchScript/ONNX; Rust executes. GIL off the critical path.

### 4. Meta-optimization
- Hyperband/BOHB successive halving on early-training signals (first 10%).
- Warm-up micro-benchmarks for hardware-aware batch/LR selection.
- **CAS provenance:** hash(code+data+hyperparams) -> immutable artifact; cache hit short-circuits compute.

### 5. Small-model refinement factory
- Distillation: teacher CoT traces (`Question -> Reasoning Path -> Answer`).
- Synthetic flywheel: generate N -> verify (compiler/tests/judge) -> keep verified -> fine-tune (STaR/rejection sampling).
- Compression: QLoRA + FP8/NF4 managed by Rust core.
- Report Frontier Parity Score, Reasoning Depth, Efficiency Ratio, Pass@k.

### 6. Agent runtime (PLT-native)
- Structural editing via LSP/Tree-sitter (AST node ops), never raw text diffs; reject unparsable edits.
- Effects virtualized; CoW snapshots per step; branch/MCTS; prune failed branches (context GC).
- Verification pipeline: types/signatures -> properties/tests -> implementation; compiler-in-the-loop structured diagnostics.
- Context as lexical scopes; promote only typed return values. Multi-agent protocol by session types (ApprovalToken gate).

## Ownership lines

| Concern | Owner |
|---|---|
| IR/DSL schema & DAG semantics | `core/` (types) + `openspec/specs/` (contract) |
| Scheduling/state/provenance | Go orchestrator (planned) |
| Hot execution/kernels/memory | Rust core (planned) |
| Model authoring/eval frontend | Python interface (planned) |
| Web landing/docs | `web/`, `docs/` |

## Risks

- Over-building before the IR is stable -> mitigate by IR-first, modular executors.
- Boundary type drift -> mitigate by protobuf single-source schemas + CI codegen check.
- Eval gaming -> mitigate by held-out verifier, Pass@k, and provenance-locked datasets.
