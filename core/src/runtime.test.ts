import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { smallModelRefinement } from "./example.js";
import { validateDag, topoOrder } from "./ir.js";
import { runPipeline } from "./runtime.js";

test("validates and orders example DAG", () => {
  validateDag(smallModelRefinement);
  assert.deepEqual(topoOrder(smallModelRefinement), ["dataset", "distill", "train", "evaluate", "score"]);
});

test("rejects cycles", () => {
  assert.throws(() => validateDag({
    version: "ir/v1",
    name: "bad",
    nodes: [
      { id: "a", kind: "data", name: "a", inputs: [], params: {}, outputs: ["x"] },
      { id: "b", kind: "transform", name: "b", inputs: ["x"], params: {}, outputs: ["y"] },
    ],
    edges: [
      { from: "a", to: "b", output: "x" },
      { from: "b", to: "a", output: "y" },
    ],
  }), /cycle detected/);
});

test("runs pipeline and uses CAS on second run", async () => {
  const casRoot = mkdtempSync(join(tmpdir(), "harness-"));
  const first = await runPipeline(smallModelRefinement, { casRoot });
  assert.equal(first.run.state, "Archived");
  assert.equal(first.outputs.score.cached, false);
  const second = await runPipeline(smallModelRefinement, { casRoot });
  assert.equal(second.run.state, "Archived");
  assert.equal(second.outputs.score.cached, true);
});
