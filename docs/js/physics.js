// Motion for the graph. Every file is held near its home position by a spring
// and drifts gently around it. Connections act as weak springs, so dragging one
// file tugs its neighbors. Each line's bend has its own inertia, which makes it
// trail behind and wobble when its ends move.
const HOME = 28;        // pull towards home
const DRAG = 5;         // air resistance (below critical, so files overshoot a little)
const TUG = 5;          // pull between connected files
const DRIFT = 10;       // drift distance, in graph units
const BEND = 70;        // stiffness of a line's curve
const BEND_DRAG = 5;
const WHIP = 1.6;       // how strongly a line lags behind its ends
const MAX_BEND = 130;   // extra bend allowed beyond a line's resting curve
const STEP = 1 / 120;

export function createPhysics(cy, moving) {
  const bodies = new Map();
  cy.nodes().forEach((node, i) => {
    const { x, y } = node.position();
    bodies.set(node.id(), { node, x, y, vx: 0, vy: 0, home: { x, y }, phase: i * 2.4, held: false });
  });
  const lines = cy.edges().map((edge) => ({
    edge, a: bodies.get(edge.source().id()), b: bodies.get(edge.target().id()),
    rest: 0, bend: 0, v: 0, shown: true, dashed: edge.style("line-style") === "dashed",
  }));
  let clock = 0;
  let last = null;
  let frame = null;

  function step(dt) {
    clock += dt;
    for (const p of bodies.values()) {
      if (p.held) continue;
      const tx = p.home.x + DRIFT * Math.sin(clock * 0.7 + p.phase);
      const ty = p.home.y + DRIFT * Math.sin(clock * 0.53 + p.phase * 1.7);
      p.fx = HOME * (tx - p.x) - DRAG * p.vx;
      p.fy = HOME * (ty - p.y) - DRAG * p.vy;
    }
    for (const { a, b, shown } of lines) {
      if (!shown) continue;
      const dx = (b.x - b.home.x) - (a.x - a.home.x);
      const dy = (b.y - b.home.y) - (a.y - a.home.y);
      a.fx += TUG * dx; a.fy += TUG * dy;
      b.fx -= TUG * dx; b.fy -= TUG * dy;
    }
    for (const p of bodies.values()) {
      if (p.held) continue;
      p.vx += p.fx * dt; p.vy += p.fy * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
    for (const line of lines) {
      const { a, b } = line;
      const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      // Sideways speed of the line's middle; the curve lags the other way.
      const sideways = ((a.vx + b.vx) * -(b.y - a.y) + (a.vy + b.vy) * (b.x - a.x)) / (2 * length);
      line.v += (BEND * (line.rest - line.bend) - BEND_DRAG * line.v) * dt;
      line.bend += (line.v - WHIP * sideways) * dt;
      line.bend = Math.max(line.rest - MAX_BEND, Math.min(line.rest + MAX_BEND, line.bend));
    }
  }

  function draw() {
    cy.batch(() => {
      for (const p of bodies.values()) if (!p.held) p.node.position({ x: p.x, y: p.y });
      for (const { edge, bend, shown, dashed } of lines) {
        if (!shown) continue;
        edge.style("control-point-distances", bend);
        if (dashed && moving) edge.style("line-dash-offset", -(clock * 22) % 1000);
      }
    });
  }

  function tick(now) {
    const elapsed = Math.min((now - (last ?? now)) / 1000, 0.05);
    last = now;
    for (const p of bodies.values()) {
      if (!p.held) continue;
      const { x, y } = p.node.position();
      if (elapsed > 0) {
        p.vx = 0.5 * p.vx + 0.5 * (x - p.x) / elapsed;
        p.vy = 0.5 * p.vy + 0.5 * (y - p.y) / elapsed;
      }
      p.x = x; p.y = y;
    }
    const steps = Math.round(elapsed / STEP);
    for (let i = 0; i < steps; i++) step(elapsed / steps);
    draw();
    frame = requestAnimationFrame(tick);
  }

  /** Without motion, everything simply sits at rest. */
  function rest() {
    for (const p of bodies.values()) if (!p.held) Object.assign(p, p.home, { vx: 0, vy: 0 });
    for (const line of lines) Object.assign(line, { bend: line.rest, v: 0 });
    draw();
  }

  cy.on("grab", "node", (ev) => { bodies.get(ev.target.id()).held = true; });
  cy.on("free", "node", (ev) => {
    const p = bodies.get(ev.target.id());
    p.held = false;
    const { x, y } = ev.target.position();
    // Ignore the tiny drift during a plain click.
    if (Math.hypot(x - p.home.x, y - p.home.y) > DRIFT * 3) p.home = { x, y };
    if (!moving) rest();
  });

  const api = {
    /** Center and size of the resting arrangement, unaffected by drift. */
    bounds() {
      const homes = [...bodies.values()].map((p) => p.home);
      const xs = homes.map((h) => h.x), ys = homes.map((h) => h.y);
      return { x1: Math.min(...xs) - 120, x2: Math.max(...xs) + 120, y1: Math.min(...ys) - 70, y2: Math.max(...ys) + 115 };
    },
    homeOf: (id) => bodies.get(id).home,
    setHomes(homeOf) {
      for (const [id, p] of bodies) p.home = homeOf(id);
      if (!moving) rest();
    },
    /** Fan out lines that join the same two files, counting only visible ones. */
    setVisible(isShown) {
      const pairs = new Map();
      for (const line of lines) {
        line.shown = isShown(line.edge);
        if (!line.shown) continue;
        const ids = [line.edge.source().id(), line.edge.target().id()];
        const key = [...ids].sort().join("|");
        if (!pairs.has(key)) pairs.set(key, []);
        // Bend is measured relative to a line's own direction.
        pairs.get(key).push({ line, sign: ids[0] < ids[1] ? 1 : -1 });
      }
      for (const group of pairs.values()) {
        group.forEach(({ line, sign }, i) => { line.rest = sign * (i - (group.length - 1) / 2) * 52; });
      }
      if (!moving) rest();
    },
    setMoving(on) {
      moving = on;
      cancelAnimationFrame(frame);
      last = null;
      if (on) frame = requestAnimationFrame(tick);
      else rest();
    },
    /** Opening move: files spring outwards from a tighter cluster. */
    burst() {
      const { x1, x2, y1, y2 } = api.bounds();
      for (const p of bodies.values()) {
        p.x += ((x1 + x2) / 2 - p.x) * 0.3;
        p.y += ((y1 + y2) / 2 - p.y) * 0.3;
      }
    },
  };
  return api;
}
