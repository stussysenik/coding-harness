import { contentId, nodeId, topoOrder, validateDag, type PipelineIR } from "./ir.js";

export const smallModelRefinement: PipelineIR = {
  version: "ir/v1",
  name: "small-model-refinement",
  nodes: [
    { id: "dataset", kind: "data", name: "curated-seeds", inputs: [], params: { source: "s3://datasets/seeds" }, outputs: ["rows"] },
    { id: "distill", kind: "transform", name: "cot-distillation", inputs: ["dataset.rows"], params: { teacher: "frontier", format: "q->reasoning->a" }, outputs: ["traces"] },
    { id: "train", kind: "model", name: "qlora-sft", inputs: ["distill.traces"], params: { base: "llama-3-8b", quant: "nf4" }, outputs: ["checkpoint"] },
    { id: "evaluate", kind: "eval", name: "humaneval-passk", inputs: ["train.checkpoint"], params: { k: 10, suite: "humaneval" }, outputs: ["report"] },
    { id: "score", kind: "metric", name: "power-metrics", inputs: ["evaluate.report"], params: { metrics: ["frontier_parity", "reasoning_depth", "efficiency_ratio", "pass_at_k"] }, outputs: ["metrics"] }
  ],
  edges: [
    { from: "dataset", to: "distill", output: "rows" },
    { from: "distill", to: "train", output: "traces" },
    { from: "train", to: "evaluate", output: "checkpoint" },
    { from: "evaluate", to: "score", output: "report" }
  ]
};

export function example(): { order: string[]; pipelineHash: string; nodeHashes: Record<string, string> } {
  validateDag(smallModelRefinement);
  const order = topoOrder(smallModelRefinement);
  const nodeHashes = Object.fromEntries(smallModelRefinement.nodes.map((n) => [n.id, nodeId(n)]));
  const pipelineHash = contentId({ ir: smallModelRefinement, nodeHashes });
  return { order, pipelineHash, nodeHashes };
}
