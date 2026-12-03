// Letterfall rules: letters rain down seven columns. Catch them into the
// tray, spell a word of 3+ letters, submit it before the letters hit the
// floor. Rare letters pay more, red bomb letters pay double, streaks build
// a combo multiplier, and every 5 valid words the rain falls faster.


const COLS = 7;
const TRAY_SLOTS = 7;
const ROUND_SECONDS = 90;
const FLOOR_Y = 520;
const TOP_Y = 74;
const TILE = 64;
const PLAY_LEFT = 60;
const PLAY_RIGHT = 900;
const COL_W = (PLAY_RIGHT - PLAY_LEFT) / COLS;

// Letter values by rarity, Scrabble-style.
const VALUES = {
  A: 1, E: 1, I: 1, O: 1, N: 1, R: 1, T: 1, L: 1, S: 1, U: 1,
  D: 2, G: 2,
  B: 3, C: 3, M: 3, P: 3,
  F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5,
  J: 8, X: 8,
  Q: 10, Z: 10,
};

// Weighted draw bag: vowels heaviest so words stay spellable.
const BAG =
  'AAAAAAAAEEEEEEIIIIOOOOUUUU' +
  'NNNRRRTTTLLLSSSDDGG' +
  'BBCCMMPPFHHVWWY' +
  'KJXQZ';

const BOMB_CHANCE = 0.06;

function letterValue(ch, bomb) {
  return (VALUES[ch] || 1) * (bomb ? 2 : 1);
}

/** Small deterministic RNG (mulberry32) so ?seed= replays the same rain. */
function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function columnCenter(col) {
  return PLAY_LEFT + col * COL_W + COL_W / 2;
}

function createGame(seed) {
  return {
    mode: 'title', // title | playing | paused | over
    seed,
    rng: makeRng(seed),
    timeLeft: ROUND_SECONDS,
    score: 0,
    level: 1,
    combo: 0,
    wordsFound: 0,
    foundWords: [],
    bestWord: null, // { word, score }
    letters: [], // { id, ch, col, x, y, speed, bomb, value, wobble, phase }
    tray: [], // { ch, value, bomb }
    spawnTimer: 0.6,
    nextId: 1,
    popups: [], // { x, y, text, color, age, ttl }
    shakeT: 0,
    banner: null, // { text, age, ttl }
    floorFlashT: 0,
    lastTickSecond: -1,
    muted: false,
    selectedCol: 3,
  };
}

function resetGame(g) {
  const fresh = createGame(g.seed);
  fresh.mode = 'playing';
  Object.assign(g, fresh);
}

function startGame(g) {
  resetGame(g);
}

function spawnInterval(g) {
  return Math.max(0.35, 0.95 * Math.pow(0.92, g.level - 1));
}

function fallSpeed(g) {
  return (55 + (g.level - 1) * 9 + g.rng() * 25) * 1;
}

function spawnLetter(g, ch = null, col = null) {
  const letter = ch || BAG[Math.floor(g.rng() * BAG.length)];
  let column = col;
  if (column === null || column === undefined) {
    column = Math.floor(g.rng() * COLS);
    // Do not stack a new letter on top of a crowded column.
    for (let tries = 0; tries < 3; tries++) {
      const top = g.letters
        .filter((l) => l.col === column)
        .reduce((min, l) => Math.min(min, l.y), Infinity);
      if (top > 150) break;
      column = Math.floor(g.rng() * COLS);
    }
  }
  const bomb = ch === null && g.rng() < BOMB_CHANCE;
  const speed = fallSpeed(g) * (bomb ? 1.6 : 1);
  const item = {
    id: g.nextId++,
    ch: letter,
    col: column,
    x: columnCenter(column),
    y: TOP_Y - TILE / 2,
    speed,
    bomb,
    value: letterValue(letter, bomb),
    phase: g.rng() * Math.PI * 2,
  };
  g.letters.push(item);
  return item;
}

function trayWord(g) {
  return g.tray.map((t) => t.ch).join('');
}

function trayIsWord(g) {
  return isWord(trayWord(g));
}

function comboMult(g) {
  return Math.min(2, 1 + 0.1 * Math.max(0, g.combo - 1));
}

