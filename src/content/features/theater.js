// Theater mode by default.
(() => {
  const FLAG = "better-youtube-theater"; // remembers that we switched it on
  let enabled = false;
  let handled = null;

  const apply = () => {
    const button = document.querySelector(PT.SELECTORS.theaterButton);
    if (!button || location.pathname !== "/watch") return;
    const active = Boolean(document.querySelector(PT.SELECTORS.theaterActive));
    if (enabled) {
      // Once per video, so switching it off by hand sticks.
      if (handled === location.search) return;
      handled = location.search;
      if (!active) {
        localStorage.setItem(FLAG, "1");
        button.click();
      }
    } else if (localStorage.getItem(FLAG)) {
      localStorage.removeItem(FLAG);
      handled = null;
      if (active) button.click();
    }
  };

  document.addEventListener("playing", apply, true);
  PT.register((settings) => {
    enabled = settings.theaterMode;
    apply();
  });
})();
