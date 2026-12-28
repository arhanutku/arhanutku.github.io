// Sprites redrawn from the Java2D code in Space Survivor 2.
// Everything is rectangles and hard-edged ovals, so it stays crisp when scaled up.
(function () {
  const rgb = (r, g, b, a = 1) => `rgba(${r},${g},${b},${a})`;
  function oval(g, x, y, w, h, c) {
    g.fillStyle = c; x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let i = 0; i < h; i++) {
      const t = (i + .5) / h * 2 - 1, half = Math.round(w / 2 * Math.sqrt(1 - t * t));
      if (half > 0) g.fillRect(Math.round(x + w / 2 - half), y + i, half * 2, 1);
    }
  }
  function ring(g, cx, cy, r, c, dash = 0) {
    g.fillStyle = c; const n = Math.max(24, Math.round(r * 5));
    for (let i = 0; i < n; i++) {
      if (dash && Math.floor(i / dash) % 2) continue;
      const a = i / n * Math.PI * 2;
      g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 1, 1);
    }
  }
  function line(g, x0, y0, x1, y1, c, t = 1) {
    g.fillStyle = c; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t);
  }
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

  // Star-Ranger, front view and walking side view (32 x 32)
  const SKIN = rgb(205, 160, 110), HAIR = rgb(72, 44, 16), COAT = rgb(125, 80, 36), SHIRT = rgb(235, 235, 235),
    PANT = rgb(50, 50, 62), BOOT = rgb(40, 28, 14), BELT = rgb(75, 50, 22), EYE = rgb(38, 26, 14), EAR = rgb(178, 132, 86);
  // Side-view hair, one [x, width] per row from the crown down: follows the skull, fringe over the brow, tapered nape
  const CUT = [[15, 7], [14, 9], [13, 11], [12, 12], [12, 8], [12, 6], [12, 5], [12, 5], [12, 4], [13, 3]];
  function ranger(g, x, y, face, step = 0) {
    x = Math.round(x); y = Math.round(y);
    if (!face) {
      R(g, x + 9, y + 26, 6, 6, BOOT); R(g, x + 17, y + 26, 6, 6, BOOT);
      R(g, x + 9, y + 18, 6, 10, PANT); R(g, x + 17, y + 18, 6, 10, PANT);
      R(g, x + 7, y + 8, 5, 14, COAT); R(g, x + 20, y + 8, 5, 14, COAT);
      R(g, x + 12, y + 8, 8, 14, SHIRT); R(g, x + 7, y + 20, 18, 2, BELT); R(g, x + 20, y + 18, 3, 6, BELT);
      R(g, x + 13, y + 6, 6, 3, SKIN); oval(g, x + 9, y + 1, 14, 12, SKIN); oval(g, x + 9, y + 1, 14, 6, HAIR);
      R(g, x + 11, y + 6, 3, 2, EYE); R(g, x + 18, y + 6, 3, 2, EYE); return;
    }
    g.save(); if (face < 0) { g.translate(2 * (x + 16), 0); g.scale(-1, 1); }
    const s = Math.round(Math.sin(step) * 3), bob = Math.abs(s) > 1 ? 1 : 0;
    R(g, x + 11 - s, y + 18, 6, 9, PANT); R(g, x + 10 - s, y + 26, 7, 6, BOOT);
    y -= bob;
    R(g, x + 9 + s, y + 9, 4, 8, COAT); R(g, x + 12, y + 8, 10, 13, COAT); R(g, x + 19, y + 9, 4, 11, SHIRT); R(g, x + 12, y + 20, 10, 2, BELT);
    y += bob;
    R(g, x + 16 + s, y + 18, 6, 9, PANT); R(g, x + 16 + s, y + 26, 8, 6, BOOT);
    y -= bob;
    R(g, x + 22 - s, y + 9, 4, 9, COAT); R(g, x + 14, y + 6, 5, 3, SKIN);
    oval(g, x + 12, y + 1, 13, 11, SKIN); CUT.forEach(([hx, w], i) => R(g, x + hx, y + i, w, 1, HAIR));
    R(g, x + 17, y + 6, 2, 2, EAR); R(g, x + 21, y + 5, 2, 2, EYE);
    g.restore();
  }
  function crab(g, x, y, t = 0) {
    x = Math.round(x); y = Math.round(y); const b = rgb(210, 85, 20), c = rgb(185, 65, 10), w = Math.sin(t * 9) > 0 ? 1 : 0;
    for (let i = 0; i < 3; i++) { line(g, x + 4 + i * 2, y + 13, x + 1 + i * 2, y + 18 + (i % 2 ? w : 1 - w), b); line(g, x + 20 - i * 2, y + 13, x + 23 - i * 2, y + 18 + (i % 2 ? 1 - w : w), b); }
    oval(g, x + 3, y + 7, 18, 12, b); oval(g, x - 1, y + 7, 6, 5, c); oval(g, x + 19, y + 7, 6, 5, c);
    R(g, x + 6, y + 5, 3, 3, rgb(30, 30, 30)); R(g, x + 16, y + 5, 3, 3, rgb(30, 30, 30));
  }
  function mushroom(g, x, y) {
    x = Math.round(x); y = Math.round(y);
    oval(g, x + 4, y + 22, 24, 10, rgb(130, 40, 190, .28)); R(g, x + 12, y + 16, 8, 12, rgb(160, 140, 120)); R(g, x + 10, y + 20, 12, 3, rgb(130, 110, 90));
    oval(g, x + 4, y + 6, 24, 14, rgb(142, 30, 104)); oval(g, x + 8, y + 8, 10, 6, rgb(190, 80, 150, .7));
    oval(g, x + 7, y + 12, 5, 4, rgb(230, 210, 240, .8)); oval(g, x + 18, y + 10, 4, 4, rgb(230, 210, 240, .8)); oval(g, x + 13, y + 16, 3, 3, rgb(230, 210, 240, .8));
  }
  function lever(g, x, y, on) {
    x = Math.round(x); y = Math.round(y);
    R(g, x + 3, y + 14, 10, 10, rgb(98, 84, 66)); R(g, x + 2, y + 20, 12, 4, rgb(120, 102, 78));
    line(g, x + 7, y + 15, x + 14, on ? y + 22 : y + 6, rgb(190, 165, 115), 2);
    oval(g, x + 10, on ? y + 18 : y + 2, 9, 9, on ? rgb(230, 90, 60) : rgb(80, 210, 110));
  }
  function lamp(g, x, y, lit) {
    x = Math.round(x); y = Math.round(y);
    if (lit) { oval(g, x - 22, y - 16, 64, 60, rgb(255, 220, 80, .08)); oval(g, x - 12, y - 6, 44, 40, rgb(255, 220, 80, .2)); }
    R(g, x + 8, y, 4, 8, rgb(75, 63, 50)); oval(g, x + 2, y + 6, 16, 14, rgb(88, 76, 64));
    if (lit) { oval(g, x + 3, y + 7, 14, 12, rgb(255, 235, 110)); oval(g, x + 7, y + 10, 6, 6, rgb(255, 255, 225)); }
    else oval(g, x + 5, y + 9, 10, 8, rgb(35, 35, 45));
  }
  function field(g, cx, cy, t, k = 1) { // k fades it out when the puzzle is solved
    const p = .5 + .5 * Math.sin(t * 3.2), r = (34 + p * 4) * (2 - k), r2 = r * .72;
    oval(g, cx - r - 6, cy - r - 6, r * 2 + 12, r * 2 + 12, rgb(50, 110, 255, .16 * k));
    ring(g, cx, cy, r, rgb(120, 190, 255, k)); ring(g, cx, cy, r + 1, rgb(100, 175, 255, .6 * k)); ring(g, cx, cy, r2, rgb(80, 150, 255, .5 * k), 3);
    for (let i = 0; i < 6; i++) { const a = t * .65 + i * Math.PI / 3, b = a + Math.PI / 3; line(g, cx + Math.cos(a) * r2, cy + Math.sin(a) * r2, cx + Math.cos(b) * r2, cy + Math.sin(b) * r2, rgb(140, 205, 255, .35 * k)); }
  }
  function spirit(g, cx, y, t, awake, hurt) {
    const p = .5 + .5 * Math.sin(t * 2.4), body = hurt ? rgb(230, 200, 255) : awake ? rgb(74, 18, 160) : rgb(84, 48, 150);
    cx = Math.round(cx); y = Math.round(y + (awake ? Math.sin(t * 2) * 2 : 0));
    oval(g, cx - 36, y - 6, 72, 72, rgb(100, 20, 220, awake ? .25 + .15 * p : .12));
    R(g, cx - 10, y + 40, 8, 16, body); R(g, cx + 2, y + 40, 8, 16, body); R(g, cx - 16, y + 14, 32, 28, body);
    R(g, cx - 22, y + 16, 8, 22, body); R(g, cx + 14, y + 16, 8, 22, body); oval(g, cx - 13, y, 26, 18, body);
    const e = rgb(220, 100, 255, awake ? 1 : .5 + .3 * p); oval(g, cx - 8, y + 5, 6, 6, e); oval(g, cx + 2, y + 5, 6, 6, e);
    if (awake) { const w = rgb(160, 60, 255, .5 * p); oval(g, cx - 32, y + 28, 9, 9, w); oval(g, cx + 24, y + 20, 7, 7, w); oval(g, cx - 20, y + 52, 6, 6, w); }
  }
  window.Sprites = { oval, ring, line, rect: R, ranger, crab, mushroom, lever, lamp, field, spirit };
})();
