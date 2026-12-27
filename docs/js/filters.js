import { swatch } from "./edge-styles.js";
import { EDGE_INFO } from "./key-info.js";

/** Edge-type toggles. They double as the legend. */
export function createFilters(root, data, visibleTypes, explain, onChange) {
  const buttons = {};
  for (const [type, info] of Object.entries(data.edgeTypes)) {
    const count = data.edges.filter((e) => e.type === type).length;
    const button = document.createElement("button");
    explain(button, info.label, EDGE_INFO[type]);
    const number = document.createElement("span");
    number.className = "count";
    number.textContent = count;
    button.append(swatch(type), info.label, number);
    button.addEventListener("click", () => {
      visibleTypes.has(type) ? visibleTypes.delete(type) : visibleTypes.add(type);
      onChange();
    });
    buttons[type] = button;
    root.append(button);
  }
  return {
    update() {
      for (const [type, button] of Object.entries(buttons)) {
        button.setAttribute("aria-pressed", visibleTypes.has(type));
      }
    },
  };
}

/** Search over file names, titles and routine names. */
export function createSearch(input, list, data, onPick) {
  let matches = [];
  let active = 0;

  const find = (query) => {
    const q = query.trim().toLowerCase();
    const found = [];
    for (const node of data.nodes) {
      if (!q || node.label.toLowerCase().includes(q) || node.file.toLowerCase().includes(q)) {
        found.push({ node, title: node.label, detail: node.file });
      }
    }
    if (q) {
      for (const node of data.nodes) {
        for (const block of node.pseudocode) {
          if (block.routine.toLowerCase().includes(q)) {
            found.push({ node, routine: block.routine, title: block.routine, detail: `in ${node.label}` });
          }
        }
      }
    }
    return found.slice(0, 30);
  };

  const close = () => {
    list.hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  };
  const choose = (match) => {
    input.value = "";
    close();
    input.blur();
    onPick(match.node.id, match.routine);
  };
  const highlight = () => {
    [...list.children].forEach((li, i) => li.setAttribute("aria-selected", i === active));
    if (matches.length) {
      input.setAttribute("aria-activedescendant", `result-${active}`);
      list.children[active].scrollIntoView({ block: "nearest" });
    }
  };
  const open = () => {
    matches = find(input.value);
    active = 0;
    list.replaceChildren(...matches.map((match, i) => {
      const li = document.createElement("li");
      li.id = `result-${i}`;
      li.setAttribute("role", "option");
      // Routine and file names are code; titles are not.
      const title = document.createElement(match.routine ? "code" : "span");
      title.textContent = match.title;
      const detail = document.createElement("small");
      const text = document.createElement(match.routine ? "span" : "code");
      text.textContent = match.detail;
      detail.append(text);
      li.append(title, detail);
      li.addEventListener("mousedown", (ev) => { ev.preventDefault(); choose(match); });
      return li;
    }));
    if (!matches.length) {
      const li = document.createElement("li");
      li.className = "none";
      li.textContent = "No file or routine matches";
      list.append(li);
    }
    list.hidden = false;
    input.setAttribute("aria-expanded", "true");
    highlight();
  };

  input.addEventListener("focus", open);
  input.addEventListener("input", open);
  input.addEventListener("blur", close);
  input.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") { ev.stopPropagation(); input.value = ""; close(); input.blur(); }
    if (!matches.length) return;
    if (ev.key === "ArrowDown") { ev.preventDefault(); active = (active + 1) % matches.length; highlight(); }
    if (ev.key === "ArrowUp") { ev.preventDefault(); active = (active - 1 + matches.length) % matches.length; highlight(); }
    if (ev.key === "Enter") { ev.preventDefault(); choose(matches[active]); }
  });
}
