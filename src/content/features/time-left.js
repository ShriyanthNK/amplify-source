// "7:15 left at 1.75×" next to the player's clock.
(() => {
  let enabled = false;
  let label = null;

  const format = (seconds) => {
    const total = Math.round(seconds);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = String(total % 60).padStart(2, "0");
    return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
  };

  const update = () => {
    const player = document.querySelector(PT.SELECTORS.player);
    const video = player?.querySelector("video");
    const clock = document.querySelector(PT.SELECTORS.timeDisplay);
    const usable =
      enabled && clock && Number.isFinite(video?.duration) &&
      !player.classList.contains(PT.SELECTORS.adShowing) &&
      !document.querySelector(PT.SELECTORS.liveDisplay);
    if (!usable) return label?.remove();

    label ??= document.createElement("span");
    label.style.cssText = "margin-left: 8px; opacity: .7; white-space: nowrap;";
    const rate = video.playbackRate;
    const left = format((video.duration - video.currentTime) / rate);
    const text = rate === 1 ? `${left} left` : `${left} left at ${Number(rate.toFixed(2))}×`;
    if (label.textContent !== text) label.textContent = text;
    if (label.parentElement !== clock) clock.append(label);
  };

  for (const type of ["timeupdate", "ratechange", "durationchange", "seeked"]) {
    document.addEventListener(type, () => enabled && update(), true);
  }
  PT.register((settings) => {
    enabled = settings.realTimeLeft;
    update();
  });
})();
