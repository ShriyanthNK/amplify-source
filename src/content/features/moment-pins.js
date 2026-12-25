// Press P to pin a moment with a note. Pins show as dots on the progress bar.
// Pins stay on this computer (chrome.storage.local).
(() => {
  const CSS = `
.by-dot { position: absolute; top: 50%; width: 26px; height: 26px; margin: -13px 0 0 -13px; padding: 0;
  border: 0; background: none; cursor: pointer; z-index: 60; }
.by-dot::after { content: ""; position: absolute; inset: 6px; border: 2px solid #dc2a20; border-radius: 50%;
  background: #fff; transition: transform .12s; }
.by-dot:hover::after, .by-dot:focus-visible::after { transform: scale(1.35); }
.by-tip { position: absolute; z-index: 80; max-width: 300px; padding: 10px 14px; border-radius: 12px;
  background: #1c1c1c; color: #fff; font: 500 16px/1.4 Roboto, Arial, sans-serif; text-align: left;
  overflow-wrap: anywhere; pointer-events: none; transform: translate(-50%, -100%);
  box-shadow: 0 8px 24px rgba(0,0,0,.55); }
.by-tip b { display: block; color: #ff6a61; font-size: 13px; }
/* YouTube's own preview would cover the note. */
${PT.SELECTORS.seekPreview.replace(" ", ":has(.by-dot:hover) ")} { display: none !important; }
.by-card { position: absolute; right: 16px; bottom: 76px; width: 280px; max-height: 60%; overflow: auto; z-index: 70;
  padding: 12px; border-radius: 14px; background: rgba(28,28,28,.97); color: #fff;
  font: 13px/1.4 Roboto, Arial, sans-serif; text-align: left; box-shadow: 0 10px 30px rgba(0,0,0,.5); }
.by-card input { box-sizing: border-box; width: 100%; padding: 8px 10px; border: 0; border-radius: 10px;
  background: #383838; color: #fff; font: inherit; }
.by-card ul { list-style: none; margin: 8px 0 0; padding: 0; }
.by-card li { display: flex; gap: 6px; }
.by-card button { border: 0; border-radius: 8px; background: none; color: #fff; font: inherit; cursor: pointer; padding: 6px; }
.by-card button:hover { background: rgba(255,255,255,.12); }
.by-card li button:first-child { flex: 1; text-align: left; overflow-wrap: anywhere; }
.by-card :focus-visible, .by-dot:focus-visible { outline: 2px solid #dc2a20; outline-offset: 1px; }`;

  let enabled = false;
  let pins = [];
  let loadedFor = null;
  let card = null;
  let dots = [];
  let tip = null;

  const hideTip = () => {
    tip?.remove();
    tip = null;
  };

  // A readable card above the dot, kept inside the player.
  const showTip = (dot, pin) => {
    hideTip();
    const host = player();
    tip = element("div", { className: "by-tip" });
    tip.append(element("b", { textContent: clock(pin.t) }), pin.note || "Pinned moment");
    host.append(tip);
    const box = host.getBoundingClientRect();
    const at = dot.getBoundingClientRect();
    const half = tip.offsetWidth / 2;
    const x = at.left + at.width / 2 - box.left;
    tip.style.left = `${Math.min(Math.max(x, half + 8), box.width - half - 8)}px`;
    tip.style.top = `${at.top - box.top - 6}px`;
  };

  const videoId = () =>
    location.pathname === "/watch" ? new URLSearchParams(location.search).get("v") : null;
  const player = () => document.querySelector(PT.SELECTORS.player);
  const video = () => player()?.querySelector("video");
  const storageKey = (id) => `pins:${id}`;
  const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

  const element = (tag, properties = {}) => Object.assign(document.createElement(tag), properties);

  const drawDots = () => {
    dots.forEach((dot) => dot.remove());
    dots = [];
    hideTip();
    const bar = document.querySelector(PT.SELECTORS.progressBar);
    const duration = video()?.duration;
    if (!enabled || !bar || !Number.isFinite(duration) || loadedFor !== videoId()) return;
    if (player().classList.contains(PT.SELECTORS.adShowing)) return;
    for (const pin of pins) {
      const dot = element("button", { type: "button", className: "by-dot" });
      dot.setAttribute("aria-label", `Jump to pin at ${clock(pin.t)} ${pin.note}`);
      dot.style.left = `${(pin.t / duration) * 100}%`;
      // Stop YouTube treating this as a drag on the progress bar.
      dot.addEventListener("mousedown", (event) => event.stopPropagation());
      dot.addEventListener("click", (event) => {
        event.stopPropagation();
        video().currentTime = pin.t;
      });
      for (const type of ["mouseenter", "focus"]) dot.addEventListener(type, () => showTip(dot, pin));
      for (const type of ["mouseleave", "blur"]) dot.addEventListener(type, hideTip);
      // Keeps YouTube's seek preview from following the pointer over a pin.
      dot.addEventListener("mousemove", (event) => event.stopPropagation());
      bar.append(dot);
      dots.push(dot);
    }
  };

  const load = async () => {
    const id = videoId();
    if (!id) return;
    if (loadedFor !== id) {
      close();
      const stored = await chrome.storage.local.get(storageKey(id));
      pins = stored[storageKey(id)] ?? [];
      loadedFor = id;
    }
    drawDots();
  };

  const store = async () => {
    const key = storageKey(loadedFor);
    if (pins.length) await chrome.storage.local.set({ [key]: pins });
    else await chrome.storage.local.remove(key);
    drawDots();
  };

  const close = () => {
    card?.remove();
    card = null;
  };

  const open = async () => {
    await load();
    const host = player();
    const element_ = video();
    if (!host || !element_ || !videoId() || host.classList.contains(PT.SELECTORS.adShowing)) return;
    close();
    const at = element_.currentTime;
    card = element("div", { className: "by-card" });
    const input = element("input", { placeholder: `Note at ${clock(at)}, then Enter`, maxLength: 120 });
    input.setAttribute("aria-label", `Note for pin at ${clock(at)}`);
    const list = element("ul");

    const render = () => {
      list.replaceChildren(
        ...pins.map((pin) => {
          const row = element("li");
          const jump = element("button", { type: "button", textContent: `${clock(pin.t)}  ${pin.note}` });
          jump.onclick = () => (video().currentTime = pin.t);
          const remove = element("button", { type: "button", textContent: "✕" });
          remove.setAttribute("aria-label", `Delete pin at ${clock(pin.t)}`);
          remove.onclick = async () => {
            pins = pins.filter((other) => other !== pin);
            render();
            input.focus();
            await store();
          };
          row.append(jump, remove);
          return row;
        }),
      );
    };

    input.addEventListener("keydown", async (event) => {
      if (event.key !== "Enter") return;
      pins = [...pins, { t: at, note: input.value.trim() }].sort((a, b) => a.t - b.t);
      close();
      await store();
    });
    // Typing and clicking here must not trigger YouTube's shortcuts or pause.
    card.addEventListener("keydown", (event) => {
      if (event.key === "Escape") close();
      event.stopPropagation();
    });
    for (const type of ["keyup", "keypress", "click", "dblclick", "mousedown"]) {
      card.addEventListener(type, (event) => event.stopPropagation());
    }
    render();
    card.append(input, list);
    host.append(card);
    input.focus();
  };

  PT.pins = { toggle: () => (card ? close() : open()) };

  window.addEventListener(
    "keydown",
    (event) => {
      if (!enabled || !videoId() || event.key.toLowerCase() !== "p") return;
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.repeat) return;
      const target = event.composedPath()[0];
      if (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      event.preventDefault();
      event.stopPropagation();
      open();
    },
    true,
  );
  for (const type of ["loadedmetadata", "durationchange", "playing"]) {
    document.addEventListener(type, () => enabled && load(), true);
  }

  PT.register((settings) => {
    enabled = settings.momentPins;
    if (enabled) {
      PT.style("moment-pins", CSS);
      load();
    } else {
      close();
      drawDots();
      PT.style("moment-pins", null);
    }
  });
})();
