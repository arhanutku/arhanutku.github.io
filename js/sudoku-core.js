// Unit propagation on a Sudoku, in the three strengths the essay compares.
// Candidates are 9-bit masks; bit d-1 set means digit d is still possible.
(function (root) {
  const ALL = 511, UNITS = [], KIND = [], OF = Array.from({ length: 81 }, () => []), PEERS = [];
  for (let i = 0; i < 9; i++) {
    const row = [], col = [], box = [];
    for (let j = 0; j < 9; j++) {
      row.push(i * 9 + j); col.push(j * 9 + i);
      box.push((Math.floor(i / 3) * 3 + Math.floor(j / 3)) * 9 + (i % 3) * 3 + (j % 3));
    }
    UNITS.push(row, col, box); KIND.push('row', 'column', 'box');
  }
  UNITS.forEach((u, k) => u.forEach(c => OF[c].push(k)));
  for (let c = 0; c < 81; c++) PEERS.push([...new Set(OF[c].flatMap(k => UNITS[k]))].filter(p => p !== c));
  const count = m => { let n = 0; while (m) { m &= m - 1; n++; } return n; };
  const digit = m => Math.log2(m) + 1;

  function start(puzzle) {
    const s = { cand: Array(81).fill(ALL), val: Array(81).fill(0), ok: true };
    for (let i = 0; i < 81; i++) if (+puzzle[i]) place(s, i, +puzzle[i]);
    return s;
  }
  function place(s, c, d) {
    const b = 1 << (d - 1);
    if (!(s.cand[c] & b)) s.ok = false;
    s.val[c] = d; s.cand[c] = b;
    for (const p of PEERS[c]) { s.cand[p] &= ~b; if (!s.cand[p]) s.ok = false; }
  }
  const copy = s => ({ cand: s.cand.slice(), val: s.val.slice(), ok: s.ok });

  // One forced move, or null. `enhanced` adds "each digit appears somewhere in the unit".
  function next(s, enhanced) {
    for (let c = 0; c < 81; c++)
      if (!s.val[c] && count(s.cand[c]) === 1) return { c, d: digit(s.cand[c]), why: 'cell' };
    if (enhanced) for (let k = 0; k < 27; k++) for (let d = 1; d <= 9; d++) {
      const b = 1 << (d - 1);
      if (UNITS[k].some(c => s.val[c] === d)) continue;
      const spots = UNITS[k].filter(c => !s.val[c] && s.cand[c] & b);
      if (!spots.length) { s.ok = false; return null; }
      if (spots.length === 1) return { c: spots[0], d, why: KIND[k], unit: k };
    }
    return null;
  }
  function settle(s, enhanced) { let m; while (s.ok && (m = next(s, enhanced))) place(s, m.c, m.d); return s; }

  // Failed-literal rule: suppose a digit, propagate, and strike it out if that breaks.
  function failed(s) {
    for (let c = 0; c < 81; c++) if (!s.val[c]) for (let d = 1; d <= 9; d++) {
      const b = 1 << (d - 1);
      if (!(s.cand[c] & b)) continue;
      const t = copy(s); place(t, c, d);
      if (!settle(t, true).ok) return { c, d, why: 'failed' };
    }
    return null;
  }
  function trace(puzzle, mode) { // mode: 0 basic, 1 enhanced, 2 enhanced + failed literal
    const s = start(puzzle), steps = []; let m;
    while (s.ok) {
      m = next(s, mode > 0);
      if (m) { place(s, m.c, m.d); steps.push(m); continue; }
      if (mode < 2 || !s.val.includes(0)) break;
      m = failed(s); if (!m) break;
      s.cand[m.c] &= ~(1 << (m.d - 1)); steps.push(m);
    }
    return { steps, val: s.val, ok: s.ok, left: s.val.filter(v => !v).length };
  }
  root.Sudoku = { trace, UNITS, PEERS };
})(typeof window === 'undefined' ? globalThis : window);
