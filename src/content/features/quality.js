// Preferred video quality. Only the page itself can reach YouTube's player,
// so this hands the choice to src/page/quality-player.js.
PT.register((settings) => {
  const request = JSON.stringify({
    quality: settings.videoQuality,
    player: PT.SELECTORS.player,
    adClass: PT.SELECTORS.adShowing,
  });
  if (document.documentElement.dataset.betterYoutubeQuality === request) return;
  document.documentElement.dataset.betterYoutubeQuality = request;
  document.dispatchEvent(new Event("better-youtube-quality"));
});
