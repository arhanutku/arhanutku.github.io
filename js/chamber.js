// The hidden chamber: same wiring and same parry timing as Space Survivor 2.
(function () {
  const S = window.Sprites, $ = id => document.getElementById(id), room = $('room'), cv = $('roomcv'), g = cv.getContext('2d');
  const AFFECT = [[0, 1], [1, 2], [0, 2, 3], [1, 3]];           // CityOutskirts.createSecret()
  const TOTAL = 2.4, WINDOW = .65, DEAD = .18, HOLD = .9, RETRY = 2; // BaseBattleScreen
  const LX = [.13, .38, .62, .87], VX = [.12, .2, .88, .8], VY = [.42, .74, .42, .74], ROUNDS = 3;
  const btns = [...room.querySelectorAll('.lever')], say = $('say'), act = $('act'), wire = $('wire'), solve = $('solve'), again = $('again'), bar = $('parry'), fill = $('pfill'), force = $('force');
  let W, H, P, t = 0, last = 0, on = [0, 0, 0, 0], mode = 'puzzle', k = 1, timer = 0, lock = 0, hold = 0, result = '', wins = 0, hurt = 0, seen = false, wires = false;
  const lit = () => AFFECT.map(a => a.reduce((n, i) => n + on[i], 0) % 2 === 1);
  function size() {
    const b = room.getBoundingClientRect(); P = b.width > 900 ? 3 : 2; W = Math.ceil(b.width / P); H = Math.ceil(b.height / P); cv.width = W; cv.height = H; draw();
  }
  function text(s) { if (say.textContent !== s) say.textContent = s; }
  function pull(i) {
    if (mode !== 'puzzle') return; on[i] ^= 1; btns[i].setAttribute('aria-pressed', !!on[i]);
    const n = lit().filter(Boolean).length; text(n === 4 ? 'All four lamps are lit. The force field drops.' : `${n} of 4 lamps lit.`);
    if (n === 4) { mode = 'open'; btns.forEach(b => b.disabled = true); solve.hidden = true; setTimeout(() => { mode = 'awake'; text('The Shadow Spirit wakes up.'); act.textContent = 'Fight it'; act.hidden = false; }, 1100); }
    draw();
  }
  function round() { mode = 'parry'; timer = TOTAL; lock = hold = 0; result = ''; bar.hidden = false; act.textContent = 'Parry (Z)'; act.hidden = false; text(`Attack ${wins + 1} of ${ROUNDS}. Press Z, or tap Parry, while the bar is in the yellow.`); }
  function parry() {
    if (mode !== 'parry' || result || lock > 0) return;
    if (timer <= DEAD) { result = 'late'; hold = HOLD; text('Too close!'); }
    else if (timer <= WINDOW) { result = 'hit'; hold = HOLD; hurt = .35; wins++; text('Parry!'); }
    else { lock = RETRY; text('Too early! Locked out for two seconds, like in the game.'); }
  }
  function tick(dt) {
    t += dt; hurt = Math.max(0, hurt - dt); if (mode === 'open') k = Math.max(0, k - dt / .9);
    if (mode !== 'parry') return;
    if (result) { hold -= dt; if (hold <= 0) { if (wins >= ROUNDS) win(); else round(); } return; }
    timer -= dt; if (lock > 0) lock -= dt; if (timer <= 0) { result = 'late'; hold = HOLD; text('Hit! The Spirit tries again.'); }
    fill.style.width = Math.min(100, (1 - timer / TOTAL) * 100) + '%'; bar.dataset.z = timer <= DEAD ? 'late' : timer <= WINDOW ? 'now' : 'wait';
  }
  function win() { mode = 'won'; bar.hidden = act.hidden = true; again.hidden = false; force.hidden = false; force.classList.add('fresh'); text('Shadow Spirit defeated. You unlocked Force Pull: the button in the corner now works on this whole page.'); }
  function reset() { on = [0, 0, 0, 0]; mode = 'puzzle'; k = 1; wins = 0; btns.forEach(b => { b.disabled = false; b.setAttribute('aria-pressed', 'false'); }); again.hidden = act.hidden = bar.hidden = true; solve.hidden = false; text('0 of 4 lamps lit.'); draw(); }
  function draw() {
    if (!W) return; g.fillStyle = '#150e22'; g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 32) for (let x = 0; x < W; x += 32) if ((x + y) / 32 % 2) S.rect(g, x, y, 32, 32, '#1a122a');
    S.rect(g, 0, 0, W, 16, '#2c2140'); S.rect(g, 0, 14, W, 2, '#453463');
    const l = lit(), cx = Math.round(W / 2), sy = Math.round(H * .38), small = W < 230;
    [[.02, .1], [.9, .08], [.03, .82], [.9, .84]].forEach(([a, b]) => { S.oval(g, W * a - 14, H * b - 12, 60, 56, 'rgba(150,60,200,.10)'); S.mushroom(g, W * a, H * b); });
    if (wires) AFFECT.forEach((a, i) => a.forEach(v => S.line(g, W * VX[v], H * VY[v] - 8, W * LX[i], 34, on[v] ? 'rgba(255,214,90,.75)' : 'rgba(150,130,220,.38)')));
    LX.forEach((f, i) => S.lamp(g, W * f - 10, 14, l[i]));
    VX.forEach((f, i) => S.lever(g, W * f - 8, H * VY[i] - 12, on[i]));
    let lunge = 0; if (mode === 'parry' && !result) lunge = Math.pow(1 - timer / TOTAL, 3); if (result === 'hit') lunge = Math.max(0, hold / HOLD - .5) * .8;
    const ry = H - 44, reach = ry - sy - 62;
    if (mode !== 'won') S.spirit(g, cx, sy + lunge * Math.max(8, reach), t, mode !== 'puzzle' && mode !== 'open', hurt > 0);
    else for (let i = 0; i < 14; i++) S.oval(g, cx + Math.sin(i * 7 + t) * 26, sy + 40 - ((t * 12 + i * 9) % 70), 4, 4, `rgba(190,120,255,${.6 - ((t * 12 + i * 9) % 70) / 130})`);
    if (k > 0) S.field(g, cx, sy + 28, t, k);
    S.oval(g, cx - 34, ry - 14, 68, 58, 'rgba(255,240,210,.06)'); S.ranger(g, cx - 16, ry, 0);
    if (result === 'hit') { S.ring(g, cx, ry + 8, 22 + (HOLD - hold) * 40, `rgba(255,220,80,${hold})`); S.ring(g, cx, ry + 8, 18 + (HOLD - hold) * 30, `rgba(255,255,255,${hold})`); }
    if (result === 'late') { g.fillStyle = `rgba(210,40,40,${hold * .3})`; g.fillRect(0, 0, W, H); }
  }
  function loop(now) { const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (seen) { tick(dt); draw(); } requestAnimationFrame(loop); }
  btns.forEach((b, i) => { b.style.left = VX[i] * 100 + '%'; b.style.top = VY[i] * 100 + '%'; b.addEventListener('click', () => pull(i)); });
  act.addEventListener('pointerdown', e => { if (mode === 'parry') { e.preventDefault(); parry(); act.dataset.p = 1; } });
  act.addEventListener('click', e => { if (act.dataset.p) { delete act.dataset.p; return; } if (mode === 'awake') round(); else if (mode === 'parry') parry(); });
  addEventListener('keydown', e => { if (!seen || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; if (e.key.toLowerCase() === 'z') { if (mode === 'parry') parry(); else if (mode === 'awake') round(); } else if (mode === 'puzzle' && /^[1-4]$/.test(e.key)) pull(e.key - 1); });
  wire.addEventListener('click', () => { wires = !wires; wire.setAttribute('aria-pressed', wires); wire.textContent = wires ? 'Hide the wiring' : 'Show the wiring'; draw(); });
  solve.addEventListener('click', () => { [0, 2, 3].filter(i => !on[i]).concat(on[1] ? [1] : []).forEach((i, n) => setTimeout(() => pull(i), n * 350)); });
  again.addEventListener('click', reset);
  new IntersectionObserver(v => { seen = v[0].isIntersecting; }, { threshold: .35 }).observe(room);
  new ResizeObserver(size).observe(room); requestAnimationFrame(loop);

  // Force Pull: three rings contract and everything on screen leans toward the button.
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let busy = false;
  force.addEventListener('click', () => {
    force.classList.remove('fresh'); if (busy) return; busy = true; const f = force.getBoundingClientRect(), fx = f.left + f.width / 2, fy = f.top + f.height / 2;
    if (calm) { text('Force Pull is off because your device asks for reduced motion.'); busy = false; return; }
    for (let i = 0; i < 3; i++) { const r = document.createElement('i'); r.className = 'fring'; r.style.cssText = `left:${fx}px;top:${fy}px;animation-delay:${i * .1}s`; document.body.append(r); setTimeout(() => r.remove(), 1100); }
    const els = [...document.querySelectorAll('h2,h3,p,li,img,figure,.pullable,.spine,.cell,.sign')].filter(e => { const b = e.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight && b.width && !e.closest('#force'); });
    els.forEach(e => {
      const b = e.getBoundingClientRect(), dx = fx - b.left - b.width / 2, dy = fy - b.top - b.height / 2, s = e.classList.contains('sign') ? 0 : .55;
      if (s) e.animate([{ translate: '0 0', rotate: '0deg' }, { translate: `${dx * s}px ${dy * s}px`, rotate: `${dx > 0 ? 9 : -9}deg`, offset: .42, easing: 'cubic-bezier(.3,1.6,.5,1)' }, { translate: '0 0', rotate: '0deg' }], { duration: 1150, delay: Math.hypot(dx, dy) * .12, easing: 'cubic-bezier(.6,0,.9,.4)' });
    });
    setTimeout(() => { busy = false; }, 1500);
  });
})();
