// Star field behind the graph. Drawn once per size change.
function random(seed) { // repeatable, so stars don't jump when the window is resized
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function stars(g, count, seed, bright) {
  const next = random(seed);
  const tints = ["#ffffff", "#ffffff", "#cfe0ff", "#ffe6c4"];
  for (let i = 0; i < count; i++) {
    // Fixed field, larger than any usual screen; the canvas shows part of it.
    const x = next() * 2600, y = next() * 1500, size = next();
    g.globalAlpha = bright ? 0.9 : 0.25 + size * 0.5;
    g.fillStyle = tints[Math.floor(next() * tints.length)];
    g.beginPath();
    g.arc(x, y, bright ? 1 + size * 0.7 : 0.4 + size * 0.7, 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
}

export function createBackdrop(stage) {
  const layers = ["still", "twinkle"].map((name) => {
    const canvas = document.createElement("canvas");
    canvas.className = `sky ${name}`;
    canvas.setAttribute("aria-hidden", "true");
    return canvas;
  });
  stage.prepend(...layers);
  const paint = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const w = stage.clientWidth, h = stage.clientHeight;
    layers.forEach((canvas, i) => {
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      const g = canvas.getContext("2d");
      g.scale(ratio, ratio);
      if (i === 0) stars(g, 1100, 3, false);
      else stars(g, 110, 29, true);
    });
  };
  new ResizeObserver(paint).observe(stage);
}
