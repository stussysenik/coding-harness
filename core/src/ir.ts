export type NodeKind = "data" | "transform" | "model" | "eval" | "metric";

export type Hash = string;

export interface ArtifactRef {
  uri: string;
  hash: Hash;
  schema: string;
}

export interface NodeSpec {
  id: string;
  kind: NodeKind;
  name: string;
  inputs: string[];
  params: Record<string, unknown>;
  outputs: string[];
}

export interface Edge {
  from: string;
  to: string;
  output: string;
}

export interface PipelineIR {
  version: "ir/v1";
  name: string;
  nodes: NodeSpec[];
  edges: Edge[];
}

export type RunState =
  | "Queued"
  | "Provisioning"
  | "Running"
  | "Evaluating"
  | "Archived"
  | "Failed";

export interface RunRecord {
  id: Hash;
  pipeline: string;
  pipelineHash: Hash;
  state: RunState;
  nodeStates: Record<string, "pending" | "cached" | "running" | "done" | "failed">;
  createdAt: string;
}

export interface MetricRecord {
  runId: Hash;
  frontierParity: number;
  reasoningDepth: number;
  efficiencyRatio: number;
  passAtK: number;
}

export class IRValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "IRValidationError";
  }
}

export function validateDag(ir: PipelineIR): void {
  const ids = new Set<string>();
  for (const node of ir.nodes) {
    if (ids.has(node.id)) throw new IRValidationError(`duplicate node id: ${node.id}`);
    ids.add(node.id);
  }
  for (const edge of ir.edges) {
    if (!ids.has(edge.from)) throw new IRValidationError(`edge.from missing node: ${edge.from}`);
    if (!ids.has(edge.to)) throw new IRValidationError(`edge.to missing node: ${edge.to}`);
    if (edge.from === edge.to) throw new IRValidationError(`self edge: ${edge.from}`);
  }
  const adj = new Map<string, string[]>();
  for (const id of ids) adj.set(id, []);
  for (const e of ir.edges) adj.get(e.from)!.push(e.to);

  // Kahn cycle check
  const indegree = new Map<string, number>();
  for (const id of ids) indegree.set(id, 0);
  for (const e of ir.edges) indegree.set(e.to, (indegree.get(e.to) ?? 0) + 1);
  const q: string[] = [];
  for (const [id, d] of indegree) if (d === 0) q.push(id);
  let seen = 0;
  while (q.length > 0) {
    const cur = q.shift()!;
    seen++;
    for (const next of adj.get(cur) ?? []) {
      indegree.set(next, (indegree.get(next) ?? 0) - 1);
      if (indegree.get(next) === 0) q.push(next);
    }
  }
  if (seen !== ids.size) {
    const cycleNodes = [...indegree.entries()].filter(([, d]) => d > 0).map(([id]) => id);
    throw new IRValidationError(`cycle detected: ${cycleNodes.join(" -> ")}`);
  }
}

export function topoOrder(ir: PipelineIR): string[] {
  validateDag(ir);
  const ids = ir.nodes.map((n) => n.id);
  const adj = new Map<string, string[]>();
  const indegree = new Map<string, number>();
  for (const id of ids) { adj.set(id, []); indegree.set(id, 0); }
  for (const e of ir.edges) {
    adj.get(e.from)!.push(e.to);
    indegree.set(e.to, (indegree.get(e.to) ?? 0) + 1);
  }
  const q = ids.filter((id) => (indegree.get(id) ?? 0) === 0);
  const out: string[] = [];
  while (q.length > 0) {
    const cur = q.shift()!;
    out.push(cur);
    for (const next of adj.get(cur) ?? []) {
      indegree.set(next, (indegree.get(next) ?? 0) - 1);
      if (indegree.get(next) === 0) q.push(next);
    }
  }
  return out;
}

export function canonicalize(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map(canonicalize).join(",") + "]";
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonicalize(obj[k])).join(",") + "}";
}

export function fnv1a(input: string): Hash {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return "fnv1a-" + (hash >>> 0).toString(16).padStart(8, "0");
}

export function contentId(parts: Record<string, unknown>): Hash {
  return fnv1a(canonicalize(parts));
}

export function nodeId(node: NodeSpec): Hash {
  return contentId({
    kind: node.kind,
    name: node.name,
    inputs: node.inputs,
    params: node.params,
    outputs: node.outputs,
  });
}
