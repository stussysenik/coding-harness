# Obra / Superpowers workflow integration

How this harness maps to an obra/superpowers-style disciplined agent workflow.

## Principle

The harness gives the *runtime* guarantees; the superpowers workflow gives the *operator* discipline. Neither substitutes for the other.

## Mapping

| Superpower practice | Harness enforcement |
|---|---|
| Brainstorm / spec before code | `openspec/proposals/` + `specs/` required before implementation; IR is the contract. |
| Write plan / small verifiable steps | Each change = one spec-scenario slice (`openspec/changes/`), atomic and reviewable. |
| Test-first / verification | Types-first -> tests/properties -> implementation; compiler-in-loop; Pass@k execution verifier. |
| Constrained todo tracking | Session todo list tracks in-flight slices; todos mirror change records, not vague intentions. |
| Evidence before claims | Run state machine + CAS provenance; metrics (Frontier Parity/Reasoning Depth/Efficiency/Pass@k) are computed, not asserted. |
| Isolation / safe execution | Effects virtualized, CoW snapshots per step, branch/prune on failure (no context poisoning). |
| Structured code edits | AST/LSP node ops; reject unparsable edits; no blind sed-over-text. |
| Subagent scoping | Lexical context scopes; garbage-collect traces; promote only typed return values. |
| Review gates | Multi-agent protocol via session types; ApprovalToken required from TestRunner + StaticAnalyzer before commit. |

## Operator checklist (per slice)

1. Read spec scenario. Confirm confidence >= 95%.
2. Declare the IR node(s) touched and their hash inputs.
3. Implement smallest slice. Keep diff surgical.
4. Run verifier (type/parse/tests). Capture evidence.
5. Record change + journal entry. Only then claim done.
