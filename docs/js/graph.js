import { credit, creditStyle } from "./credit.js";
import { EDGE_STYLES } from "./edge-styles.js";
import { NODE_COLORS } from "./node-styles.js";
import { BODY_SCALE, bodyUrl } from "./node-bodies.js";
import { createPhysics } from "./physics.js";

// Zoom limits, relative to the view that fits the whole map on screen.
const ZOOM_OUT = 0.75;
const ZOOM_IN = 2.2;

const BODY = 100; // diameter of a file's space object

// Space a file needs around its center to be fully visible: its body, name and drift.
const ROOM = { side: 90, top: 75, bottom: 115 };

// Phones held upright get their own, narrower arrangement.
const isPortrait = () => innerWidth < innerHeight && innerWidth <= 760;
const place = (node, portrait) => {
  const [x, y] = (portrait && node.portrait) || node.position;
  return { x, y };
};

function stylesheet() {
  const perType = Object.entries(EDGE_STYLES).map(([type, s]) => ({
    selector: `edge[type = "${type}"]`,
    style: {
      "line-color": s.color,
      "target-arrow-color": s.color,
      "target-arrow-shape": s.arrow,
      ...(s.dash && { "line-style": "dashed", "line-dash-pattern": s.dash }),
    },
  }));
  return [
    {
      selector: "node",
      style: {
        shape: "ellipse",
        width: BODY, height: BODY,
        "background-opacity": 0,
        "background-image": "data(picture)",
        "background-width": BODY * BODY_SCALE, "background-height": BODY * BODY_SCALE,
        "background-clip": "none", "background-image-containment": "over",
        "bounds-expansion": BODY * (BODY_SCALE - 1) / 2,
        "border-width": 0, "border-color": "#ffffff",
        "underlay-shape": "ellipse", "underlay-opacity": 0, "underlay-padding": 12,
        label: "data(label)",
        color: "#ffffff",
        "font-family": 'Bahnschrift, "DIN Alternate", "Avenir Next", "Segoe UI", system-ui, sans-serif',
        "font-size": 20, "font-weight": 600,
        "text-wrap": "wrap", "text-max-width": 190,
        "text-valign": "bottom", "text-halign": "center", "text-margin-y": 10,
        "text-outline-color": "#05060c", "text-outline-width": 3,
        "text-events": "yes",
      },
    },
    ...Object.entries(NODE_COLORS).map(([category, color]) => ({
      selector: `node[category = "${category}"]`,
      style: { "underlay-color": color },
    })),
    {
      selector: "edge",
      style: {
        width: "data(width)",
        "curve-style": "unbundled-bezier",
        "control-point-weights": 0.5,
        "control-point-distances": 0,
        "arrow-scale": 2.1,
        "target-distance-from-node": 5,
      },
    },
    creditStyle,
    ...perType,
    { selector: ".off", style: { display: "none" } },
    { selector: "node.dim", style: { opacity: 0.35 } },
    { selector: "edge.dim", style: { opacity: 0.08 } },
    { selector: "node.hover", style: { "underlay-opacity": 0.35 } },
    { selector: "node.picked", style: { "border-width": 4, "underlay-opacity": 0.5, "underlay-padding": 16 } },
    { selector: "edge.picked, edge.hover", style: { "z-index": 10, "underlay-color": "#ffffff", "underlay-opacity": 0.25, "underlay-padding": 5 } },
  ];
}

