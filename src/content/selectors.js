// Every YouTube selector lives here. If YouTube changes its markup, fix it here.
// A selector that stops matching does nothing, so YouTube's layout is left alone.
const HOME = 'ytd-browse[page-subtype="home"]';

PT.SELECTORS = {
  // Home page
  grid: `${HOME} ytd-rich-grid-renderer`,
  gridItem: `${HOME} ytd-rich-item-renderer`,
  thumbnail: `${HOME} yt-thumbnail-view-model`,
  extraMetadata: [
    // Keeps the channel name; drops views, date and separators.
    `${HOME} .ytContentMetadataViewModelMetadataRow ~ .ytContentMetadataViewModelMetadataRow`,
    `${HOME} .ytContentMetadataViewModelDelimiter`,
    `${HOME} .ytContentMetadataViewModelLeadingIcon`,
    `${HOME} .ytContentMetadataViewModelMetadataText ~ .ytContentMetadataViewModelMetadataText`,
  ],
  topics: [`${HOME} ytd-feed-filter-chip-bar-renderer`],
  // The blurred strip behind the search bar, stretched to cover the topic bar.
  topicsBackdrop: `ytd-app:has(${HOME}:not([hidden])) #frosted-glass.with-chipbar`,
  posts: [
    `${HOME} ytd-rich-item-renderer:has(ytd-post-renderer)`,
    `${HOME} ytd-rich-item-renderer:has(ytd-backstage-post-thread-renderer)`,
    `${HOME} ytd-rich-section-renderer:has(ytd-post-renderer)`,
  ],
  playables: [
    `${HOME} ytd-rich-item-renderer:has(a[href^="/playables"])`,
    `${HOME} ytd-rich-section-renderer:has(a[href^="/playables"])`,
    `${HOME} ytd-rich-section-renderer:has(ytd-mini-game-card-view-model)`,
  ],
  // Every full-width shelf or banner. Ads are deliberately left alone.
  sections: [`${HOME} ytd-rich-section-renderer:not(:has(ytd-ad-slot-renderer))`],
  searchOnly: {
    // The feed is only hidden while there is a search box to show instead.
    hide: [
      `html:has(ytd-masthead yt-searchbox) ${HOME} ytd-rich-grid-renderer`,
      `html:has(ytd-masthead yt-searchbox) ytd-app:has(${HOME}:not([hidden])) ytd-mini-guide-renderer`,
    ],
    searchBox: `ytd-app:has(${HOME}:not([hidden])) ytd-masthead yt-searchbox`,
  },

  // Video player
  player: "#movie_player",
  adShowing: "ad-showing", // class on the player
  controlsSlot: "#movie_player .ytp-right-controls",
  smallPlayer: "#movie_player.ytp-small-mode",
  theaterButton: "#movie_player .ytp-size-button",
  theaterActive: "ytd-watch-flexy[theater]",
  autoplayToggle: "#movie_player .ytp-autonav-toggle-button",

  timeDisplay: "#movie_player .ytp-time-contents",
  liveDisplay: "#movie_player .ytp-time-display.ytp-live",
  progressBar: "#movie_player .ytp-progress-bar",
  seekPreview: "#movie_player .ytp-tooltip",

  // Mini player
  playerArea: "ytd-watch-flexy #player",
  miniPlayer: "html[data-better-youtube-mini] ytd-watch-flexy #movie_player",

  // Wraps the player in its own layer, so it must be raised along with it
  miniPlayerHost: "html[data-better-youtube-mini] ytd-watch-flexy #player-container",

  // Video page
  comments: ["ytd-watch-flexy ytd-comments#comments"],
  suggestions: ["ytd-watch-flexy #related"],
  endCards: [
    "#movie_player .ytp-ce-element",
    "#movie_player .ytp-endscreen-content",
    "#movie_player .ytp-fullscreen-grid",
  ],

  // Filter chips. The Shorts one can only be told apart by its text (see shorts.js).
  chip: "yt-chip-cloud-chip-renderer",
  shortsChip: "yt-chip-cloud-chip-renderer[data-project-tube-shorts]",

  shorts: [
    // Shelves on home, search, subscriptions and watch pages
    "ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts])",
    "ytd-rich-shelf-renderer[is-shorts]",
    "ytd-reel-shelf-renderer",
    'grid-shelf-view-model:has(a[href^="/shorts/"])',
    "ytm-shorts-lockup-view-model-v2",
    // Single Shorts mixed into feeds and results
    'ytd-rich-item-renderer:has(a[href^="/shorts/"])',
    'ytd-video-renderer:has(a[href^="/shorts/"])',
    'ytd-grid-video-renderer:has(a[href^="/shorts/"])',
    'ytd-compact-video-renderer:has(a[href^="/shorts/"])',
    'yt-lockup-view-model:has(a[href^="/shorts/"])',
    // Sidebar entry (full and collapsed)
    'ytd-guide-entry-renderer:has(a[title="Shorts"])',
    'ytd-mini-guide-entry-renderer:has(a[href^="/shorts"])',
    // Channel page tab
    'yt-tab-shape[tab-title="Shorts"]',
  ],
};
