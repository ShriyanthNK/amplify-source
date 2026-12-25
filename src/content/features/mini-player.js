// Keeps the video in a corner once you scroll past it.
(() => {
  const ATTRIBUTE = "data-better-youtube-mini";
  let enabled = false;
  let dismissedFor = null;
  let close = null;

  const css = () => {
    const mini = PT.SELECTORS.miniPlayer;
    return `
${mini} { position: fixed !important; right: 24px; bottom: 24px; width: 400px !important; height: 225px !important;
  z-index: 2100 !important; border-radius: 16px; overflow: hidden; box-shadow: 0 12px 40px rgba(0,0,0,.55); background: #000; }
${mini} .html5-video-container { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; }
${mini} video { width: 100% !important; height: 100% !important; left: 0 !important; top: 0 !important; object-fit: contain; }
${mini} > :not(.html5-video-container):not(.better-youtube-close) { display: none !important; }
.better-youtube-close { display: none; }
${PT.SELECTORS.miniPlayerHost} { z-index: 2100 !important; }
html[${ATTRIBUTE}] .better-youtube-close { display: block; position: absolute; top: 8px; right: 8px; z-index: 100;
  width: 28px; height: 28px; border: 0; border-radius: 50%; background: rgba(0,0,0,.7); color: #fff;
  font: 16px/28px system-ui, sans-serif; cursor: pointer; }`;
  };

  const set = (on) => {
    const root = document.documentElement;
    if (root.hasAttribute(ATTRIBUTE) === on) return;
    root.toggleAttribute(ATTRIBUTE, on);
    // YouTube sizes the video itself; ask it to measure again.
    window.dispatchEvent(new Event("resize"));
  };

  const addClose = (player) => {
    if (close?.parentElement === player) return;
    close ??= Object.assign(document.createElement("button"), {
      type: "button",
      className: "better-youtube-close",
      textContent: "✕",
      ariaLabel: "Close mini player",
    });
    close.onclick = (event) => {
      event.stopPropagation();
      dismissedFor = location.search;
      set(false);
    };
    player.append(close);
  };

  const check = () => {
    const player = document.querySelector(PT.SELECTORS.player);
    const area = document.querySelector(PT.SELECTORS.playerArea);
    const usable =
      enabled && player && area && location.pathname === "/watch" &&
      !document.fullscreenElement && dismissedFor !== location.search;
    if (usable) addClose(player);
    set(Boolean(usable && area.getBoundingClientRect().bottom < 80));
  };

  window.addEventListener("scroll", check, { passive: true });
  document.addEventListener("fullscreenchange", check);

  PT.register((settings) => {
    enabled = settings.miniPlayer;
    if (enabled) {
      PT.style("mini-player", css());
      check();
    } else {
      set(false);
      close?.remove();
      PT.style("mini-player", null);
    }
  });
})();
