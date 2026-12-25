// Runs in YouTube's own page context to choose the original audio track.
(() => {
  let handled = null; // video already switched
  let previous = null; // track to go back to when turned off

  const isOriginal = (track) => {
    const info = track.getLanguageInfo?.();
    // YouTube labels it "original"; its track id ends in ".4".
    return /original/i.test(info?.name ?? "") || /\.4$/.test(info?.id ?? "");
  };

  const apply = () => {
    const request = JSON.parse(document.documentElement.dataset.betterYoutubeAudio ?? "null");
    const player = request && document.querySelector(request.player);
    if (!player?.getAvailableAudioTracks) return;
    const video = player.getVideoData?.().video_id;

    if (!request.on) {
      if (previous && previous.video === video) player.setAudioTrack(previous.track);
      previous = handled = null;
      return;
    }
    if (handled === video) return;
    const original = player.getAvailableAudioTracks().find(isOriginal);
    if (!original) return; // no dubs, or YouTube changed: leave it alone
    handled = video;
    const current = player.getAudioTrack();
    if (isOriginal(current)) return;
    previous = { video, track: current };
    player.setAudioTrack(original);
  };

  document.addEventListener("better-youtube-audio", apply);
  document.addEventListener("playing", apply, true);
})();
