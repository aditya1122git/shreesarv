# Hero story source

The homepage plays pre-rendered, silent 40-second H.264 videos. Three.js and Playwright are development-only; the public site does not load the 3D renderer.

- `npm run preview:hero`: render representative desktop/mobile JPEG frames into the OS temporary directory.
- `npm run render:hero`: render both MP4s and their opening posters into `public/hero-video`.
- `node scripts/check-hero-story.mjs`: check playback, responsive layouts, fallback states, and service coverage against a temporary local Vite server.
- `python scripts/hero-story/check-video.py`: verify duration, dimensions, frame rate, loop boundary, and full decoding (requires OpenCV and NumPy).

The renderer uses locally installed Chrome/Edge (or `CHROME_PATH`) and FFmpeg from Python's `imageio-ffmpeg` package (or `FFMPEG_PATH`). It loads Poppins and FontAwesome from development dependencies and service imagery from `public/services`; it makes no external asset requests.

The hero uses only the eight original white/orange cards selected by the user, stored unchanged in `public/hero-video/cards`. `reel-data.js` maps them to the service catalogue in `src/data/services.js`; the full website catalogue is not reduced. After changing the reel inputs, regenerate both videos.

Each card is a subdivided, curved 3D surface on a vertical rolling strip, with a solid navy back. The front card briefly holds for reading before the reel rotates; neighboring cards curve above and below it. A perspective blueprint grid and flowing blue/orange ribbon remain behind the reel. The deterministic timeline uses seconds, never wall-clock timing: opening 0–3, eight cards 3–35, closing/loop return 35–40.

Desktop: 1920×1080; portrait: 720×1280. Both are 30 FPS / 1,200 frames. Complete encodes replace their target atomically; interrupted `.partial.mp4` files must not be used on the site.
