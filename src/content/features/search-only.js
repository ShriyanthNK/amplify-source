// Home page shows only the search bar.
PT.register((settings) => {
  if (!settings.searchOnly) return PT.style("search-only", null);
  const { hide, searchBox } = PT.SELECTORS.searchOnly;
  PT.style(
    "search-only",
    `${PT.hide(hide)}
${searchBox} { position: relative; transform: translateY(35vh); }
${searchBox}::after {
  content: "Home feed hidden";
  position: absolute; top: calc(100% + 14px); left: 0; right: 0;
  text-align: center; pointer-events: none;
  font: 14px/1.4 Roboto, system-ui, sans-serif;
  color: var(--yt-spec-text-secondary, #888);
}`,
  );
});
