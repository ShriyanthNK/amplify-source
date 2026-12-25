// Popup: tabs, switches and sliders.
(async () => {
  const SAVE_DELAY = 350; // save only once a slider rests (storage.sync has write limits)

  // How a slider position reads, and what is stored for it.
  const QUALITY = ["", "medium", "large", "hd720", "hd1080", "hd1440", "hd2160"];
  const QUALITY_NAMES = ["YouTube default", "360p", "480p", "720p", "1080p", "1440p", "4K"];
  const sliders = {
    videoQuality: {
      text: (value) => QUALITY_NAMES[QUALITY.indexOf(value)],
      fromInput: (position) => QUALITY[position],
      toInput: (value) => QUALITY.indexOf(value),
    },
    perRow: {
      text: (value) => (value ? String(value) : "YouTube default"),
      fromInput: (value) => (value < 3 ? 0 : value),
      toInput: (value) => value || 2,
    },
    defaultSpeed: { text: (value) => (value === 1 ? "Normal" : `${value}×`) },
    volumeBoost: { text: (value) => (value === 100 ? "Off" : `${value}%`) },
  };

  const preview = async (values) => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    // Fails harmlessly when the active tab is not YouTube.
    if (tab) chrome.tabs.sendMessage(tab.id, { preview: values }).catch(() => {});
  };

  let pending = {};
  let timer = null;
  const flush = () => {
    clearTimeout(timer);
    if (Object.keys(pending).length) PT.save(pending);
    pending = {};
  };

  const refresh = []; // puts each control back in step with saved settings
  const settings = await PT.load();
  for (const input of document.querySelectorAll("[data-setting]")) {
    const key = input.dataset.setting;
    if (input.type === "checkbox") {
      input.checked = settings[key];
      refresh.push((next) => (input.checked = next[key]));
      input.addEventListener("change", () => PT.save({ [key]: input.checked }));
      continue;
    }
    const slider = sliders[key];
    const output = input.parentElement.querySelector("output");
    const show = (value) => {
      output.textContent = slider.text(value);
      input.setAttribute("aria-valuetext", slider.text(value));
      // Paints the red part of the track up to the handle.
      const fill = (input.value - input.min) / (input.max - input.min);
      input.style.setProperty("--fill", `${fill * 100}%`);
    };
    const set = (next) => {
      input.value = slider.toInput?.(next[key]) ?? next[key];
      show(next[key]);
    };
    set(settings);
    refresh.push(set);
    input.addEventListener("input", () => {
      const raw = Number(input.value);
      const value = slider.fromInput?.(raw) ?? raw;
      show(value);
      preview({ [key]: value });
      pending[key] = value;
      clearTimeout(timer);
      timer = setTimeout(flush, SAVE_DELAY);
    });
  }
  const group = document.querySelector(".presets");
  const showPreset = (id) => {
    for (const button of group.children) button.setAttribute("aria-pressed", button.value === id);
    document.getElementById("about").textContent =
      PT.PRESETS[id]?.about ?? "";
  };
  for (const [id, { name, about }] of Object.entries(PT.PRESETS)) {
    const button = Object.assign(document.createElement("button"), {
      type: "button", value: id, textContent: name, title: about,
    });
    button.addEventListener("click", async () => {
      flush();
      await PT.save(PT.togglePreset(await PT.load(), id));
      const next = await PT.load();
      refresh.forEach((update) => update(next));
      showPreset(next.preset);
    });
    group.append(button);
  }
  showPreset(settings.preset);

  // Closing the popup quickly must not lose the last change.
  window.addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", flush);

  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const select = (chosen) => {
    for (const tab of tabs) {
      const active = tab === chosen;
      tab.setAttribute("aria-selected", active);
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
    }
  };
  for (const tab of tabs) {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      const next = tabs[(tabs.indexOf(tab) + step + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  }
})();
