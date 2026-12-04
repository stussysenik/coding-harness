# Coding Harness

A typed, effect-driven, DAG-executed harness for coding agents and small-model refinement. The landing page and specs frame the system as a **distributed compiler and evaluation engine** — not a script runner.

## What is here

- `web/` — Scandinavian-design landing page (static HTML/CSS/JS).
- `openspec/` — proposals, specs, and change records (source of truth for architecture).
- `docs/` — ingredient map, obra/superpowers workflow integration, architecture notes.
- `core/` — minimal TypeScript IR/DSL scaffold (pipeline types + DAG validation).
- `JOURNAL.md` — dated decision log.

## Core model

`Data -> Transform -> Model -> Eval -> Metric` expressed as a typed DAG IR.
Control plane (Go) orchestrates; execution core (Rust/C++) runs hot paths; Python is the model/eval frontend. Small-model power comes from distillation, synthetic-data flywheels, and verification-first evaluation.

## Run locally

```bash
cd web && python3 -m http.server 4173
# open http://localhost:4173
```

Run the IR/runtime:

```bash
cd core
bun install
./node_modules/.bin/tsc -p tsconfig.json
bun test
bun src/cli.ts plan
bun src/cli.ts run
```

## Evidence

See `JOURNAL.md` for what was built and why. Specs live in `openspec/`.
