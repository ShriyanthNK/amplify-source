// More space, rounder thumbnails and less text on the home page.
PT.register((settings) => {
  if (!settings.cleanLook) return PT.style("clean-look", null);
  const { grid, gridItem, thumbnail, extraMetadata } = PT.SELECTORS;
  PT.style(
    "clean-look",
    `${grid} { --ytd-rich-grid-item-margin: 24px !important; --ytd-rich-grid-row-margin: 52px !important; }
${gridItem} { --ytd-rich-grid-item-margin: 24px; }
${thumbnail}, ${thumbnail} * { border-radius: 20px !important; }
${PT.hide(extraMetadata)}`,
  );
});
