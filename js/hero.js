// The beach: a dithered, parallax pixel scene you can walk through.
(function () {
  const S = window.Sprites, stage = document.getElementById('beach'), cv = document.getElementById('scene'), g = cv.getContext('2d');
  const signs = [...stage.querySelectorAll('.sign')], go = document.getElementById('go'), hint = document.getElementById('hint'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(hover: none), (pointer: coarse)').matches;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  const SKY = [[26, 18, 66], [40, 28, 104], [58, 42, 146], [84, 66, 186], [120, 100, 216], [162, 140, 232], [206, 176, 236], [240, 204, 220], [250, 224, 190]];
  go.textContent = touch ? 'Take a look' : 'Take a look (Z)';
  let W, H, P, ground, sky, far, near, WORLD, x = 0, cam = 0, face = 0, step = 0, dir = 0, target = null, walked = 0, t = 0, last = 0, seen = true;
  const make = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  function dither(c, y0, y1, stops) {
    const q = c.getContext('2d'), w = c.width, im = q.getImageData(0, y0, w, y1 - y0), d = im.data;
    for (let y = 0; y < y1 - y0; y++) {
      const f = y / (y1 - y0) * (stops.length - 1), i = Math.floor(f), k = f - i;
      for (let px = 0; px < w; px++) {
        const s = stops[Math.min(stops.length - 1, k > BAYER[(y % 4) * 4 + px % 4] ? i + 1 : i)], o = (y * w + px) * 4;
        d[o] = s[0]; d[o + 1] = s[1]; d[o + 2] = s[2]; d[o + 3] = 255;
      }
    }
    q.putImageData(im, 0, y0);
  }
  function stacks(w, seed, base, lo, hi, col, edge) { // sea stacks with a lit left edge
    const c = make(w, H), q = c.getContext('2d'), r = rnd(seed); let px = -10;
    while (px < w) {
      const sw = 14 + r() * 46, sh = lo + r() * (hi - lo), gap = 12 + r() * 74;
      for (let y = 0; y < sh; y++) {
        const k = y / sh, ww = sw * (.62 + .38 * k) + Math.sin(y * .5 + px) * 1.6, ox = px + (sw - ww) / 2;
        S.rect(q, Math.round(ox), Math.round(base - sh + y), Math.round(ww), 1, col);
        S.rect(q, Math.round(ox), Math.round(base - sh + y), Math.max(1, Math.round(ww * .16)), 1, edge);
      }
      px += sw + gap;
    }
    return c;
  }
  function ship(q, ox, oy) { // the crashed freighter from the opening of the game
    const hull = '#3b2f63', lit = '#6d5aa8', dark = '#211642';
    for (let i = 0; i < 118; i++) {
      const top = Math.round(oy - 8 - i * .36 - (i > 44 && i < 78 ? 9 : 0)), th = Math.round(15 + Math.sin(i / 118 * Math.PI) * 17);
      S.rect(q, ox + i, top, 1, th, hull); S.rect(q, ox + i, top, 1, 3, lit); S.rect(q, ox + i, top + th - 5, 1, 5, dark);
      if (i % 17 === 5) S.rect(q, ox + i, top + 3, 1, th - 8, dark);
    }
    for (let i = 0; i < 3; i++) S.rect(q, ox + 52 + i * 8, oy - 31 - i * 3, 5, 3, i === 1 ? '#f6dfae' : dark);
    for (let i = 0; i < 26; i++) S.rect(q, ox + 82 + i, oy - 54 - i, 5, 20, i % 2 ? hull : dark);
    S.oval(q, ox + 6, oy - 22, 17, 17, dark); S.oval(q, ox + 9, oy - 19, 11, 11, '#120a2a');
    S.oval(q, ox - 16, oy + 1, 152, 12, 'rgba(120,84,60,.55)');
    for (let i = 0; i < 96; i++) { const h = Math.round(Math.sin(i / 96 * Math.PI) * (13 + i * .17)); S.rect(q, ox + 38 + i, oy + 7 - h, 1, h, '#d8b684'); S.rect(q, ox + 38 + i, oy + 7 - h, 1, 2, '#f7e8b8'); }
  }
  function cave(q, ox, oy) {
    for (let i = 0; i < 150; i++) {
      const h = Math.sin(Math.min(1, i / 96) * Math.PI / 2) * 118 + Math.sin(i * .4) * 3;
      S.rect(q, ox + i, Math.round(oy - h), 1, Math.ceil(h) + 4, '#2a1d50'); S.rect(q, ox + i, Math.round(oy - h), 1, 3, '#6d5aa8');
      if (i % 11 === 3) S.rect(q, ox + i, Math.round(oy - h * .8), 2, Math.round(h * .3), '#20153f');
    }
    S.oval(q, ox + 54, oy - 58, 56, 84, '#0d0719'); S.oval(q, ox + 60, oy - 50, 44, 74, '#170b2b');
    S.mushroom(q, ox + 34, oy - 22); S.mushroom(q, ox + 104, oy - 22);
  }
  function build() {
    const b = stage.getBoundingClientRect(); P = b.width > 1500 ? 4 : b.width > 640 ? 3 : 2;
    W = Math.ceil(b.width / P); H = Math.ceil(b.height / P); cv.width = W; cv.height = H; g.imageSmoothingEnabled = false;
    WORLD = Math.max(W * 1.6, 1120); ground = H - Math.round(Math.min(P === 2 ? 58 : 46, H * .19));
    const hz = ground - Math.round(H * .11);
    sky = make(W, H); dither(sky, 0, hz, SKY);
    const q = sky.getContext('2d'), r = rnd(77);
    for (let i = 0; i < 90; i++) { const a = Math.floor(r() * W), b = Math.floor(r() * hz * .4), c = r() > .6 ? '#fff' : '#a99be8'; if ((W > 330 && a > W * .68) || b < H * (W > 330 ? .1 : .03)) S.rect(q, a, b, 1, 1, c); }
    const sr = Math.round(Math.min(W * .1, H * .13)), sx = Math.round(W * .72);
    S.oval(q, sx - sr - 5, hz - sr * 1.9 - 5, sr * 2 + 10, sr * 2 + 10, 'rgba(255,240,205,.3)'); S.oval(q, sx - sr, hz - sr * 1.9, sr * 2, sr * 2, '#fff4d2');
    const s2 = Math.round(sr * .46); S.oval(q, sx + sr * 1.9, hz - sr * 2.7, s2 * 2, s2 * 2, '#ffc2d8');
    dither(sky, hz, ground + 2, [[92, 110, 220], [48, 92, 206], [30, 90, 200], [26, 70, 170]]);
    for (let i = 0; i < 40; i++) { const y = hz + 1 + Math.floor(r() * (ground - hz)); S.rect(q, sx - sr + Math.floor(r() * sr * 2), y, 3 + Math.floor(r() * 8), 1, 'rgba(255,240,205,.75)'); }
    far = stacks(Math.ceil(WORLD * .3 + W), 21, hz + 1, H * .07, H * .2, '#8574cf', '#a797e2');
    near = stacks(Math.ceil(WORLD * .55 + W), 9, hz + Math.round((ground - hz) * .5), H * .06, H * .25, '#4a3795', '#7663c4');
    const land = make(WORLD, H), l = land.getContext('2d');
    dither(land, ground, H, [[240, 220, 160], [232, 204, 146], [206, 170, 126], [160, 122, 112]]);
    for (let i = 0; i < WORLD; i++) { const e = Math.round(Math.sin(i * .05) * 1.5 + Math.sin(i * .013) * 2); S.rect(l, i, ground - 3 + e, 1, 6, '#f7e8b8'); }
    for (let i = 0; i < WORLD / 9; i++) S.rect(l, Math.floor(r() * WORLD), ground + 6 + Math.floor(r() * (H - ground)), 2, 1, 'rgba(120,84,60,.5)');
    ship(l, Math.round(WORLD * .13) + 60, ground + 5); cave(l, WORLD - 150, ground + 6); build.land = land;
    x = x || (W < 330 ? Math.round(WORLD * .13) + 34 : Math.min(W * .5, 80));
    signs.forEach((s, i) => { s.wx = Math.round(WORLD * .13 + 215 + i * (WORLD * .87 - 330) / (signs.length - 1)); });
    draw();
  }
  function draw() {
    cam = Math.max(0, Math.min(WORLD - W, x - W * .42)); const c = Math.round(cam);
    g.drawImage(sky, 0, 0); g.drawImage(far, -Math.round(cam * .3), 0); g.drawImage(near, -Math.round(cam * .55), 0); g.drawImage(build.land, -c, 0);
    [[.33, 24, 0], [.52, 34, 2], [.72, 20, 4]].forEach(([f, a, o]) => S.crab(g, WORLD * f + Math.sin(t * .5 + o) * a - c, ground + 12 + o, calm ? 0 : t));
    const sy = ground - 20;
    S.oval(g, x - c - 11, sy + 28, 22, 6, 'rgba(70,40,60,.35)'); S.ranger(g, x - c - 16, sy, face, step);
    if (!hint.hidden) { const b = hint.offsetWidth / 2 + 10, hx = Math.max(b, Math.min(W * P - b, (x - c) * P)); hint.style.transform = `translate(${hx}px, ${(sy - 5) * P}px) translate(-50%,-100%)`; hint.style.setProperty('--tip', `${(x - c) * P - hx}px`); }
    let nearSign = null;
    signs.forEach(s => {
      const px = s.wx - c; S.rect(g, px - 1, ground - 24, 3, 30, '#4b2f22'); S.rect(g, px - 1, ground - 24, 1, 30, '#7a5236');
      s.style.transform = `translate(${px * P}px, ${(ground - 24) * P}px) translate(-50%,-100%)`;
      s.classList.toggle('off', px < -40 || px > W + 40);
      if (Math.abs(s.wx - x) < 20) nearSign = s;
    });
    signs.forEach(s => s.classList.toggle('near', s === nearSign));
    go.hidden = !nearSign; if (nearSign && go.dataset.to !== nearSign.hash) { go.dataset.to = nearSign.hash; go.setAttribute('aria-label', `Go to: ${nearSign.textContent}`); }
    if (nearSign) { const b = go.offsetWidth / 2 + 10; go.style.transform = `translate(${Math.max(b, Math.min(W * P - b, (nearSign.wx - c) * P))}px, ${(ground - 24) * P - nearSign.offsetHeight - 8}px) translate(-50%,-100%)`; }
  }
  function loop(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; t += dt;
    if (seen) {
      let d = dir; if (!d && target !== null) { d = Math.sign(target - x); if (Math.abs(target - x) < 3) { target = null; d = 0; } }
      if (d) { x = Math.max(12, Math.min(WORLD - 60, x + d * 112 * dt)); face = d; step += dt * 11; if (!hint.hidden && (walked += dt) > .7) hint.hidden = true; } else { step = 0; }
      if (!calm || d || loop.d) draw(); loop.d = d;
    }
    requestAnimationFrame(loop);
  }
  const typing = e => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey;
  const top = () => scrollY < stage.offsetHeight * .55;
  addEventListener('keydown', e => {
    if (typing(e) || !top()) return; const k = e.key.toLowerCase();
    if (k === 'arrowright' || k === 'd') { dir = 1; target = null; e.preventDefault(); } else if (k === 'arrowleft' || k === 'a') { dir = -1; target = null; e.preventDefault(); }
    else if (k === 'z' && !go.hidden) go.click();
  });
  addEventListener('keyup', e => { if (/^(arrow(left|right)|a|d)$/i.test(e.key)) dir = 0; });
  addEventListener('blur', () => { dir = 0; });
  cv.addEventListener('click', e => { target = Math.max(12, Math.min(WORLD - 60, cam + e.offsetX / P)); });
  stage.querySelectorAll('[data-walk]').forEach(b => {
    const on = e => { e.preventDefault(); dir = +b.dataset.walk; target = null; }, off = () => { dir = 0; };
    b.addEventListener('pointerdown', on); ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => b.addEventListener(n, off));
    b.addEventListener('click', e => { if (!e.detail) target = Math.max(12, Math.min(WORLD - 60, x + b.dataset.walk * 90)); });
  });
  go.addEventListener('click', () => { document.querySelector(go.dataset.to)?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); });
  let rs; new ResizeObserver(() => { clearTimeout(rs); rs = setTimeout(() => { const b = stage.getBoundingClientRect(); if (Math.ceil(b.width / P) !== W || Math.ceil(b.height / P) !== H) build(); }, 100); }).observe(stage);
  new IntersectionObserver(v => { seen = v[0].isIntersecting; }).observe(stage);
  build(); requestAnimationFrame(loop);
})();
