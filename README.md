# SIGNAL: Multimedia portfolio (MMS102)
Student: [Full name] (GitHub: [username]). Individual project.

## Launch
```
python -m http.server 8000
```
Open http://localhost:8000 (a local server is needed for the 3D viewer's ES modules and the audio visualizer).

## Pages
index, images, video, audio, 3d (all separate HTML files).

## Interface animations
- Hero lines slide up; hero waves: Canvas 2D (js/main.js)
- Menu overlay clip-path reveal, link underline sweeps, hover shifts: CSS
- Scroll reveals: IntersectionObserver; cursor follower: JavaScript
- Audio visualizer: Canvas 2D + Web Audio API (js/audio.js)
- Reduced motion is respected (CSS media query and JS checks).

## Dependencies and credits
- Three.js r187 (MIT), local copy in libs/three, https://threejs.org
- Font: Jersey 10 (SIL OFL), loaded from Google Fonts and also bundled in assets/fonts as an offline fallback.
- Placeholder media in assets/ are generated; replace with your own work.

## Replacing placeholders
Swap files in assets/ and edit the [bracketed] text in each page. For real 3D models put .glb files in assets/models and set data-model="assets/models/name.glb" on a chip in 3d.html.
## Git LFS
`git lfs track "*.mp4" "*.wav" "*.glb"` then `git lfs pull` after cloning.

## Source credits
- Hollow Knight characters and setting (fan art on the Images page): (c) Team Cherry.
- "Purple Lake" lyrics and song title (typographic poster): Wave to Earth. Used only as design material.
