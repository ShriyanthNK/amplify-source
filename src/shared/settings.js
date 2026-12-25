// Settings shared by the content scripts and the popup.
globalThis.PT = globalThis.PT || {};

PT.DEFAULTS = {
  hideShorts: true,
  perRow: 0, // 0 keeps YouTube's own layout
  hideTopics: false,
  hidePosts: false,
  hidePlayables: false,
  hideSections: false,
  cleanLook: false,
  searchOnly: false,
  defaultSpeed: 1,
  speedWheel: true,
  speedKeys: true,
  volumeBoost: 100, // percent; 100 is off
  controlBar: false,
  screenshotButton: false,
  videoQuality: "", // "" leaves quality to YouTube
  theaterMode: false,
  autoplayOff: false,
  hideComments: false,
  hideSuggestions: false,
  hideEndCards: false,
  miniPlayer: false,
  originalAudio: false,
  momentPins: true,
  realTimeLeft: true,
  preset: "", // the preset that is on, if any
  presetBackup: null, // what it changed, to put back
};

const CACHE_KEY = "project-tube-settings";

// Synchronous copy of the last known settings, so the first paint is correct.
PT.cached = () => {
  try {
    return { ...PT.DEFAULTS, ...JSON.parse(localStorage.getItem(CACHE_KEY)) };
  } catch {
    return { ...PT.DEFAULTS };
  }
};

PT.cache = (settings) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(settings));
  } catch {
    // Storage blocked or full: only the no-flash shortcut is lost.
  }
};

PT.load = () => chrome.storage.sync.get(PT.DEFAULTS);

PT.save = (changes) => chrome.storage.sync.set(changes);

PT.onChange = (callback) => {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync") return;
    const values = {};
    for (const [key, { newValue }] of Object.entries(changes)) {
      values[key] = newValue ?? PT.DEFAULTS[key];
    }
    callback(values);
  });
};
