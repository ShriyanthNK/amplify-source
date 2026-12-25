// Two small pills in the player: speed and boost. Each opens a slider.
(() => {
  let settings = PT.cached();
  let bar = null;
  let saveTimer = null;

  const CSS = `
.pt-bar { display: flex; align-items: center; gap: 6px; margin-right: 8px; height: 100%; position: relative; }
.pt-pill { height: 30px; min-width: 48px; padding: 0 12px; border: 0; border-radius: 15px;
  background: rgba(255,255,255,.1); color: #fff; font: 500 13px Roboto, Arial, sans-serif; cursor: pointer;
  transition: background .15s; }
.pt-pill:hover, .pt-pill[aria-expanded="true"] { background: rgba(255,255,255,.22); }
.pt-pill:focus-visible, .pt-panel input:focus-visible { outline: 2px solid #dc2a20; outline-offset: 2px; }
.pt-panel { position: absolute; right: 0; bottom: calc(100% + 16px); width: 200px; padding: 12px 14px;
  border-radius: 12px; background: rgba(28,28,28,.95); color: #fff; font: 13px Roboto, Arial, sans-serif;
  line-height: 1.4; text-align: left; animation: pt-in .14s ease-out; }
.pt-panel[hidden], .pt-pill[hidden], .pt-presets[hidden] { display: none; }
.pt-presets { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-top: 10px; }
.pt-presets button { height: 28px; border: 0; border-radius: 14px; background: rgba(255,255,255,.1); color: #fff; font: inherit; cursor: pointer; }
.pt-presets button:hover { background: rgba(255,255,255,.22); }
.pt-presets button:focus-visible { outline: 2px solid #dc2a20; outline-offset: 2px; }
.pt-panel label { display: block; margin-bottom: 8px; }
.pt-panel input { width: 100%; margin: 0; accent-color: #dc2a20; }
${PT.SELECTORS.smallPlayer} .pt-bar { display: none; }
@keyframes pt-in { from { opacity: 0; transform: translateY(4px); } }
@media (prefers-reduced-motion: reduce) { .pt-pill { transition: none; } .pt-panel { animation: none; } }`;

  const element = (tag, attributes = {}) => {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    return node;
  };

  const speedText = () => `${Number(PT.speed?.get().toFixed(2) ?? 1)}×`;
  const boostText = () => (settings.volumeBoost > 100 ? `${settings.volumeBoost}%` : "Boost");

  const setBoost = (value) => {
    PT.preview({ volumeBoost: value });
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => PT.save({ volumeBoost: value }), 400);
  };

  const build = () => {
    const root = element("div", { class: "pt-bar" });
    const panel = element("div", { class: "pt-panel", id: "pt-panel", hidden: "" });
    const label = element("label", { for: "pt-range" });
    const range = element("input", { type: "range", id: "pt-range" });
    const presets = element("div", { class: "pt-presets" });
    for (const rate of [1, 1.5, 2, 3, 4, 6]) {
      const preset = element("button", { type: "button", "data-rate": rate });
      preset.textContent = `${rate}×`;
      presets.append(preset);
    }
    panel.append(label, range, presets);

    const pill = (name) =>
      element("button", { type: "button", class: "pt-pill", "data-pt": name, "aria-expanded": "false", "aria-controls": "pt-panel" });
    const speed = pill("speed");
    const boost = pill("boost");
    const shot = element("button", { type: "button", class: "pt-pill", "aria-label": "Save screenshot" });
    shot.textContent = "Snap";
    shot.addEventListener("click", () => PT.screenshot?.());
    const pins = element("button", { type: "button", class: "pt-pill" });
    pins.textContent = "Pins";
    pins.addEventListener("click", () => PT.pins?.toggle());
    let open = null;

    const show = (button) => {
      open = button;
      panel.hidden = !button;
      speed.setAttribute("aria-expanded", button === speed);
      boost.setAttribute("aria-expanded", button === boost);
      if (!button) return;
      const isSpeed = button === speed;
      presets.hidden = !isSpeed;
      range.min = isSpeed ? PT.speed.MIN : 100;
      range.max = isSpeed ? PT.speed.MAX : 300;
      range.step = isSpeed ? 0.25 : 10;
      range.value = isSpeed ? PT.speed.get() : settings.volumeBoost;
      label.textContent = isSpeed ? `Speed ${speedText()}` : `Volume ${settings.volumeBoost}%`;
      range.focus();
    };

    presets.addEventListener("click", (event) => {
      const rate = Number(event.target.dataset.rate);
      if (!rate) return;
      PT.speed.set(rate);
      range.value = rate;
      root.update();
      label.textContent = `Speed ${rate}×`;
    });
    speed.addEventListener("click", () => PT.speed && show(open === speed ? null : speed));
    boost.addEventListener("click", () => show(open === boost ? null : boost));
    range.addEventListener("input", () => {
      if (open === speed) PT.speed.set(Number(range.value));
      else setBoost(Number(range.value));
      root.update();
      label.textContent = open === speed ? `Speed ${speedText()}` : `Volume ${range.value}%`;
    });

    speed.addEventListener(
      "wheel",
      (event) => {
        if (!settings.speedWheel || !PT.speed || !event.deltaY) return;
        event.preventDefault();
        event.stopPropagation();
        // One step per notch; trackpads send many small events.
        const now = Date.now();
        if (now - (root.lastWheel ?? 0) < 80) return;
        root.lastWheel = now;
        PT.speed.set(PT.speed.get() + (event.deltaY < 0 ? 0.25 : -0.25));
      },
      { passive: false },
    );

    // Keep YouTube's own shortcuts and click-to-pause away from the bar.
    root.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && open) {
        const button = open;
        show(null);
        button.focus();
      }
      if (event.key !== "Tab") event.stopPropagation();
    });
    for (const type of ["keyup", "click", "dblclick"]) {
      root.addEventListener(type, (event) => event.stopPropagation());
    }
    root.addEventListener("focusout", (event) => {
      if (!root.contains(event.relatedTarget)) show(null);
    });

    root.update = () => {
      shot.hidden = !settings.screenshotButton;
      pins.hidden = !settings.momentPins;
      speed.textContent = speedText();
      speed.setAttribute("aria-label", `Playback speed ${speedText()}`);
      boost.textContent = boostText();
      boost.setAttribute("aria-label", `Volume boost ${settings.volumeBoost}%`);
    };

    root.append(speed, boost, pins, shot, panel);
    return root;
  };

  // Adds the bar once the player exists; YouTube can rebuild the player.
  const mount = () => {
    const slot = document.querySelector(PT.SELECTORS.controlsSlot);
    if (!settings.controlBar || !slot) return;
    bar ??= build();
    if (bar.parentElement !== slot) slot.prepend(bar);
    bar.update();
  };

  document.addEventListener("ratechange", () => bar?.update(), true);
  document.addEventListener("loadedmetadata", mount, true);

  PT.register((next) => {
    settings = next;
    if (!settings.controlBar) {
      bar?.remove();
      bar = null;
      return PT.style("control-bar", null);
    }
    PT.style("control-bar", CSS);
    mount();
  });
})();
