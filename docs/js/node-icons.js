// Small line icons on a 24 x 24 grid. A file picks one with "icon:" in its
// pipeline/summaries/*.md header.
const ICONS = {
  moon: `<path d="M20.5 14.6A9 9 0 1 1 9.4 3.5a7.2 7.2 0 0 0 11.1 11.1Z" fill="INK"/>`,
  target: `<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2" fill="INK"/><path d="M12 1.8v5M12 17.2v5M1.8 12h5M17.2 12h5"/>`,
  gauge: `<path d="M4.4 18.5a9.5 9.5 0 1 1 15.2 0"/><path d="M12 13.5l4.6-5.2"/><circle cx="12" cy="13.5" r="1.8" fill="INK"/>`,
  fire: `<path d="M12.6 1.8c.6 4.4 6.2 6.6 6.2 12.7a6.8 6.8 0 0 1-13.6 0c0-3.3 2-4.8 2.4-7.9 1.8.9 2.8 2.3 3 4 1.5-2.2 2.4-5.2 2-8.8Z" fill="INK"/>`,
  checklist: `<path d="M3 5.5l1.7 1.7L8 3.8M3 12.5l1.7 1.7L8 10.8M3 19.5l1.7 1.7L8 17.8M12 5.8h9M12 12.8h9M12 19.8h9"/>`,
  clock: `<circle cx="12" cy="12" r="9.3"/><path d="M12 6.5V12l4 2.6"/>`,
  warning: `<path d="M12 3 22 20.5H2Z"/><path d="M12 9.5v5"/><circle cx="12" cy="17.5" r=".6" fill="INK"/>`,
  exchange: `<path d="M3 8h17M15.5 3.5 20 8l-4.500 4.500M21 16.500H4M8.500 12 4 16.500 8.500 21"/>`,
  chip: `<rect x="6" y="6" width="12" height="12" rx="1.500"/><path d="M9.500 6V2.500M14.500 6V2.500M9.500 21.500V18M14.500 21.500V18M6 9.500H2.500M6 14.500H2.500M21.500 9.500H18M21.500 14.500H18"/>`,
  file: `<path d="M6 2.500h8l4.500 4.500v14.500H6ZM14 2.500V7h4.500"/>`,
};

/** Outline shapes for an icon; the caller sets stroke color and size. */
export function iconShapes(name, ink) {
  return (ICONS[name] ?? ICONS.file).replaceAll("INK", ink);
}
