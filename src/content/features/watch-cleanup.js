// Hides comments, suggested videos and end-of-video cards, one switch each.
PT.register((settings) => {
  const { comments, suggestions, endCards } = PT.SELECTORS;
  const selectors = [
    ...(settings.hideComments ? comments : []),
    ...(settings.hideSuggestions ? suggestions : []),
    ...(settings.hideEndCards ? endCards : []),
  ];
  PT.style("watch-cleanup", selectors.length ? PT.hide(selectors) : null);
});
