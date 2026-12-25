// D faster, S slower, R swaps between normal and your last speed. Holding D
// plays at 3× until you let go.
(() => {
  const STEP = 0.25;
  const BURST = 3;
  const HOLD_MS = 300;
  let enabled = false;
  let timer = null; // D is down and might still be a tap
  let before = null; // speed to return to while D is held
  let last = 2; // what R swaps to from normal speed
  let flash = null;
  let hide = null;

  const player = () => document.querySelector(PT.SELECTORS.player);
  const usable = () =>
    enabled &&
    location.pathname === "/watch" &&
    player()?.querySelector("video") &&
    !player().classList.contains(PT.SELECTORS.adShowing);

  const show = (text) => {
    flash ??= Object.assign(document.createElement("div"), { role: "status", className: "by-flash" });
    flash.style.cssText =
      "position:absolute;top:24px;left:50%;transform:translateX(-50%);z-index:90;padding:8px 18px;" +
      "border-radius:999px;background:rgba(0,0,0,.78);color:#fff;font:600 18px Roboto,Arial,sans-serif;pointer-events:none;";
    flash.textContent = text;
    player().append(flash);
    clearTimeout(hide);
    hide = setTimeout(() => flash.remove(), 800);
  };

  const set = (rate) => {
    PT.speed.set(rate);
    show(`${Number(PT.speed.get().toFixed(2))}×`);
  };

  // Ends a tap or a hold. A tap steps up; a hold goes back to the old speed.
  const release = (tapped) => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
      if (tapped) set(PT.speed.get() + STEP);
    } else if (before !== null) {
      set(before);
      before = null;
    }
  };

  const typing = (target) =>
    target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);

  window.addEventListener(
    "keydown",
    (event) => {
      const key = event.key.toLowerCase();
      if (!["s", "d", "r"].includes(key)) return;
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (!usable() || typing(event.composedPath()[0])) return;
      event.preventDefault();
      event.stopPropagation();

      const rate = PT.speed.get();
      if (key === "s") return set(rate - STEP);
      if (event.repeat) return;
      if (key === "r") {
        if (rate !== 1) last = rate;
        return set(rate === 1 ? last : 1);
      }
      timer = setTimeout(() => {
        timer = null;
        before = PT.speed.get();
        set(Math.max(BURST, before + 1));
      }, HOLD_MS);
    },
    true,
  );
  window.addEventListener("keyup", (event) => event.key.toLowerCase() === "d" && release(true), true);
  window.addEventListener("blur", () => release(false));

  PT.register((settings) => {
    enabled = settings.speedKeys;
    if (!enabled) {
      release(false);
      flash?.remove();
    }
  });
})();
