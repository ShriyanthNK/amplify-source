// Saves the current video frame as a PNG. The control bar provides the button.
PT.screenshot = () => {
  const video = document.querySelector(PT.SELECTORS.player)?.querySelector("video");
  if (!video?.videoWidth) return;
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d").drawImage(video, 0, 0);
  canvas.toBlob((blob) => {
    if (!blob) return; // protected videos cannot be captured
    const name = document.title.replace(/ - YouTube$/, "").replace(/[\\/:*?"<>|]/g, "").trim();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${name || "video"} ${Math.floor(video.currentTime)}s.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }, "image/png");
};
