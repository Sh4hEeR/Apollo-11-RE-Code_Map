// The credit: an asteroid that lives in the graph, so it floats and zooms with
// the files. Its place is fixed, and it ignores the mouse.
const WIDTH = 214, HEIGHT = 159; // graph units

const picture = "data:image/svg+xml;utf8," + encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="760" height="564" viewBox="0 0 140 104">
    <path d="M30 18 62 8l22 6 28 2 20 28-8 22-4 18-34 14-30-6-28 2L8 70 12 44Z"
          fill="#c3c7d4" stroke="#c3c7d4" stroke-width="8" stroke-linejoin="round"/>
    <g fill="#a2a7b8"><circle cx="106" cy="25" r="7"/><circle cx="30" cy="82" r="6"/><circle cx="106" cy="83" r="5"/></g>
    <g fill="#14172a" text-anchor="middle" font-family="Cascadia Code, SF Mono, Consolas, Menlo, monospace">
      <text x="70" y="42" font-size="14.5" font-weight="600">Made by</text>
      <text x="70" y="67" font-size="22" font-weight="700">Sh4hEeR</text>
    </g>
  </svg>`);

export const credit = {
  id: "credit",
  position: [-150, 775],
  portrait: [25, 900],
};

export const creditStyle = {
  selector: "#credit",
  style: {
    shape: "round-rectangle",
    width: WIDTH, height: HEIGHT,
    "background-image": picture,
    "background-width": "100%", "background-height": "100%",
    label: "",
    events: "no", // the mouse passes straight through to the background
  },
};
