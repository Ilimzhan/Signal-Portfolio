// Shared interface: menu, reveals, cursor, hero canvas, lightbox
const $ = (s, c = document) => c.querySelector(s),
  $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

// Menu (mobile full-screen overlay)
const btn = $('.menu-btn');
function setMenu(open) {
  document.body.classList.toggle('menu-open', open);
  btn.setAttribute('aria-expanded', open);
  btn.textContent = open ? 'Close' : 'Menu';
}
btn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setMenu(false);
});
matchMedia('(min-width:861px)').addEventListener('change', () => setMenu(false));

// Reveal on scroll
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    }),
  { threshold: 0.12 },
);
$$('[data-reveal]').forEach((el, i) => {
  el.style.transitionDelay = (i % 3) * 80 + 'ms';
  io.observe(el);
});

// Cursor follower (mouse only)
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !reduce) {
  const c = document.createElement('div');
  c.className = 'cursor';
  c.setAttribute('aria-hidden', 'true');
  document.body.append(c);
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0;
  addEventListener('mousemove', (e) => {
    tx = e.clientX;
    ty = e.clientY;
    c.classList.add('on');
  });
  document.addEventListener('mouseleave', () => c.classList.remove('on'));
  document.addEventListener('mouseover', (e) => {
    const t = e.target.closest('[data-cursor]');
    c.classList.toggle('big', !!t);
    c.textContent = t ? t.dataset.cursor : '';
  });
  (function loop() {
    x += (tx - x) * 0.2;
    y += (ty - y) * 0.2;
    c.style.transform = `translate(${x}px,${y}px)`;
    requestAnimationFrame(loop);
  })();
}

// Hero canvas: drifting sound waves (Canvas 2D)
const cv = $('#hero-canvas');
if (cv) {
  const ctx = cv.getContext('2d');
  let w,
    h,
    t = 0,
    raf = 0;
  const size = () => {
    const r = cv.getBoundingClientRect(),
      d = Math.min(devicePixelRatio, 2);
    w = cv.width = r.width * d;
    h = cv.height = r.height * d;
    draw();
  };
  function draw() {
    ctx.clearRect(0, 0, w, h);
    const px = Math.max(8, Math.round(w / 90)); // one on-screen "pixel"
    for (let k = 0; k < 5; k++) {
      ctx.fillStyle = k === 2 ? '#C599FF' : '#995DE8';
      ctx.globalAlpha = k === 2 ? 0.7 : 0.16 + k * 0.03;
      for (let x = 0; x < w; x += px) {
        const y =
          h * 0.38 +
          Math.sin(x * 0.0035 + t + k * 0.6) * h * 0.07 * (1 + k * 0.35) +
          Math.sin(x * 0.012 - t * 1.4 + k) * h * 0.025;
        ctx.fillRect(x, Math.round(y / px) * px, px, px);
      }
    }
    ctx.globalAlpha = 1;
  }
  const frame = () => {
    t += 0.007;
    draw();
    raf = requestAnimationFrame(frame);
  };
  const start = () => {
    if (!reduce && !raf) raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  size();
  addEventListener('resize', size);
  start();
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
}

// Lightbox for the image gallery
const lb = $('#lightbox');
if (lb) {
  const img = $('img', lb),
    cap = $('.cap', lb);
  $$('.thumb').forEach((b) =>
    b.addEventListener('click', () => {
      img.src = b.dataset.full;
      img.alt = b.dataset.alt;
      cap.textContent = b.dataset.title;
      lb.showModal();
    }),
  );
  lb.addEventListener('click', (e) => {
    if (e.target === lb || e.target.classList.contains('box')) lb.close();
  });
  $('.close', lb).addEventListener('click', () => lb.close());
}
