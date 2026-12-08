/* Opening animation: thousands of purple particles spiral in with light trails,
   spell the name, pulse, then burst outward to reveal the site.
   Runs once per browser session (~2.8s). Skip with the button, a click or any key.
   Replay any time: type "intro" in the terminal or use Ctrl+K. Off for reduced motion. */
(() => {
  const el = document.getElementById('intro');
  if (!el) return;
  const root = document.documentElement;
  const done = () => {
    el.classList.add('is-gone');
    root.classList.remove('intro-on');
    setTimeout(() => el.remove(), 700);
  };
  let seen = false;
  try { seen = sessionStorage.getItem('introSeen') === '1'; sessionStorage.setItem('introSeen', '1'); } catch (e) {}
  if (seen || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.remove(); root.classList.remove('intro-on'); return; }

  const BG = '#0d0a1a';
  const COLORS = ['#a78bfa', '#c4b5fd', '#8b5cf6', '#e879f9', '#f0abfc', '#818cf8'];
  const cv = el.querySelector('canvas'), ctx = cv.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const W = innerWidth, H = innerHeight, small = W < 700;
  cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Render the name off-screen, fitted to the screen, and sample its pixels as targets
  const lines = small ? ['MOHAMED', 'DEWIDAR'] : ['MOHAMED DEWIDAR'];
  const off = document.createElement('canvas'); off.width = W; off.height = H;
  const o = off.getContext('2d');
  let size = 160;
  o.font = `800 ${size}px Inter, system-ui, sans-serif`;
  const widest = Math.max(...lines.map((l) => o.measureText(l).width));
  size = Math.min(size, size * (W * 0.86) / widest, H / (lines.length * 1.6));
  o.font = `800 ${size}px Inter, system-ui, sans-serif`;
  o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#fff';
  lines.forEach((l, i) => o.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * size * 1.05));
  const px = o.getImageData(0, 0, W, H).data;
  const gap = 3, targets = [];
  for (let y = 0; y < H; y += gap) for (let x = 0; x < W; x += gap) if (px[(y * W + x) * 4 + 3] > 128) targets.push([x, y]);

  const R = Math.max(W, H);
  const parts = targets.map(([tx, ty]) => {
    const a = Math.random() * Math.PI * 2, r = R * (0.55 + Math.random() * 0.6);
    return { x: W / 2 + Math.cos(a) * r, y: H / 2 + Math.sin(a) * r, tx, ty, d: Math.random() * 0.3,
      c: (Math.random() * COLORS.length) | 0, s: Math.random() < 0.15 ? 2.4 : 1.6, vx: 0, vy: 0 };
  });
  // Ambient starfield that twinkles behind everything
  const stars = Array.from({ length: small ? 140 : 320 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.4 + .3, p: Math.random() * 6, v: Math.random() * .3 + .05 }));
  const buckets = COLORS.map(() => []);
  parts.forEach((p) => buckets[p.c].push(p));

  const IN = 1450, HOLD = 700, OUT = 850, END = IN + HOLD + OUT;
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const t0 = performance.now();
  let raf, finished = false;
  const finish = () => { if (finished) return; finished = true; cancelAnimationFrame(raf); done(); };

  function frame(now) {
    const t = now - t0;
    const out = t > IN + HOLD;
    // Light trails while gathering (translucent wash), clean clears while bursting so the site shows through
    if (!out) { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(13,10,26,.28)'; ctx.fillRect(0, 0, W, H); }
    else ctx.clearRect(0, 0, W, H);

    // Stars
    const fadeStars = out ? Math.max(0, 1 - (t - IN - HOLD) / OUT) : Math.min(1, t / 400);
    ctx.fillStyle = '#c4b5fd';
    for (const s of stars) {
      s.y -= s.v; if (s.y < 0) s.y = H;
      ctx.globalAlpha = fadeStars * (.25 + .35 * Math.sin(now / 400 + s.p) ** 2);
      ctx.fillRect(s.x, s.y, s.r, s.r);
    }

    // Particles, drawn additively for a soft glow
    ctx.globalCompositeOperation = 'lighter';
    const k2 = out ? (t - IN - HOLD) / OUT : 0;
    buckets.forEach((list, ci) => {
      ctx.fillStyle = COLORS[ci];
      for (const p of list) {
        let x, y, alpha = .9;
        if (!out) {
          const k = ease(Math.min(1, Math.max(0, (t / IN - p.d) / (1 - p.d))));
          const swirl = (1 - k) * 2.6;
          const cx = p.tx + (p.x - p.tx) * (1 - k), cy = p.ty + (p.y - p.ty) * (1 - k);
          const dx = cx - W / 2, dy = cy - H / 2;
          x = W / 2 + dx * Math.cos(swirl) - dy * Math.sin(swirl);
          y = H / 2 + dx * Math.sin(swirl) + dy * Math.cos(swirl);
          if (t > IN) { x += Math.sin(now / 110 + p.ty * .7) * .7; y += Math.cos(now / 130 + p.tx * .5) * .5; }
        } else {
          if (!p.vx) {
            const dx = p.tx - W / 2, dy = p.ty - H / 2, m = Math.hypot(dx, dy) || 1;
            const sp = 9 + Math.random() * 16;
            p.vx = dx / m * sp + (Math.random() - .5) * 5; p.vy = dy / m * sp + (Math.random() - .5) * 5;
          }
          const e = ease(k2);
          x = p.tx + p.vx * e * 30; y = p.ty + p.vy * e * 30; alpha = .9 * (1 - k2);
        }
        ctx.globalAlpha = alpha;
        ctx.fillRect(x, y, p.s, p.s);
      }
    });

    // Shockwave rings when the name locks in, and again as it bursts
    ctx.globalCompositeOperation = 'source-over';
    [[IN - 80, 900], [IN + HOLD, 800]].forEach(([start, dur]) => {
      const k = (t - start) / dur;
      if (k > 0 && k < 1) {
        ctx.globalAlpha = (1 - k) * .55;
        ctx.strokeStyle = '#c4b5fd'; ctx.lineWidth = 2 * (1 - k) + .5;
        ctx.beginPath(); ctx.arc(W / 2, H / 2, ease(k) * R * .7, 0, Math.PI * 2); ctx.stroke();
      }
    });
    ctx.globalAlpha = 1;

    if (out) el.classList.add('is-fading');
    if (t < END) raf = requestAnimationFrame(frame); else finish();
  }
  ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
  raf = requestAnimationFrame(frame);
  setTimeout(finish, END + 900); // safety net (e.g. background tab)

  el.querySelector('.intro__skip').addEventListener('click', finish);
  el.addEventListener('click', finish);
  addEventListener('keydown', finish, { once: true });
})();
