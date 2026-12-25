// Runs features and keeps them in step with settings and page navigation.
(() => {
  const features = [];
  let settings = PT.cached();

  const run = (feature) => {
    try {
      feature(settings);
    } catch (error) {
      console.warn("[Amplify for YouTube]", error);
    }
  };

  // Applies values without caching them: used while a slider is still moving.
  PT.preview = (values) => {
    settings = { ...settings, ...values };
    features.forEach(run);
  };

  const update = (values) => {
    PT.preview(values);
    PT.cache(settings);
  };

  chrome.runtime.onMessage.addListener((message) => {
    if (message?.preview) PT.preview(message.preview);
  });

  PT.register = (feature) => {
    features.push(feature);
    run(feature);
  };

  // Adds, replaces or (with null) removes one feature's stylesheet.
  PT.style = (id, css) => {
    const elementId = `project-tube-${id}`;
    let element = document.getElementById(elementId);
    if (!css) return element?.remove();
    if (!element) {
      element = document.createElement("style");
      element.id = elementId;
      document.documentElement.append(element);
    }
    if (element.textContent !== css) element.textContent = css;
  };

  // One rule per selector, so one bad selector cannot disable the rest.
  PT.hide = (selectors) =>
    selectors.map((selector) => `${selector} { display: none !important; }`).join("\n");

  PT.load().then(update).catch((error) => console.warn("[Amplify for YouTube]", error));
  PT.onChange(update);
  document.addEventListener("yt-navigate-finish", () => features.forEach(run));
})();
