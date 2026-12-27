// Colors for the pseudocode. Order matters: the first pattern that fits wins.
const KINDS = [
  ["note", /^[ \t]*\([^)]*\)/],                       // a whole line in brackets
  ["string", /"[^"\n]*"/],
  ["keyword", /\b(?:ELSE IF|IF|ELSE|WHILE|REPEAT|UNTIL)\b/],
  ["flow", /\b(?:go (?:back )?to|(?:continue|continues) at|jump to|raise alarm|schedule|return(?! address))\b/],
  ["name", /\bP\d{2}\b|\b(?!(?:PROGRAM|ALARM light|PROCEED|WIZARD)\b)[A-Z][A-Z0-9'/-]{3,}\b\??/],
  ["number", /-?\b\d[\d,]*(?:\.\d+)?\b/],
  ["operator", /\+=|=| [-x](?= )/],
];
const ANY = new RegExp(KINDS.map(([, p]) => `(${p.source})`).join("|"), "gm");

/** Pseudocode as a list of text pieces and colored spans. */
export function highlight(text) {
  const pieces = [];
  let end = 0;
  for (const match of text.matchAll(ANY)) {
    pieces.push(text.slice(end, match.index));
    const span = document.createElement("span");
    span.className = `hl-${KINDS[match.slice(1).findIndex((g) => g !== undefined)][0]}`;
    span.textContent = match[0];
    pieces.push(span);
    end = match.index + match[0].length;
  }
  pieces.push(text.slice(end));
  return pieces;
}
