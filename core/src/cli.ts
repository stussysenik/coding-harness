import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { smallModelRefinement } from "./example.js";
import { validateDag, topoOrder, contentId, nodeId, type PipelineIR } from "./ir.js";
import { runPipeline } from "./runtime.js";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..", "..");

function usage(): never {
  console.log(`harness <command> [args]
  validate <pipeline.json>   validate a pipeline IR
  plan <pipeline.json>       show topo order + hashes
  run [pipeline.json]        execute DAG with local CAS (default: built-in example)
  example                    print built-in example pipeline JSON`);
  process.exit(2);
}

function load(path?: string): PipelineIR {
  if (!path) return smallModelRefinement;
  return JSON.parse(readFileSync(resolve(path), "utf8")) as PipelineIR;
}

async function main() {
  const [cmd, arg] = process.argv.slice(2);
  if (!cmd || cmd === "help" || cmd === "--help") usage();

  if (cmd === "example") {
    console.log(JSON.stringify(smallModelRefinement, null, 2));
    return;
  }

  if (cmd === "validate") {
    const ir = load(arg);
    validateDag(ir);
    console.log(`ok ${ir.name} nodes=${ir.nodes.length} edges=${ir.edges.length}`);
    return;
  }

  if (cmd === "plan") {
    const ir = load(arg);
    validateDag(ir);
    const order = topoOrder(ir);
    const nodeHashes = Object.fromEntries(ir.nodes.map((n) => [n.id, nodeId(n)]));
    const pipelineHash = contentId({ ir, nodeHashes });
    console.log(JSON.stringify({ name: ir.name, pipelineHash, order, nodeHashes }, null, 2));
    return;
  }

  if (cmd === "run") {
    const ir = load(arg);
    const result = await runPipeline(ir, {
      casRoot: resolve(repoRoot, "runtime", "artifacts"),
      onEvent: (e) => {
        const node = e.node ? ` ${e.node}` : "";
        console.log(`[${e.type}]${node} ${e.message}`);
      },
    });
    console.log("---");
    console.log(JSON.stringify({
      runId: result.run.id,
      state: result.run.state,
      pipelineHash: result.run.pipelineHash,
      nodes: result.run.nodeStates,
      metrics: result.metrics ?? null,
    }, null, 2));
    if (result.run.state === "Failed") process.exit(1);
    return;
  }

  usage();
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
