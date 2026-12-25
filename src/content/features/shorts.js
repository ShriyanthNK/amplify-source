// Hide Shorts everywhere.
(() => {
  let observer = null;
  let queued = false;

  // Tags the "Shorts" filter chip. The tag does nothing once the stylesheet is gone.
  const tagChips = () => {
    queued = false;
    for (const chip of document.querySelectorAll(PT.SELECTORS.chip)) {
      // YouTube reuses chip elements, so remove stale tags too.
      chip.toggleAttribute("data-project-tube-shorts", chip.textContent.trim() === "Shorts");
    }
  };

  const queueTagging = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(tagChips);
  };

  PT.register((settings) => {
    if (settings.hideShorts) {
      PT.style("shorts", PT.hide([...PT.SELECTORS.shorts, PT.SELECTORS.shortsChip]));
      if (!observer) {
        observer = new MutationObserver(queueTagging);
        observer.observe(document.documentElement, { childList: true, subtree: true });
        queueTagging();
      }
    } else {
      PT.style("shorts", null);
      observer?.disconnect();
      observer = null;
    }
  });
})();
