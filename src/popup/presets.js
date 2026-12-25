// One-tap presets. Only one is on at a time, and turning it off puts back what
// it changed. A switch you flip yourself while a preset is on stays as you left it.
globalThis.PT = globalThis.PT || {};

PT.PRESETS = {
  focus: {
    name: "Focus",
    about: "Hides Shorts and the home feed, with a clean look.",
    values: { hideShorts: true, searchOnly: true, cleanLook: true },
  },
  study: {
    name: "Study",
    about: "No autoplay, comments or suggestions. Pins and time left on.",
    values: { autoplayOff: true, hideComments: true, hideSuggestions: true, hideEndCards: true, momentPins: true, realTimeLeft: true },
  },
  cinema: {
    name: "Cinema",
    about: "Theater mode, best quality, nothing around the video.",
    values: { theaterMode: true, hideComments: true, hideSuggestions: true, hideEndCards: true, videoQuality: "hd2160" },
  },
  cleanHome: {
    name: "Clean home",
    about: "Keeps the home feed, without Shorts, topics, posts or shelves.",
    values: { hideShorts: true, searchOnly: false, hideTopics: true, hidePosts: true, hidePlayables: true, hideSections: true },
  },
  catchUp: {
    name: "Catch up",
    about: "Plays at 1.5×, with speed keys, time left and autoplay.",
    values: { defaultSpeed: 1.5, speedKeys: true, realTimeLeft: true, autoplayOff: false },
  },
};

// The settings to save when a preset button is pressed.
PT.togglePreset = (settings, id) => {
  const changes = {};
  const active = PT.PRESETS[settings.preset];
  for (const [key, value] of Object.entries(active?.values ?? {})) {
    if (settings[key] === value && settings.presetBackup && key in settings.presetBackup) {
      changes[key] = settings.presetBackup[key];
    }
  }
  if (id === settings.preset) return { ...changes, preset: "", presetBackup: null };

  const before = { ...settings, ...changes };
  const { values } = PT.PRESETS[id];
  const backup = Object.fromEntries(Object.keys(values).map((key) => [key, before[key]]));
  return { ...changes, ...values, preset: id, presetBackup: backup };
};
