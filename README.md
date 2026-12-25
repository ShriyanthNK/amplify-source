# Amplify for YouTube

Load it: open `chrome://extensions`, turn on Developer mode, click "Load unpacked", pick this folder.
Brave, Edge, Opera, Vivaldi: same steps at `brave://extensions` (or the browser's own extensions page).
Firefox: open `about:debugging#/runtime/this-firefox`, "Load Temporary Add-on", pick `manifest.json`. It stays until Firefox closes.

After changing code, click the reload icon on the extension, then reload the YouTube tab.

## Features
Presets: Focus, Study, Cinema, Clean home, Catch up.
Home: hide Shorts, videos per row, hide topics/posts/Playables/shelves, clean look, search only.
Player: speed up to 8x with S/D/R keys, volume boost to 300%, video quality, moment pins, real time left, control bar, screenshots.
Video page: theater mode, stop autoplay, mini player, original audio, hide comments/suggestions/end cards.

No accounts, no data collection, only the storage permission. It does not block ads.

All YouTube selectors are in `src/content/selectors.js`.

## Suggestions
Open an issue on GitHub.
