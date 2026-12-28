// Screens viewer, bookshelf binary search, and the Sudoku board.
{
  const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Space Survivor 2 screens
  const shots = {
    chase: ['img/chase.webp', 'The Spider Snail’s last stand. Beat its health bar and the turn-based fight turns into a three-lane chase in fake 3D. Captured from the game itself.', 'Three-lane corridor with a spider-like boss at the far end throwing webs at the player'],
    spirit: ['img/spirit.webp', 'Shadow Spirit, 250 HP. In Spirit Mode it shrugs off the blaster and lightsaber, and only Force attacks land.', 'Battle screen with the player facing a glowing purple spirit'],
    beach: ['img/beach.webp', 'The crash site. Every location is a 3 by 3 grid of zones, and walking off an edge loads the neighbour.', 'Top-down beach with the player, two crabs and a wrecked ship'],
    cave: ['img/cave.webp', 'Mushroom Cave. Darkness covers the zone, and anything that glows cuts a hole in it. The orange wedge is a bat’s field of view.', 'Dark cave lit by circles around mushrooms and the player'],
    outskirts: ['img/outskirts.webp', 'City Outskirts. The Enforcer patrols the road. The cracked wall on the left breaks if you Force Push it, and leads to the hidden chamber above.', 'Grassy outskirts with trees, a road, an armoured enemy and a cracked wall']
  };
  const im = $('shot'), cap = $('shotcap'), tabs = [...document.querySelectorAll('[data-shot]')];
  const show = k => { const s = shots[k]; im.src = k === 'chase' && calm ? 'img/chase-still.webp' : s[0]; im.alt = s[2]; cap.textContent = s[1]; tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.shot === k)); };
  tabs.forEach(b => b.addEventListener('click', () => show(b.dataset.shot))); if (calm) show('chase');

  // ---- Bookshelf: lowerBound / upperBound from Library-App
  const BOOKS = [['1984', 'George Orwell'], ['A Brief History of Time', 'Stephen Hawking'], ['Bob', 'Rebecca Stead'], ['Chemistry 12', 'Frank Jenkins'], ['Cosmos', 'Carl Sagan'], ['Hamlet', 'William Shakespeare'], ['Julius Caesar', 'William Shakespeare'], ['MaddAddam', 'Margaret Atwood'], ['Othello', 'William Shakespeare'], ['Pride and Prejudice', 'Jane Austen'], ['The Catcher in the Rye', 'J.D. Salinger'], ['The Great Gatsby', 'F. Scott Fitzgerald'], ['To Kill a Mockingbird', 'Harper Lee'], ['Animal Farm', 'George Orwell'], ['Sense and Sensibility', 'Jane Austen'], ['Emma', 'Jane Austen'], ['Macbeth', 'William Shakespeare'], ['Twelfth Night', 'William Shakespeare'], ['Go Set a Watchman', 'Harper Lee'], ['The Handmaid\'s Tale', 'Margaret Atwood'], ['Nine Stories', 'J.D. Salinger'], ['Pale Blue Dot', 'Carl Sagan']]
    .map(([t, a], i) => ({ t, a, i, k: a.toLowerCase() })).sort((x, y) => x.k < y.k ? -1 : x.k > y.k ? 1 : x.i - y.i);
  const authors = [...new Set(BOOKS.map(b => b.a))], hue = ['#4a2fbd', '#1e5ac8', '#d2551a', '#2b1c63', '#7a5fe0', '#8e1e68', '#2f8fbf', '#5b3fd6', '#b8431a', '#16408f', '#a44fc4'];
  const shelf = $('shelf'), pick = $('author'), out = $('shelfsay');
  shelf.innerHTML = BOOKS.map((b, i) => `<div class="spine" style="--c:${hue[authors.indexOf(b.a)]};--h:${74 + (b.t.length * 13 + i * 7) % 26}%"><span></span></div>`).join('');
  const sp = [...shelf.children]; sp.forEach((e, i) => { e.firstChild.textContent = BOOKS[i].t; e.title = `${BOOKS[i].t}, ${BOOKS[i].a}`; });
  authors.forEach(a => pick.add(new Option(a, a))); pick.value = 'Margaret Atwood';
  let run = 0; const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
  async function search() {
    const id = ++run, target = pick.value.toLowerCase(); let looks = 0;
    sp.forEach(e => e.className = 'spine');
    async function bound(upper) {
      let lo = 0, hi = BOOKS.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1; looks++;
        sp.forEach((e, i) => { e.classList.toggle('out', i < lo || i >= hi); e.classList.toggle('mid', i === mid); });
        const right = upper ? BOOKS[mid].k <= target : BOOKS[mid].k < target;
        out.textContent = `Look ${looks}: “${BOOKS[mid].t}” is by ${BOOKS[mid].a}. ${right ? 'Go right.' : 'Go left.'}`;
        await wait(780); if (id !== run) return -1;
        if (right) lo = mid + 1; else hi = mid;
      }
      return lo;
    }
    const a = await bound(false); if (id !== run) return; const b = await bound(true); if (id !== run) return;
    sp.forEach((e, i) => { e.className = 'spine ' + (i >= a && i < b ? 'hit' : 'out'); });
    out.textContent = `${pick.value}: ${BOOKS.slice(a, b).map(x => x.t).join(', ')}. ${looks} looks to find where the author starts and ends.`;
  }
  $('find').addEventListener('click', search); pick.addEventListener('change', search);

  // ---- Sudoku
  const PUZ = '000000012008030000000000040120500000000004700060000000507000300000620000000100000';
  const RUNS = [0, 1, 2].map(m => window.Sudoku.trace(PUZ, m)), EMPTY = [...PUZ].filter(c => c === '0').length;
  const board = $('board'), ssay = $('sudokusay'), modes = [...document.querySelectorAll('[data-mode]')]; let mode = 0, at = 0, timer;
  board.innerHTML = [...PUZ].map((c, i) => `<div class="cell${c !== '0' ? ' given' : ''}">${c !== '0' ? c : ''}</div>`).join(''); const cells = [...board.children];
  modes.forEach((b, m) => { const n = EMPTY - RUNS[m].left; b.querySelector('b').textContent = `${n} of ${EMPTY}`; b.querySelector('i').style.width = n / EMPTY * 100 + '%'; b.addEventListener('click', () => { mode = m; reset(); play(); }); });
  function mark() { modes.forEach((b, m) => b.setAttribute('aria-pressed', m === mode)); }
  function reset() { clearInterval(timer); at = 0; cells.forEach((e, i) => { e.className = 'cell' + (PUZ[i] !== '0' ? ' given' : ''); e.textContent = PUZ[i] !== '0' ? PUZ[i] : ''; }); mark(); }
  const where = c => `row ${Math.floor(c / 9) + 1}, column ${c % 9 + 1}`;
  function one(quiet) {
    const r = RUNS[mode]; cells.forEach(e => e.classList.remove('new', 'why', 'no'));
    if (at >= r.steps.length) {
      clearInterval(timer); ssay.textContent = !r.left ? 'Solved. Every digit was forced, and nothing was guessed.' : at === 0 ? 'Stuck before the first move. No empty cell is down to a single digit, so this encoding has nothing to go on.' : `Stuck after ${at} cells. No single rule forces the next digit.`; return false;
    }
    const s = r.steps[at++], e = cells[s.c];
    if (s.why === 'failed') { e.classList.add('no'); ssay.textContent = `Suppose ${where(s.c)} is ${s.d}. That leads to a contradiction, so cross out ${s.d}.`; }
    else { e.textContent = s.d; e.classList.add('new', 'done'); if (s.unit !== undefined && !quiet) window.Sudoku.UNITS[s.unit].forEach(c => cells[c].classList.add('why')); ssay.textContent = s.why === 'cell' ? `${s.d} is the only digit left for ${where(s.c)}.` : `${s.d} fits nowhere else in its ${s.why}, so it goes in ${where(s.c)}.`; }
    return true;
  }
  function play() { clearInterval(timer); if (calm) { while (one(true)); return; } if (one()) timer = setInterval(() => one(), 260); }
  $('sstep').addEventListener('click', () => { clearInterval(timer); one(); }); $('sreset').addEventListener('click', () => { reset(); ssay.textContent = 'Pick a rule set to watch how far it gets.'; }); mark();
}