export function createGraph(container, tooltip, data, motion, onPick) {
  let portrait = isPortrait();
  const positioned = data.nodes.every((n) => n.position);
  const cy = window.cytoscape({
    container,
    boxSelectionEnabled: false,
    style: stylesheet(),
    elements: [
      ...data.nodes.map((n) => ({
        data: { id: n.id, label: n.label.replace(" (", "\n("), category: n.category, picture: bodyUrl(n) },
        ...(positioned && { position: place(n, portrait) }),
      })),
      ...(positioned ? [{ data: { id: credit.id }, grabbable: false, position: place(credit, portrait) }] : []),
      ...data.edges.map((e) => ({
        data: { id: e.id, source: e.source, target: e.target, type: e.type, weight: e.weight,
                width: e.type === "memory" ? 1.5 : 2.5 + Math.log2(e.weight) * 0.7 },
      })),
    ],
    layout: positioned ? { name: "preset" } : { name: "cose", animate: false, nodeRepulsion: 40000 },
  });
  const physics = createPhysics(cy, motion);
  const fit = () => {
    const b = physics.bounds();
    const side = portrait ? 10 : 40;
    const top = portrait ? 56 : 28; // the legend is on top on phones
    const bottom = portrait ? 10 : 64; // room for the legend and buttons
    const zoom = Math.min((cy.width() - 2 * side) / (b.x2 - b.x1),
                          (cy.height() - top - bottom) / (b.y2 - b.y1), 1.4);
    if (!(zoom > 0)) return;
    cy.zoomRange(zoom * ZOOM_OUT, zoom * ZOOM_IN);
    cy.viewport({ zoom, pan: {
      x: cy.width() / 2 - zoom * (b.x1 + b.x2) / 2,
      y: top + (cy.height() - top - bottom) / 2 - zoom * (b.y1 + b.y2) / 2,
    } });
  };
  /** Stop the map from being moved so far that no file is left in view. */
  const keepInView = () => {
    const zoom = cy.zoom(), pan = cy.pan();
    // Shift needed to bring a point between two edges (or midway, if they cross).
    const shift = (at, low, high) => (low > high ? (low + high) / 2 : Math.max(low, Math.min(high, at))) - at;
    let best = null;
    for (const { id } of data.nodes) {
      const home = physics.homeOf(id);
      const x = shift(home.x * zoom + pan.x, ROOM.side * zoom, cy.width() - ROOM.side * zoom);
      const y = shift(home.y * zoom + pan.y, ROOM.top * zoom, cy.height() - ROOM.bottom * zoom);
      const distance = Math.hypot(x, y);
      if (!best || distance < best.distance) best = { x, y, distance };
    }
    if (best.distance > 0.5) cy.pan({ x: pan.x + best.x, y: pan.y + best.y });
  };
  cy.on("viewport", keepInView);
  cy.on("free", "node", keepInView);
  fit();
  if (motion) physics.burst();
  physics.setMoving(motion);

  const labels = Object.fromEntries(data.nodes.map((n) => [n.id, n.label]));
  cy.on("tap", (ev) => {
    tooltip.hidden = true;
    onPick(ev.target === cy ? null : ev.target.id());
  });
  cy.on("mouseover", "node, edge", (ev) => {
    container.style.cursor = "pointer";
    ev.target.addClass("hover");
    if (ev.target.isEdge()) {
      const d = ev.target.data();
      tooltip.textContent = `${labels[d.source]} → ${labels[d.target]}: `
        + `${data.edgeTypes[d.type].label}, ${d.weight} ${d.weight === 1 ? "reference" : "references"}`;
      tooltip.hidden = false;
    }
  });
  cy.on("mousemove", "edge", (ev) => {
    const { x, y } = ev.renderedPosition;
    tooltip.style.left = `${Math.max(8, Math.min(x + 14, container.clientWidth - tooltip.offsetWidth - 8))}px`;
    tooltip.style.top = `${Math.max(8, Math.min(y + 14, container.clientHeight - tooltip.offsetHeight - 8))}px`;
  });
  cy.on("mouseout", "node, edge", (ev) => {
    ev.target.removeClass("hover");
    container.style.cursor = "";
    tooltip.hidden = true;
  });

  new ResizeObserver(() => {
    cy.resize();
    const now = isPortrait();
    if (positioned && now !== portrait) {
      portrait = now;
      const byId = Object.fromEntries([...data.nodes, credit].map((n) => [n.id, n]));
      physics.setHomes((id) => place(byId[id], portrait));
    }
    fit();
  }).observe(container);

  return {
    zoom(factor) {
      cy.zoom({ level: cy.zoom() * factor, renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
    },
    /** Redraw for the current filters and selection. */
    update(visibleTypes, pickedId) {
      physics.setVisible((edge) => visibleTypes.has(edge.data("type")));
      cy.batch(() => {
        cy.elements().removeClass("dim picked off");
        cy.edges().filter((e) => !visibleTypes.has(e.data("type"))).addClass("off");
        const picked = pickedId ? cy.getElementById(pickedId) : cy.collection();
        if (picked.empty()) return;
        picked.addClass("picked");
        const shown = cy.edges().not(".off");
        const near = picked.isNode()
          ? picked.union(picked.connectedEdges().intersection(shown))
          : picked;
        const keep = near.union(near.connectedNodes());
        cy.elements().not(keep).addClass("dim");
      });
    },
  };
}