function wordScore(g) {
  const letters = g.tray;
  const base = letters.reduce((sum, t) => sum + t.value, 0);
  const lenBonus = 1 + 0.25 * Math.max(0, letters.length - 3);
  return Math.max(1, Math.round(base * lenBonus * comboMult(g)));
}

function catchLetter(g, id) {
  const i = g.letters.findIndex((l) => l.id === id);
  if (i < 0) return false;
  if (g.tray.length >= TRAY_SLOTS) {
    sfx.full();
    return false;
  }
  const [item] = g.letters.splice(i, 1);
  g.tray.push({ ch: item.ch, value: item.value, bomb: item.bomb });
  sfx.catch();
  return true;
}

/** Click a point: catch the falling letter whose tile holds it. */
function catchAt(g, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const l of g.letters) {
    const dx = Math.abs(x - l.x);
    const dy = Math.abs(y - l.y);
    if (dx <= TILE / 2 + 6 && dy <= TILE / 2 + 6) {
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = l;
      }
    }
  }
  return best ? catchLetter(g, best.id) : false;
}

/** Keyboard catch: take the lowest falling letter in a column. */
function catchInColumn(g, col) {
  let lowest = null;
  for (const l of g.letters) {
    if (l.col !== col) continue;
    if (!lowest || l.y > lowest.y) lowest = l;
  }
  return lowest ? catchLetter(g, lowest.id) : false;
}

function submitWord(g) {
  if (g.tray.length === 0) return 'empty';
  const word = trayWord(g);
  if (!isWord(word)) {
    g.score = Math.max(0, g.score - 10);
    g.combo = 0;
    g.shakeT = 0.35;
    sfx.invalid();
    return 'invalid';
  }
  const pts = wordScore(g);
  g.score += pts;
  g.combo += 1;
  g.wordsFound += 1;
  g.foundWords.push(word);
  if (!g.bestWord || pts > g.bestWord.score) g.bestWord = { word, score: pts };
  g.popups.push({
    x: 480, y: 452,
    text: `+${pts}  ${word}`,
    color: '#7CFC9A',
    age: 0, ttl: 1.4,
  });
  sfx.valid(g.combo);
  const newLevel = Math.floor(g.wordsFound / 5) + 1;
  if (newLevel > g.level) {
    g.level = newLevel;
    g.banner = { text: `LEVEL ${newLevel} — the rain falls faster!`, age: 0, ttl: 1.6 };
    sfx.levelUp();
  }
  g.tray = [];
  return 'valid';
}

function discardTray(g) {
  if (g.tray.length === 0) return;
  g.tray = [];
}

function togglePause(g) {
  if (g.mode === 'playing') g.mode = 'paused';
  else if (g.mode === 'paused') g.mode = 'playing';
}

function update(g, dt) {
  dt = Math.min(dt, 0.05);
  for (const p of g.popups) p.age += dt;
  g.popups = g.popups.filter((p) => p.age < p.ttl);
  if (g.shakeT > 0) g.shakeT -= dt;
  if (g.floorFlashT > 0) g.floorFlashT -= dt;
  if (g.banner) {
    g.banner.age += dt;
    if (g.banner.age > g.banner.ttl) g.banner = null;
  }
  if (g.mode !== 'playing') return;

  g.timeLeft -= dt;
  const sec = Math.ceil(g.timeLeft);
  if (g.timeLeft <= 10 && sec !== g.lastTickSecond && g.timeLeft > 0) {
    g.lastTickSecond = sec;
    sfx.tick();
  }
  if (g.timeLeft <= 0) {
    g.timeLeft = 0;
    g.mode = 'over';
    sfx.gameOver();
    return;
  }

  g.spawnTimer -= dt;
  if (g.spawnTimer <= 0) {
    spawnLetter(g);
    g.spawnTimer = spawnInterval(g) * (0.85 + g.rng() * 0.3);
  }

  // Letters fall; a wobble keeps them lively. One that reaches the floor
  // is lost and breaks the combo.
  const lost = [];
  for (const l of g.letters) {
    l.y += l.speed * dt;
    l.phase += dt * 2;
    if (l.y >= FLOOR_Y) lost.push(l);
  }
  if (lost.length > 0) {
    g.letters = g.letters.filter((l) => l.y < FLOOR_Y);
    if (g.combo > 0) g.combo = 0;
    g.floorFlashT = 0.25;
    sfx.drop();
  }
}
