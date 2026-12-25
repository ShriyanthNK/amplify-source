// Videos per row on the home page, stepping down on narrow windows.
PT.register((settings) => {
  const { perRow } = settings;
  if (!perRow) return PT.style("grid", null);

  const rule = (count) =>
    `${PT.SELECTORS.grid} { --ytd-rich-grid-items-per-row: ${count} !important; }`;

  // [window narrower than, most videos that fit]
  const limits = [[1200, 5], [1050, 4], [900, 3], [650, 2]];
  const narrow = limits.map(
    ([width, most]) => `@media (max-width: ${width - 1}px) { ${rule(Math.min(perRow, most))} }`,
  );
  PT.style("grid", [rule(perRow), ...narrow].join("\n"));
});
