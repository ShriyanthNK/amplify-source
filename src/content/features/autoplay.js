// Keeps "autoplay next video" switched off.
(() => {
  const FLAG = "better-youtube-autoplay"; // remembers that we switched it off
  let enabled = false;

  const apply = () => {
    const toggle = document.querySelector(PT.SELECTORS.autoplayToggle);
    if (!toggle) return;
    const on = toggle.getAttribute("aria-checked") === "true";
    if (enabled && on) {
      localStorage.setItem(FLAG, "1");
      toggle.closest("button").click();
    } else if (!enabled && localStorage.getItem(FLAG)) {
      localStorage.removeItem(FLAG);
      if (!on) toggle.closest("button").click();
    }
  };

  document.addEventListener("playing", apply, true);
  PT.register((settings) => {
    enabled = settings.autoplayOff;
    apply();
  });
})();
