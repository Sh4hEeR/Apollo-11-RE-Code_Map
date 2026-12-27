// Short explanations shown when a key (file color or arrow type) is hovered.
export const CATEGORY_INFO = {
  guidance: "Steered the lunar module down to the Moon. It worked out where to point and how hard to brake, from the start of the descent to touchdown.",
  engine: "Ran the ignition countdown, lit the engine and adjusted its thrust, slowing the lander from orbital speed to a gentle touchdown.",
  system: "Shared one small computer between many jobs, most urgent first. When alarms 1202 and 1201 struck during the landing, it restarted and kept the essential work going.",
  memory: "The computer's scratchpad: just 2,048 words for everything that changes, such as speed, altitude and time to ignition. Almost every part of the software relied on it.",
};

export const EDGE_INFO = {
  call: "One routine runs another, then carries on where it left off. Reusing code this way saved space in Apollo's tiny memory.",
  jump: "Moves to other code without coming back. On this map, it's mostly how finished work hands control back to the operating system.",
  bank: "Reaches code in another section of memory. The software filled 36 banks and could only see a few at a time, so helper routines switched between them.",
  schedule: "Asks the operating system to run something later, or when its turn comes. This is how countdown steps and landing calculations took turns.",
  interpretive: "Moves between routines written in a compact math language. It packed Apollo's navigation math into far less memory, but ran more slowly.",
  memory: "Two files use the same stored values. This is how guidance, engine and display code shared numbers such as speed and time.",
};

/** One shared card. Call the result with a key element, its title and its text. */
export function createKeyInfo(card) {
  let timer;
  const hide = () => { clearTimeout(timer); card.hidden = true; };
  const show = (key, title, text) => {
    const heading = document.createElement("strong");
    heading.textContent = title;
    card.replaceChildren(heading, text);
    card.hidden = false;
    const at = key.getBoundingClientRect();
    const left = Math.min(at.left, innerWidth - card.offsetWidth - 10);
    const below = at.bottom + 8;
    const fits = below + card.offsetHeight < innerHeight - 8;
    card.style.left = `${Math.max(10, left)}px`;
    card.style.top = `${fits ? below : at.top - card.offsetHeight - 8}px`;
  };
  addEventListener("keydown", (ev) => { if (ev.key === "Escape") hide(); });
  addEventListener("resize", hide);

  return (key, title, text, showOnTap) => {
    key.setAttribute("aria-description", text);
    key.addEventListener("pointerenter", (ev) => {
      if (ev.pointerType !== "mouse") return;
      clearTimeout(timer);
      timer = setTimeout(show, 120, key, title, text);
    });
    key.addEventListener("pointerleave", (ev) => { if (ev.pointerType === "mouse") hide(); });
    key.addEventListener("focus", () => { if (key.matches(":focus-visible")) show(key, title, text); });
    key.addEventListener("blur", hide);
    if (showOnTap) key.addEventListener("click", () => { key.focus(); show(key, title, text); });
  };
}
