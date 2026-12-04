# Spec — Harness Core

## HC-1 Pipeline IR
- THE SYSTEM SHALL represent an experiment as a typed DAG of nodes (`data|transform|model|eval|metric`) with declared inputs/outputs.
- WHEN a node's content hash and all input hashes are unchanged THEN the executor SHALL skip execution and return the cached artifact.
- WHEN the DAG contains a cycle THEN validation SHALL fail with a structured cycle error before any node runs.

## HC-2 Boundary typing
- THE SYSTEM SHALL define node specs, artifacts, events, and metric records in a single schema (protobuf/canonical JSON schema).
- WHEN data crosses a process boundary THEN it SHALL conform to the schema; untyped payloads SHALL be rejected.

## HC-3 Orchestration
- THE SYSTEM SHALL track each run as `Queued -> Provisioning -> Running -> Evaluating -> Archived`.
- WHEN a higher-priority run is admitted and capacity is exhausted THEN the orchestrator SHALL signal a lower-priority worker to checkpoint and pause.
- WHEN event volume exceeds consumer capacity THEN backpressure SHALL throttle admission without dropping state transitions.

## HC-4 Verification & evaluation
- THE SYSTEM SHALL compute Frontier Parity Score, Reasoning Depth, and Efficiency Ratio per run.
- WHEN evaluating coding capability THEN the system SHALL report Pass@k using an execution-based verifier.
- WHEN a candidate output fails type/parse/tests THEN the artifact SHALL be marked failed and excluded from promotion.

## HC-5 Agent structural editing
- THE SYSTEM SHALL apply code edits as AST/LSP structural operations.
- WHEN an edit produces a parse/type error at application time THEN the harness SHALL reject the edit and return structured diagnostics.
- WHEN a branch fails verification THEN its intermediate traces SHALL be garbage-collected and only a typed failure summary promoted.

## HC-6 Provenance
- THE SYSTEM SHALL compute a content-addressed id over (code, data, hyperparams, environment).
- WHEN a submitted run matches an existing id THEN the system SHALL return the recorded result without recompute.
