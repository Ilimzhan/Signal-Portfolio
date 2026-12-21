// Audio page: one track at a time + Canvas 2D frequency visualizer (Web Audio API)
const canvas = document.getElementById('viz'),
  ctx = canvas.getContext('2d');
const label = document.getElementById('now'),
  tracks = [...document.querySelectorAll('.track')];
let actx,
  analyser,
  data,
  current = null,
  raf = 0;
const wired = new WeakSet();
const AC = window.AudioContext || window.webkitAudioContext;

function fit() {
  const d = Math.min(devicePixelRatio, 2),
    r = canvas.getBoundingClientRect();
  canvas.width = r.width * d;
  canvas.height = r.height * d;
  idle();
}
// LED-style meter: each bar is a stack of square blocks
function meter(levels) {
  const { width: w, height: h } = canvas,
    u = Math.min(devicePixelRatio, 2);
  const seg = 10 * u,
    gap = 3 * u,
    rows = Math.floor(h / (seg + gap)),
    bw = w / levels.length;
  ctx.clearRect(0, 0, w, h);
  levels.forEach((v, i) => {
    const lit = Math.round(v * rows);
    for (let r = 0; r < lit; r++) {
      ctx.fillStyle = r === lit - 1 ? '#E2CCFF' : r > rows * 0.75 ? '#995DE8' : '#C599FF';
      ctx.fillRect(i * bw + 2 * u, h - (r + 1) * (seg + gap), bw - 5 * u, seg);
    }
  });
}
function idle() {
  meter(Array.from({ length: 48 }, (_, i) => 0.06 + 0.05 * Math.sin(i * 0.5)));
}
function draw() {
  analyser.getByteFrequencyData(data);
  const n = 48;
  meter(Array.from({ length: n }, (_, i) => data[Math.floor((i * data.length * 0.75) / n)] / 255));
  raf = requestAnimationFrame(draw);
}
tracks.forEach((t) => {
  const a = t.querySelector('audio');
  a.addEventListener('play', () => {
    tracks.forEach((o) => {
      const oa = o.querySelector('audio');
      if (oa !== a) oa.pause();
      o.classList.toggle('playing', o === t);
    });
    if (!AC) return;
    if (!actx) {
      actx = new AC();
      analyser = actx.createAnalyser();
      analyser.fftSize = 512;
      data = new Uint8Array(analyser.frequencyBinCount);
      analyser.connect(actx.destination);
    }
    if (!wired.has(a)) {
      actx.createMediaElementSource(a).connect(analyser);
      wired.add(a);
    }
    actx.resume();
    current = a;
    label.textContent = 'Now playing: ' + t.dataset.title;
    cancelAnimationFrame(raf);
    draw();
  });
  const stop = () => {
    if (current === a) {
      cancelAnimationFrame(raf);
      label.textContent = 'Paused. Press play on a track.';
      t.classList.remove('playing');
      idle();
    }
  };
  a.addEventListener('pause', stop);
  a.addEventListener('ended', stop);
});
addEventListener('resize', fit);
fit();
