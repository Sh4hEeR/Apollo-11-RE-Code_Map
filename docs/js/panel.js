import { bodyUrl } from "./node-bodies.js";
import { highlight } from "./highlight.js";
import { swatch } from "./edge-styles.js";

const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const plural = (n, word) => `${n.toLocaleString("en")} ${word}${n === 1 ? "" : "s"}`;
// Program numbers, instructions and alarm codes mentioned in ordinary sentences.
const CODE = /\b(P\d{2}|TCF|TC|BZF|BZMF|CALL|GOTO|RTB|1201|1202)\b/;
const withCode = (text) => text.split(CODE).filter(Boolean)
  .map((part) => (CODE.test(part) ? el("code", { textContent: part }) : part));
// A reference as it reads in the source: instruction, then target. When the link
// is less direct, the target comes first and "#" (the AGC comment sign) says how.
const HELPERS = ["BANKCALL", "IBNKCALL", "POSTJUMP", "USPRCADR", "WAITLIST", "TWIDDLE", "LONGCALL", "NOVAC", "FINDVAC"];
const assembly = ({ via, symbol }) => {
  const helper = HELPERS.includes(via);
  if (!helper && !/[a-z]/.test(via)) return [`${via.padEnd(7)}${symbol}`];
  return [`${symbol} `, el("small", { textContent: `# ${helper ? "via " : ""}${via}` })];
};
const external = (href, text, className = "") =>
  el("a", { href, className, target: "_blank", rel: "noopener", textContent: text });

export function createPanel(root, data, { pick, showType, isVisible }) {
  const nodes = Object.fromEntries(data.nodes.map((n) => [n.id, n]));
  const opened = new Set(); // routines the visitor has opened; all start closed

  const head = (title) => {
    const close = el("button", { className: "close", textContent: "✕", onclick: () => pick(null) });
    close.setAttribute("aria-label", "Close details");
    return el("div", { className: "panel-head" }, el("h2", { textContent: title }), close);
  };
  const lineLink = (node, line) => external(`${node.githubUrl}#L${line}`, `line ${line}`);
  const fileButton = (id) =>
    el("button", { className: "link", textContent: nodes[id].label, onclick: () => pick(id) });

  const siteList = (edge, limit) => {
    const source = nodes[edge.source];
    const row = (s) => el("li", {}, lineLink(source, s.line), el("span", {}, ...assembly(s)));
    const list = el("ul", { className: "sites" }, ...edge.sites.slice(0, limit).map(row));
    const rest = edge.sites.slice(limit);
    if (!rest.length) return [list];
    const more = el("button", { className: "link", textContent: `Show ${rest.length} more` });
    more.onclick = () => { list.append(...rest.map(row)); more.remove(); };
    return [list, more];
  };

  const connections = (title, edges, otherEnd) => {
    if (!edges.length) return [];
    return [el("h3", { textContent: title }), el("ul", { className: "links" }, ...edges.map((e) => el("li", {},
      fileButton(e[otherEnd]),
      el("div", { className: "type" }, swatch(e.type), `${data.edgeTypes[e.type].label}, ${plural(e.weight, "reference")}`),
      ...siteList(e, 3))))];
  };

  function showNode(node, routine) {
    const touching = data.edges.filter((e) => e.source === node.id || e.target === node.id);
    const shown = touching.filter((e) => isVisible(e.type));
    const out = shown.filter((e) => e.source === node.id);
    const into = shown.filter((e) => e.target === node.id);
    const hiddenTypes = [...new Set(touching.filter((e) => !isVisible(e.type)).map((e) => e.type))];
    const isMemoryMap = node.category === "memory";

    const content = [
      head(node.label),
      el("p", { className: "meta", textContent:
        `${plural(node.lines, "line")} · ${data.categories[node.category]}` }),
      el("p", {}, ...withCode(node.summary)),
    ];
    if (node.relayedCalls) {
      content.push(el("p", { textContent:
        `${plural(node.relayedCalls, "call")} between files in ${node.program} pass through the helpers here. `
        + "The graph draws each one straight to its real destination." }));
    }
    content.push(
      external(node.githubUrl, "View original code on GitHub", "github"),
      el("h3", { textContent: isMemoryMap ? "What's stored here" : "Pseudocode" }));
    if (node.pseudocodeStatus === "draft") {
      content.push(el("p", { className: "note", textContent:
        "Draft: simplified from the assembly and not yet reviewed. Main routines only." }));
    }
    node.pseudocode.forEach((block) => {
      const key = `${node.id}/${block.routine}`;
      if (block.routine === routine) opened.add(key); // chosen in the search box
      const summary = el("summary", {}, el("span", { textContent: block.routine }), lineLink(node, block.line));
      const details = el("details", { className: "routine", open: opened.has(key) },
        summary, el("pre", {}, ...highlight(block.text)));
      details.dataset.routine = block.routine;
      details.ontoggle = () => { details.open ? opened.add(key) : opened.delete(key); };
      content.push(details);
    });
    content.push(...connections("Uses", out, "target"), ...connections("Used by", into, "source"));
    for (const type of hiddenTypes) {
      content.push(el("p", { className: "note" }, `${data.edgeTypes[type].label} links are hidden. `,
        el("button", { textContent: "Show them", onclick: () => showType(type) })));
    }
    if (node.outsideLinks) {
      content.push(el("p", { className: "note", textContent:
        `Also connected to ${plural(node.outsideLinks, "file")} not on this map yet.` }));
    }
    content[0].prepend(el("img", { className: "badge", src: bodyUrl(node), alt: "" }));
    return content;
  }

  function showEdge(edge) {
    const info = data.edgeTypes[edge.type];
    return [
      head(info.label),
      el("p", { className: "meta" }, ...withCode(info.description)),
      el("p", {}, fileButton(edge.source), " → ", fileButton(edge.target)),
      el("h3", { textContent: plural(edge.weight, "reference") }),
      ...siteList(edge, 25),
    ];
  }

  return {
    /** keepScroll: redraw the same item (e.g. after a filter change). */
    update(id, routine, keepScroll) {
      const node = nodes[id];
      const edge = !node && data.edges.find((e) => e.id === id);
      const open = Boolean(node || edge);
      root.classList.toggle("open", open);
      root.inert = !open;
      if (!open) return; // keep the content while the panel slides out
      const top = root.scrollTop;
      root.replaceChildren(...(node ? showNode(node, routine) : showEdge(edge)));
      root.scrollTop = keepScroll ? top : 0;
      const wanted = routine && [...root.querySelectorAll(".routine")].find((d) => d.dataset.routine === routine);
      if (wanted) root.scrollTop = wanted.offsetTop;
    },
  };
}
