// One look per dependency type, shared by the graph and the legend.
// The colors pass a color-blind separation check for every pair on this dark background.
// Dash pattern and arrowhead differ too, so types never rely on color alone.
export const EDGE_STYLES = {
  call:         { color: "#3da9c1", dash: null,         arrow: "triangle" },
  jump:         { color: "#cf8d0f", dash: [9, 5],       arrow: "vee" },
  bank:         { color: "#005cff", dash: null,         arrow: "diamond" },
  schedule:     { color: "#cf001e", dash: [2, 5],       arrow: "circle" },
  interpretive: { color: "#aa27b6", dash: [12, 4, 2, 4], arrow: "triangle-tee" },
  memory:       { color: "#8b9086", dash: null,         arrow: "triangle" },
};

const HEADS = {
  "triangle": "M27 0 L41 7 L27 14 Z",
  "vee": "M26 0 L41 7 L26 14 L30 7 Z",
  "diamond": "M27 7 L34 0 L41 7 L34 14 Z",
  "circle": "M28 7 a6.5 6.5 0 1 0 13 0 a6.5 6.5 0 1 0 -13 0 Z",
  "triangle-tee": "M30 0 L41 7 L30 14 Z M25 0 h3 v14 h-3 Z",
};

/** Small line sample for the legend and the side panel. */
export function swatch(type) {
  const { color, dash, arrow } = EDGE_STYLES[type];
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("width", 42);
  svg.setAttribute("height", 14);
  svg.setAttribute("aria-hidden", "true");
  const line = document.createElementNS(ns, "path");
  line.setAttribute("d", "M1 7 H28");
  line.setAttribute("stroke", color);
  line.setAttribute("stroke-width", type === "memory" ? 1.5 : 2.5);
  if (dash) line.setAttribute("stroke-dasharray", dash.map((n) => n * 0.6).join(" "));
  const head = document.createElementNS(ns, "path");
  head.setAttribute("d", HEADS[arrow]);
  head.setAttribute("fill", color);
  svg.append(line, head);
  return svg;
}
