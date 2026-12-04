# Ingredients / Context (preserved)

Captured from the product brief so the architecture context is not lost.

## 1. Language-theory foundation

- Treat the experimental pipeline as a program.
- **IR:** define a DSL (YAML / Lisp-like) for `Data -> Transform -> Model -> Eval -> Metric`.
- **Graph execution:** model the harness as a DAG; each node = compute task, each edge = data dependency. Enables lazy evaluation (run only changed nodes).
- **Type safety across boundaries:** Protocol Buffers (gRPC). No type erasure across Go/Rust/Python boundaries.

## 2. Decoupled control-plane architecture (Codex/DeepSeek class)

### A. Orchestrator (Go) — Brain
- CSP model (goroutines/channels).
- Priority scheduler; high-priority run can signal low-priority worker to checkpoint/pause.
- Experiment state machine: `Queued -> Provisioning -> Running -> Evaluating -> Archived`.
- Backpressure via channels so orchestrator never overwhelms GPU cluster.

### B. Execution core (Rust/C++) — Muscle
- Zero-copy CPU<->GPU memory transfers (memory pinning).
- Custom kernels in Triton/CUDA wrapped in Rust for safety.
- SIMD/LLVM optimizations (AVX-512/AMX on CPU).

### C. Evaluation loop (Python/PyTorch) — Interface
- Python as frontend API only.
- Researcher writes PyTorch -> compile to TorchScript/ONNX -> Rust core executes. Removes GIL from critical path.

## 3. Long-term optimization (meta-optimization)

1. **Automated search-space pruning:** Hyperband / BOHB; monitor first 10% of training; successive halving kills bottom 50% early.
2. **Hardware-aware auto-tuning:** warm-up micro-benchmarks to pick batch size / LR warmup before long runs.
3. **Lineage & reproducibility (provenance):** Content-Addressable Storage (CAS). Hash code+data+hyperparams; existing hash returns cached result (idempotent, no wasted compute).

## 4. Ultimate stack summary

| Layer | Technology | Principle |
|---|---|---|
| Configuration | Custom DSL -> JSON/YAML | Declarative / IR |
| Orchestration | Go (gRPC + Channels) | CSP / distributed scheduling |
| Compute Core | Rust -> CUDA/Triton | Zero-cost abstractions / SIMD |
| Model API | Python -> ONNX/TorchScript | Polyglot / AOT compilation |
| Optimization | Bayesian Opt / Hyperband | Meta-learning / successive halving |
| Storage | PostgreSQL + S3 (CAS) | Provenance / idempotency |

Start by defining the IR (the DSL). Execution language becomes a modular implementation detail.

## 5. Small-model "tremendous power" strategy (model refinement factory)

### A. Distillation pipeline (Teacher -> Student)
- Teacher: frontier model (GPT-4/Claude/DeepSeek-V3 class).
- Harness automates Chain-of-Thought rationale generation.
- Train on `Question -> Reasoning Path -> Answer`, not just Q->A.
- References: Orca / Phi series (Microsoft) — high-quality synthetic reasoning data > model size.

### B. Synthetic data flywheel (self-correction)
- STaR / rejection sampling.
- Small model generates N answers -> verifier (larger model or compiler/unit tests) picks correct one -> harness fine-tunes on verified self-discovered path.
- Feedback loop improves reasoning.

### C. Hardware-aware compression
- QLoRA, FP8/NF4 precision.
- Rust core handles quantization.
- Metric: 4-bit refined small model can outperform larger full-precision baseline.

## 6. Power-showcase evaluation

- **Frontier Parity Score:** head-to-head vs frontier model on same prompts.
- **Reasoning Depth Metric:** steps of logic maintained before hallucination.
- **Efficiency Ratio:** performance of small model / compute cost of large model.
- Report Pass@k (generate k samples, any passes tests).

Capability matrix narrative: "We didn't make the model bigger; we made the data smarter and the execution tighter."

## 7. Proven ingredient repos (assemble, don't reinvent)

