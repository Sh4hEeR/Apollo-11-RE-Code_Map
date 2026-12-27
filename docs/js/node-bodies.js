// Each file is drawn as a space object with its icon in the middle. A file picks
// one with "body:" in its pipeline/summaries/*.md header. Colors stay within the
// file's category (see node-styles.js) so the legend holds.
//
// Drawings are flat: one base color, one darker shade, no glow. They use a
// 200 x 200 grid with the body itself 120 across; the space around it is for
// rings and rays.
import { iconShapes } from "./node-icons.js";
import { NODE_COLORS } from "./node-styles.js";

export const BODY_SCALE = 200 / 120; // drawing size relative to the body

const DARK = "#14172a";
const SPACE = "#05060c";
const { guidance: YELLOW, engine: CORAL, system: BLUE, memory: GREEN } = NODE_COLORS;
const disc = (fill) => `<circle cx="100" cy="100" r="60" fill="${fill}"/>`;
const inDisc = (shapes) => `<g clip-path="url(#disc)">${shapes}</g>`;
const rays = Array.from({ length: 12 }, (_, i) =>
  `<path d="M100 30V16" transform="rotate(${i * 30} 100 100)"/>`).join("");

const BODIES = {
  moon: {
    art: disc(YELLOW) + `<g fill="#e3b566"><circle cx="66" cy="72" r="10"/>
      <circle cx="140" cy="116" r="11"/><circle cx="76" cy="140" r="7"/><circle cx="128" cy="62" r="5"/></g>`,
  },
  ringed: {
    art: `<g transform="rotate(-18 100 100)" fill="none" stroke="#e3b566" stroke-width="6">
      <path d="M10 100a90 22 0 0 1 180 0"/>${disc(YELLOW).replace("/>", ' stroke="none"/>')}
      <path d="M10 100a90 22 0 0 0 180 0"/></g>`,
  },
  star: {
    art: disc(CORAL) + `<g stroke="${CORAL}" stroke-width="6" stroke-linecap="round">${rays}</g>`,
  },
  rocky: {
    art: disc(CORAL) + inDisc(`<path d="M30 128q36-14 70 0t70 0v50H30Z" fill="#ea8b76"/>`),
  },
  earth: {
    art: disc(BLUE) + inDisc(`<path d="M30 40h58q8 22-14 30t-24 26-20 4ZM170 100q-34 4-40 24t-26 44h66Z" fill="#7db8ef"/>`),
  },
  giant: {
    art: disc(BLUE) + inDisc(`<path d="M30 60h140v12H30ZM30 130h140v14H30Z" fill="#7db8ef"/>`),
  },
  pulsar: {
    art: `<g transform="rotate(32 100 100)" stroke="${BLUE}" stroke-width="6" stroke-linecap="round">
      <path d="M100 30V6M100 170v24"/></g>${disc(BLUE)}`,
  },
  wormhole: {
    art: disc(SPACE) + `<g fill="none" stroke="${BLUE}"><circle cx="100" cy="100" r="57" stroke-width="6"/>
      <circle cx="100" cy="100" r="43" stroke-width="3" opacity=".6"/></g>`,
    ink: BLUE,
  },
  blackhole: {
    art: `<g transform="rotate(-14 100 100)" fill="none" stroke="${GREEN}">
      <circle cx="100" cy="100" r="57" fill="#000" stroke-width="5"/>
      <path d="M43 104C-10 118 20 140 100 140s110-22 57-36" stroke-width="6" stroke-linecap="round"/></g>`,
    ink: GREEN,
    iconY: 92,
  },
};

/** Complete picture of a file's space object, as an image address. */
export function bodyUrl(node) {
  const body = BODIES[node.body] ?? BODIES.giant;
  const ink = body.ink ?? DARK;
  const y = (body.iconY ?? 100) - 24;
  return "data:image/svg+xml;utf8," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 200 200">`
    + `<defs><clipPath id="disc"><circle cx="100" cy="100" r="60"/></clipPath></defs>${body.art}`
    + `<g transform="translate(76 ${y}) scale(2)" fill="none" stroke="${ink}" stroke-width="2.2" `
    + `stroke-linecap="round" stroke-linejoin="round">${iconShapes(node.icon, ink)}</g></svg>`);
}
