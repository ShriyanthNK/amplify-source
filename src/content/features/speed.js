// Default playback speed, and the speed state the control bar uses.
(() => {
  const MIN = 0.25;
  const MAX = 8;
  let settings = PT.cached();
  let appliedDefault = 1;
  let videoKey = null;
  let chosen = null; // speed picked for the current video
  let sawAd = false;

  const player = () => document.querySelector(PT.SELECTORS.player);
  const video = () => player()?.querySelector("video");
  const adShowing = () => player()?.classList.contains(PT.SELECTORS.adShowing);
  const currentKey = () => new URLSearchParams(location.search).get("v") ?? location.pathname;

  // Ads are never touched. After one, the video gets its speed back.
  const sync = () => {
    const element = video();
    if (!element) return;
    if (adShowing()) {
      sawAd = true;
      return;
    }
    const key = currentKey();
    if (key !== videoKey) {
      videoKey = key;
      chosen = null;
      sawAd = false;
      if (settings.defaultSpeed !== 1) element.playbackRate = settings.defaultSpeed;
    } else if (sawAd) {
      sawAd = false;
      const rate = chosen ?? settings.defaultSpeed;
      if (rate !== 1) element.playbackRate = rate;
    }
  };

  PT.speed = {
    get: () => video()?.playbackRate ?? 1,
    set: (rate) => {
      const element = video();
      if (!element || adShowing()) return;
      chosen = Math.min(MAX, Math.max(MIN, rate));
      element.playbackRate = chosen;
    },
    MIN,
    MAX,
  };

  // Media events do not bubble, so listen while they travel down.
  for (const type of ["loadedmetadata", "playing"]) {
    document.addEventListener(type, (event) => event.target === video() && sync(), true);
  }
  document.addEventListener(
    "ratechange",
    (event) => {
      if (event.target === video() && !adShowing() && currentKey() === videoKey) {
        chosen = event.target.playbackRate;
      }
    },
    true,
  );

  PT.register((next) => {
    settings = next;
    if (settings.defaultSpeed !== appliedDefault) {
      appliedDefault = settings.defaultSpeed;
      chosen = null;
      const element = video();
      if (element && !adShowing()) element.playbackRate = appliedDefault;
      else videoKey = null;
    }
    sync();
  });
})();
