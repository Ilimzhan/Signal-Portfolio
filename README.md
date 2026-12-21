# SIGNAL: Multimedia portfolio (MMS102)
Student: Ayupov Ilimzhan (GitHub: Ilimzhan). Individual project.

## Launch
```bash
python -m http.server 8000
```
Open `http://localhost:8000` (a local server is needed for the 3D viewer's ES modules, `.glb` models, and the audio visualizer). VS Code Live Server also works.

## Pages
`index.html` — Home and Canvas 2D hero
`images.html` — Image gallery with fullscreen lightbox
`video.html` — Video showcase with playback controls
`audio.html` — Audio tracks and Canvas 2D visualizer
`3d.html` — Interactive Three.js 3D viewer (`heart.glb`, `sword.glb`)

## Interface animations
- Hero lines slide up (CSS); drifting hero waves: Canvas 2D (`js/main.js`)
- Mobile menu `clip-path` reveal, underline sweeps, hover shifts, gallery zoom: CSS
- Scroll reveals: `IntersectionObserver`; pixel cursor follower: JavaScript (`js/main.js`)
- Audio visualizer: Canvas 2D + Web Audio API (`js/audio.js`)
- 3D orbit/zoom with toggleable auto-rotate: Three.js + `OrbitControls` (`js/viewer.js`)
- Reduced motion is respected (CSS media query and JS checks).

## Dependencies
- Three.js r187 (MIT) — local copy in `libs/three` (`OrbitControls`, `GLTFLoader`), https://threejs.org
- Font: Jersey 10 (SIL OFL) — bundled in `assets/fonts` (`OFL.txt`) and loaded from Google Fonts on linked pages.

## Git & media
All source files and media assets are stored directly in this repository using relative paths. Git LFS is not required.

## Source credits
- 3D models (`heart.glb`, `sword.glb`): created and exported as `.glb` in Blender by Ayupov Ilimzhan.
- Hollow Knight characters and setting (fan art on the Images page): © Team Cherry.
- "Purple Lake" lyrics and song title (typographic poster): Wave to Earth. Used only as design material.
