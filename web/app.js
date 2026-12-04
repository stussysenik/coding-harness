(function () {
  var details = {
    data: {
      name: "Data",
      text: "Content-addressed inputs. A changed hash is the only reason to recompute."
    },
    transform: {
      name: "Transform",
      text: "Deterministic shaping: dedupe, filter, tokenize, package. Pure nodes cache cleanly."
    },
    model: {
      name: "Model",
      text: "Train or adapt. Teacher-student distillation, SFT, or QLoRA runs behind the same node contract."
    },
    eval: {
      name: "Eval",
      text: "Execution-based verification. Compilers, tests, and judges gate what gets promoted."
    },
    metric: {
      name: "Metric",
      text: "Frontier parity, reasoning depth, efficiency ratio, Pass@k. Recorded with lineage."
    }
  };

  var items = Array.prototype.slice.call(document.querySelectorAll("[data-node].legend-item"));
  var nodes = Array.prototype.slice.call(document.querySelectorAll(".dag-node[data-node]"));
  var nameEl = document.getElementById("node-detail-name");
  var textEl = document.getElementById("node-detail-text");
  var statusEl = document.getElementById("dag-status");

  function select(key) {
    var info = details[key];
    if (!info) return;
    items.forEach(function (el) {
      var on = el.getAttribute("data-node") === key;
      el.classList.toggle("is-active", on);
      el.setAttribute("aria-pressed", on ? "true" : "false");
    });
    nodes.forEach(function (el) {
      var on = el.getAttribute("data-node") === key;
      el.classList.toggle("is-active", on);
      el.classList.toggle("is-dim", !on);
    });
    nameEl.textContent = info.name;
    textEl.textContent = info.text;
    statusEl.textContent = "selected node: " + info.name.toLowerCase();
  }

  items.forEach(function (el) {
    el.setAttribute("aria-pressed", el.classList.contains("is-active") ? "true" : "false");
    el.addEventListener("click", function () {
      select(el.getAttribute("data-node"));
    });
  });

  // Initial state: show all as neutral (no dim) until interaction.
  nodes.forEach(function (el) { el.classList.remove("is-dim"); });

  // Specs link: fall back to README location when docs.html not present in static serve.
  var specs = document.getElementById("open-specs");
  if (specs) {
    specs.addEventListener("click", function (e) {
      // docs.html exists in this folder; allow normal navigation.
    });
  }
})();
