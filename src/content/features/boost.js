// Volume boost up to 300% with Web Audio.
(() => {
  let level = 1;
  let context = null;
  const graphs = new WeakMap(); // video element -> its audio nodes

  const video = () => document.querySelector(PT.SELECTORS.player)?.querySelector("video");

  const build = (element) => {
    const source = context.createMediaElementSource(element);
    const gain = context.createGain();
    const limiter = context.createDynamicsCompressor(); // softens clipping
    limiter.threshold.value = -3;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.003;
    const graph = { source, gain, limiter, boosted: null };
    graphs.set(element, graph);
    return graph;
  };

  const apply = () => {
    const element = video();
    // Audio is not touched at all until boost is actually used.
    if (!element || (level <= 1 && !graphs.has(element))) return;
    context ??= new AudioContext();
    if (context.state !== "running") {
      // Routing into a suspended context would mute the video, so wait.
      context.resume().then(() => context.state === "running" && apply(), () => {});
      return;
    }
    const graph = graphs.get(element) ?? build(element);
    graph.gain.gain.value = level;
    const boosted = level > 1;
    if (graph.boosted === boosted) return;
    graph.boosted = boosted;
    graph.source.disconnect();
    graph.gain.disconnect();
    graph.limiter.disconnect();
    if (boosted) {
      graph.source.connect(graph.gain).connect(graph.limiter).connect(context.destination);
    } else {
      graph.source.connect(context.destination);
    }
  };

  document.addEventListener("playing", (event) => event.target === video() && apply(), true);
  // Chrome only allows audio processing after a click or key press.
  for (const type of ["pointerdown", "keydown"]) {
    document.addEventListener(type, () => level > 1 && apply(), true);
  }

  PT.register((settings) => {
    level = settings.volumeBoost / 100;
    apply();
  });
})();