### Orchestration & training
- DeepSpeed — ZeRO memory optimization.
- Axolotl — config-driven fine-tuning harness (FSDP/QLoRA/FlashAttention).
- vLLM — PagedAttention serving / data factory for synthetic generation.
- Ray — multi-node distribution.

### Data & distillation
- HuggingFace Transformers / DistilBERT Trainer — teacher-student loss.
- T5 — text-to-text framing.
- Distilabel (Argilla) — `Generate -> Critique -> Refine -> Filter` pipelines.
- Text-Grad — textual-gradient optimization for prompts/data.

### Evaluation & benchmarking
- LM Evaluation Harness (EleutherAI) — industry standard (MMLU, GSM8K, etc.).
- MT-Bench / FastChat — LLM-as-judge for nuance.
- HumanEval / MBPP — coding power, Pass@k.

### Research map
| Concept | Paper/author | Implementation |
|---|---|---|
| PEFT | LoRA (Hu et al.) | peft / Axolotl |
| Quantization | GPTQ / bitsandbytes | auto-gptq / bitsandbytes |
| Chain-of-Thought | Wei et al. | dataset -> SFTTrainer |
| Knowledge distillation | Hinton et al. | distilbert / custom PyTorch loss |
| Synthetic data | Phi-1/2 (Microsoft) | vLLM generation |

## 8. OpenCode / code-LLM factory (DSP scale)

- **Data:** The Stack v2 (BigCode); near-dedup (MinHash/LSH); execution-based filtering in sandboxed executor (Docker/gVisor) — keep only code that runs/passes tests.
- **Tokenization:** byte-level BPE with whitespace handling; Fill-In-the-Middle (FIM) `[PREFIX][SUFFIX][MIDDLE]` (DeepSeek-Coder style).
- **Curriculum:** Phase 1 generalist (NL+code) -> Phase 2 specialist (high-quality textbook-style) -> Phase 3 instruction/RLHF (DPO via TRL) for clean/efficient code.
- **Scale training:** Megatron-LM (tensor parallelism) / DeepSpeed.
- **Eval:** HumanEval/MBPP with Pass@k.
- **Power move:** generate hard problems -> solve with frontier teacher -> verify with compiler/tests -> train small model on verified paths.

## 9. PLT/agent-runtime blueprint (coding harness)

- **Representation:** AST & symbol-graph native. LSP primitives + Tree-sitter structural edits (not raw text diffs). Edits are AST-node ops; reject if incremental parse fails.
- **Execution/state:** algebraic effects + CoW sandboxes (Firecracker/overlayfs). Every tool call is an Effect; snapshot per step; branch/MCTS; prune failed branches to avoid context poisoning.
- **Verification:** types-first -> tests/properties -> implementation. PBT oracles; compiler-in-the-loop structured diagnostics.
- **Memory/context:** lexical scopes, garbage-collect intermediate traces; promote only typed return values.
- **Orchestration:** multiparty session types for agent protocols (coder cannot commit without ApprovalToken from TestRunner + StaticAnalyzer).

## 10. Practical starting points (fork/compose)

- **Pi** (earendil-works/pi, TS, MIT): minimal 4-tool harness (read/write/edit/bash), typed extensions, tree sessions, compaction, sandbox hooks. Best local CLI core.
- **SuPi** (mrclrchtr/supi): Pi extension stack adding Tree-sitter, live LSP, semantic refactor, context observability.
- **mini-SWE-agent** (SWE-agent/mini-swe-agent, Python): ~100-line bash-loop reference.
- **Open SWE** (langchain-ai/open-swe): headless async CI/cloud harness, pluggable sandboxes, subagents.
- **Aider** repomap (Tree-sitter + PageRank) for compressed dependency-ranked symbol map.
- **eth-sri/type-constrained-code-generation**: prefix automata / type-reachability masking.
- **Awesome Harness Engineering** (walkinglabs/awesome-harness-engineering): curated index.

Recommended composition: fork Pi -> add SuPi (LSP/AST) + CoW sandbox; or Python prototype: mini-SWE-agent + Aider repomap + type-constrained sampler.
