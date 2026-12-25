// Runs in YouTube's own page context to set video quality through its player.
(() => {
  const LEVELS = ["hd2160", "hd1440", "hd1080", "hd720", "large", "medium"];
  let appliedFor = null; // video and quality already handled
  let forced = false;

  const apply = () => {
    const request = JSON.parse(document.documentElement.dataset.betterYoutubeQuality ?? "null");
    const player = request && document.querySelector(request.player);
    // If YouTube changes its player API, leave quality alone.
    if (!player?.setPlaybackQualityRange || player.classList.contains(request.adClass)) return;

    if (!request.quality) {
      if (forced) player.setPlaybackQualityRange("auto", "auto");
      forced = false;
      appliedFor = null;
      return;
    }
    const available = player.getAvailableQualityLevels();
    // The chosen level, or the best one below it that this video has.
    const level = LEVELS.slice(LEVELS.indexOf(request.quality)).find((l) => available.includes(l));
    const key = `${player.getVideoData?.().video_id} ${request.quality}`;
    if (!level || key === appliedFor) return;
    appliedFor = key;
    forced = true;
    player.setPlaybackQualityRange(level, level);
  };

  document.addEventListener("better-youtube-quality", apply);
  document.addEventListener("playing", apply, true);
})();
