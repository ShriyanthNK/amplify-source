// Plays the creator's own audio instead of a dub. The work happens in
// src/page/original-audio-player.js, which can reach YouTube's player.
PT.register((settings) => {
  const request = JSON.stringify({ on: settings.originalAudio, player: PT.SELECTORS.player });
  if (document.documentElement.dataset.betterYoutubeAudio === request) return;
  document.documentElement.dataset.betterYoutubeAudio = request;
  document.dispatchEvent(new Event("better-youtube-audio"));
});
