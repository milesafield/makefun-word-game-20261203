// Letterfall entry point: canvas setup, input, the game loop, screenshot
// presets (?shot=start|play|word|end) and a small debug hook the playtest
// uses (window.__letterfall). No network, no libraries, works from file://.


const params = new URLSearchParams(location.search);
const seedParam = Number.parseInt(params.get('seed') || '', 10);
const seed = Number.isFinite(seedParam) ? seedParam : (Date.now() % 2147483647);

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

const g = createGame(seed);
g.selectedCol = 3;

function toGameCoords(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * W,
    y: ((e.clientY - r.top) / r.height) * H,
  };
}

function inBtn(p, b) {
  return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
}

canvas.addEventListener('click', (e) => {
  sfx.unlock();
  const p = toGameCoords(e);
  if (g.mode === 'title') {
    startGame(g);
    return;
  }
  if (g.mode !== 'playing') return;
  if (inBtn(p, SUBMIT_BTN)) {
    submitWord(g);
    return;
  }
  if (inBtn(p, CLEAR_BTN)) {
    discardTray(g);
    return;
  }
  catchAt(g, p.x, p.y);
});

window.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'Space', 'Enter'].includes(e.code)) e.preventDefault();
  sfx.unlock();
  const k = e.code;
  if (k === 'KeyM') {
    g.muted = sfx.toggleMute();
    return;
  }
  if (k === 'KeyR') {
    if (g.mode !== 'title') resetGame(g);
    return;
  }
  if (k === 'KeyP') {
    togglePause(g);
    return;
  }
  if (g.mode === 'title') {
    if (k === 'Enter' || k === 'Space') startGame(g);
    return;
  }
  if (g.mode !== 'playing') return;
  if (k === 'ArrowLeft') g.selectedCol = Math.max(0, g.selectedCol - 1);
  else if (k === 'ArrowRight') g.selectedCol = Math.min(COLS - 1, g.selectedCol + 1);
  else if (k === 'Space') catchInColumn(g, g.selectedCol);
  else if (k === 'Enter') submitWord(g);
  else if (k === 'Backspace') discardTray(g);
});

// Screenshot presets: fixed states so each shot shows the game at its best.
function applyShot(name) {
  if (name === 'play' || name === 'word') {
    resetGame(g);
    g.timeLeft = 62;
    g.score = name === 'word' ? 388 : 340;
    g.level = 2;
    g.wordsFound = name === 'word' ? 8 : 7;
    g.combo = name === 'word' ? 3 : 2;
    g.foundWords = ['CAT', 'DOG', 'SUN', 'RUN', 'STAR', 'FISH', 'QUIZ'];
    if (name === 'word') g.foundWords.push('CAT');
    g.bestWord = { word: 'QUIZ', score: 96 };
    g.spawnTimer = 5;
    const at = (ch, col, y, bomb = false) => {
      const it = spawnLetter(g, ch, col);
      it.y = y;
      it.bomb = bomb;
      it.value = bomb ? (ch === 'Z' ? 20 : 10) : it.value;
      return it;
    };
    at('S', 0, 150);
    at('E', 1, 230);
    at('A', 2, 120);
    at('R', 3, 300);
    at('Z', 4, 190, true);
    at('T', 5, 260);
    at('O', 6, 170);
    at('N', 1, 380);
    if (name === 'play') {
      g.tray = [
        { ch: 'C', value: 3, bomb: false },
        { ch: 'A', value: 1, bomb: false },
        { ch: 'T', value: 1, bomb: false },
      ];
    } else {
      g.popups.push({ x: 480, y: 420, text: '+48  CAT', color: '#7CFC9A', age: -0.7, ttl: 1.4 });
    }
  } else if (name === 'end') {
    resetGame(g);
    g.mode = 'over';
    g.timeLeft = 0;
    g.score = 1240;
    g.level = 4;
    g.wordsFound = 23;
    g.combo = 0;
    g.bestWord = { word: 'JUMBO', score: 142 };
    g.foundWords = ['CAT', 'DOG', 'SUN', 'RUN', 'STAR', 'FISH', 'QUIZ', 'JUMP', 'MOON', 'RAIN', 'BOOK', 'CAKE', 'BLUE', 'JUMBO'];
  }
}

const shot = params.get('shot');
if (shot) applyShot(shot);

// Test hook: the playtest drives the game through this, never by editing code.
window.__letterfall = {
  game: g,
  isWord,
  trayWord: () => trayWord(g),
  spawnLetter: (ch, col) => spawnLetter(g, ch, col),
  submit: () => submitWord(g),
  catchAt: (x, y) => catchAt(g, x, y),
  start: () => startGame(g),
};

let last = performance.now();
function frame(now) {
  const dt = (now - last) / 1000;
  last = now;
  update(g, dt);
  draw(ctx, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
