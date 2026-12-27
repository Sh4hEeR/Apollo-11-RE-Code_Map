import { createBackdrop } from "./backdrop.js";
import { createFilters, createSearch } from "./filters.js";
import { createGraph } from "./graph.js";
import { CATEGORY_INFO, createKeyInfo } from "./key-info.js";
import { NODE_COLORS } from "./node-styles.js";
import { createPanel } from "./panel.js";

const $ = (id) => document.getElementById(id);

async function start() {
  const response = await fetch("data/data.json");
  if (!response.ok) throw new Error(`data.json: HTTP ${response.status}`);
  const data = await response.json();

  const visible = new Set(Object.keys(data.edgeTypes).filter((t) => data.edgeTypes[t].defaultVisible));
  const known = new Set([...data.nodes, ...data.edges].map((x) => x.id));
  const fromUrl = () => {
    let id = "";
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { /* malformed link */ }
    return known.has(id) ? id : null;
  };
  let picked = null;

  const redraw = (routine, keepScroll) => {
    filters.update();
    panel.update(picked, routine, keepScroll);
    graph.update(visible, picked);
  };
  const pick = (id, routine) => {
    picked = id;
    history.replaceState(null, "", id ? `#${encodeURIComponent(id)}` : location.pathname + location.search);
    redraw(routine);
    if (id) $("panel").focus({ preventScroll: true });
  };
  const filtersChanged = () => {
    const edge = data.edges.find((e) => e.id === picked);
    if (edge && !visible.has(edge.type)) return pick(null);
    redraw(undefined, true);
  };

  const moving = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  createBackdrop($("stage"));
  const graph = createGraph($("graph"), $("tooltip"), data, moving, pick);
  $("stage").classList.toggle("moving", moving);

  const explain = createKeyInfo($("key-info"));
  for (const [category, label] of Object.entries(data.categories)) {
    const item = document.createElement("li");
    const chip = document.createElement("i");
    chip.style.background = NODE_COLORS[category];
    const key = document.createElement("button");
    key.append(chip, label);
    explain(key, label, CATEGORY_INFO[category], true);
    item.append(key);
    $("legend").append(item);
  }

  const filters = createFilters($("filters"), data, visible, explain, filtersChanged);
  const panel = createPanel($("panel"), data, {
    pick,
    isVisible: (type) => visible.has(type),
    showType: (type) => { visible.add(type); filtersChanged(); },
  });
  createSearch($("search"), $("results"), data, pick);

  $("zoom-in").onclick = () => graph.zoom(1.3);
  $("zoom-out").onclick = () => graph.zoom(1 / 1.3);
  addEventListener("keydown", (ev) => { if (ev.key === "Escape" && picked) pick(null); });
  addEventListener("hashchange", () => { picked = fromUrl(); redraw(); });

  $("subtitle").textContent = `${data.nodes.length} files from the lunar module's landing software. Select one to read it.`;
  picked = fromUrl();
  if (picked) {
    const edge = data.edges.find((e) => e.id === picked);
    if (edge) visible.add(edge.type);
  }
  redraw();
}

start().catch((error) => {
  console.error(error);
  $("subtitle").textContent = "The map data could not be loaded. Reload the page to try again.";
});
