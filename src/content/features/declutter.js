// Hides non-video things on the home page, one switch each.
PT.register((settings) => {
  const { topics, posts, playables, sections } = PT.SELECTORS;
  const selectors = [
    ...(settings.hideTopics ? topics : []),
    ...(settings.hidePosts ? posts : []),
    ...(settings.hidePlayables ? playables : []),
    ...(settings.hideSections ? sections : []),
  ];
  // YouTube keeps the strip behind the topic bar, which would cover the videos.
  const { grid, topicsBackdrop } = PT.SELECTORS;
  const gap = settings.hideTopics
    ? `\n${topicsBackdrop} { height: 56px !important; }\n${grid} { padding-top: 8px !important; }`
    : "";
  PT.style("declutter", selectors.length ? PT.hide(selectors) + gap : null);
});
