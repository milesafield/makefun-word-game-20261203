// Letterfall drawing: everything on one canvas — night sky, falling tiles,
// tray, HUD, title / pause / game-over screens. No images, no fonts to
// fetch: flat colours and system fonts only, so it works from file://.


const W = 960;
const H = 640;

const TRAY_Y = 544;
const TRAY_X0 = 480 - (TRAY_SLOTS * TILE + (TRAY_SLOTS - 1) * 8) / 2;

const SUBMIT_BTN = { x: 752, y: TRAY_Y, w: 168, h: 64 };
const CLEAR_BTN = { x: 40, y: TRAY_Y, w: 168, h: 64 };

// Fixed stars so the sky never changes between runs.
const STARS = (() => {
  const rng = makeRng(20261203);
  const out = [];
  for (let i = 0; i < 80; i++) {
    out.push({ x: rng() * W, y: rng() * 500, r: 0.6 + rng() * 1.4, a: 0.25 + rng() * 0.55 });
  }
  return out;
})();

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function tileColor(value, bomb) {
  if (bomb) return '#EF4444';
  if (value >= 8) return '#F472B6';
  if (value >= 5) return '#FB923C';
  if (value >= 3) return '#FACC15';
  if (value >= 2) return '#4ADE80';
  return '#38BDF8';
}

function drawTile(ctx, x, y, ch, value, bomb, size = TILE) {
  const half = size / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = tileColor(value, bomb);
  rr(ctx, x - half, y - half, size, size, 10);
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = bomb ? 3 : 2;
  ctx.strokeStyle = bomb ? '#FECACA' : 'rgba(255,255,255,0.55)';
  rr(ctx, x - half, y - half, size, size, 10);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = `800 ${Math.round(size * 0.52)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ch, x, y + 1);
  ctx.font = `700 ${Math.round(size * 0.19)}px system-ui, sans-serif`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText(String(value), x + half - 6, y + half - 5);
  if (bomb) {
    ctx.font = `800 ${Math.round(size * 0.2)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#FFF7ED';
    ctx.fillText('×2', x, y - half + 4);
  }
}

function drawSky(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0B1220');
  grad.addColorStop(0.75, '#16233D');
  grad.addColorStop(1, '#1E2A45');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  for (const s of STARS) {
    ctx.globalAlpha = s.a;
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawColumns(ctx, g) {
  if (g.mode === 'playing' || g.mode === 'paused') {
    ctx.fillStyle = 'rgba(125,211,252,0.10)';
    ctx.fillRect(PLAY_LEFT + g.selectedCol * COL_W, TOP_Y - 8, COL_W, FLOOR_Y - TOP_Y + 8);
  }
  ctx.strokeStyle = 'rgba(148,163,184,0.16)';
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 6]);
  for (let c = 0; c <= COLS; c++) {
    const x = PLAY_LEFT + c * COL_W;
    ctx.beginPath();
    ctx.moveTo(x, TOP_Y - 8);
    ctx.lineTo(x, FLOOR_Y);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

function drawFloor(ctx, flash) {
  ctx.fillStyle = flash > 0 ? 'rgba(239,68,68,0.35)' : 'rgba(239,68,68,0.10)';
  ctx.fillRect(PLAY_LEFT, FLOOR_Y, PLAY_RIGHT - PLAY_LEFT, 6);
  ctx.fillStyle = '#F87171';
  ctx.fillRect(PLAY_LEFT, FLOOR_Y, PLAY_RIGHT - PLAY_LEFT, 2);
}

function drawHud(ctx, g) {
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE  ${g.score}`, 24, 38);
  const secs = Math.ceil(g.timeLeft);
  ctx.fillStyle = secs <= 10 && g.mode === 'playing' ? '#F87171' : '#F8FAFC';
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, 480, 40);
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`LEVEL ${g.level}`, 936, 38);
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#CBD5E1';
  ctx.fillText(`words ${g.wordsFound}   best ${g.bestWord ? `${g.bestWord.word} (+${g.bestWord.score})` : '—'}`, 24, 62);
  if (g.combo >= 2) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#FBBF24';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText(`COMBO ×${(1 + 0.1 * (g.combo - 1)).toFixed(1)}  (${g.combo} in a row)`, 936, 62);
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748B';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillText('P pause · M sound · R restart', 936, 78);
}

function drawTray(ctx, g) {
  const shake = g.shakeT > 0 ? Math.sin(g.shakeT * 60) * 6 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  for (let i = 0; i < TRAY_SLOTS; i++) {
    const x = TRAY_X0 + i * (TILE + 8) + TILE / 2;
    const y = TRAY_Y + TILE / 2;
    const t = g.tray[i];
    if (t) {
      drawTile(ctx, x, y, t.ch, t.value, t.bomb);
    } else {
      ctx.fillStyle = 'rgba(148,163,184,0.14)';
      rr(ctx, x - TILE / 2, y - TILE / 2, TILE, TILE, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(148,163,184,0.35)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      rr(ctx, x - TILE / 2, y - TILE / 2, TILE, TILE, 10);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.restore();

  // Word preview above the tray, on a dark pill so the floor line and
  // falling letters never strike through the text.
  ctx.fillStyle = 'rgba(2,6,23,0.78)';
  rr(ctx, 200, TRAY_Y - 52, 560, 46, 12);
  ctx.fill();
  const word = trayWord(g);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  if (word.length > 0) {
    const ok = trayIsWord(g);
    ctx.font = '800 24px system-ui, sans-serif';
    ctx.fillStyle = ok ? '#7CFC9A' : '#F8FAFC';
    ctx.fillText(word, 480, TRAY_Y - 14);
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillStyle = ok ? '#7CFC9A' : '#94A3B8';
    ctx.fillText(ok ? '✓ a real word — press Enter to score it' : 'not a word yet — catch more letters', 480, TRAY_Y - 34);
  } else {
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillStyle = '#94A3B8';
    ctx.fillText('catch falling letters — click one, or ← → to pick a column and Space to catch', 480, TRAY_Y - 14);
    ctx.fillStyle = '#64748B';
    ctx.fillText('spell a word of 3+ letters, then press Enter', 480, TRAY_Y - 34);
  }

  // Buttons.
  for (const [btn, label, sub, enabled] of [
    [SUBMIT_BTN, 'SUBMIT', 'Enter ↵', g.tray.length >= 3],
    [CLEAR_BTN, 'CLEAR', 'Backspace', g.tray.length > 0],
  ]) {
    ctx.fillStyle = enabled ? (btn === SUBMIT_BTN ? '#16A34A' : '#334155') : '#1E293B';
    rr(ctx, btn.x, btn.y, btn.w, btn.h, 12);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = enabled ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.15)';
    rr(ctx, btn.x, btn.y, btn.w, btn.h, 12);
    ctx.stroke();
    ctx.fillStyle = enabled ? '#fff' : '#64748B';
    ctx.font = '800 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, btn.x + btn.w / 2, btn.y + 30);
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillStyle = enabled ? '#D1FAE5' : '#475569';
    ctx.fillText(sub, btn.x + btn.w / 2, btn.y + 50);
  }
}

function drawPopups(ctx, g) {
  for (const p of g.popups) {
    const k = p.age / p.ttl;
    ctx.globalAlpha = 1 - k;
    ctx.font = '800 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y - k * 46);
  }
  ctx.globalAlpha = 1;
}

function drawBanner(ctx, g) {
  if (!g.banner) return;
  const k = g.banner.age / g.banner.ttl;
  ctx.globalAlpha = k < 0.15 ? k / 0.15 : k > 0.7 ? Math.max(0, 1 - (k - 0.7) / 0.3) : 1;
  ctx.font = '800 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FBBF24';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 12;
  ctx.fillText(g.banner.text, 480, 300);
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(2,6,23,0.82)';
  rr(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(148,163,184,0.35)';
  rr(ctx, x, y, w, h, 18);
  ctx.stroke();
}

function drawTitle(ctx, g) {
  ctx.fillStyle = 'rgba(2,6,23,0.55)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 130, 62, 700, 516);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FBBF24';
  ctx.font = '800 58px system-ui, sans-serif';
  ctx.fillText('LETTERFALL', 480, 142);
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '600 19px system-ui, sans-serif';
  ctx.fillText('Catch the rain. Spell the word. Beat the clock.', 480, 176);
  ctx.textAlign = 'left';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillStyle = '#7DD3FC';
  ctx.fillText('HOW TO PLAY', 170, 222);
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillStyle = '#E2E8F0';
  const lines = [
    '1.  Letters rain down in 7 columns — click one to catch it,',
    '      or move with ← → and press Space to catch.',
    '2.  Fill your tray (7 slots) and press Enter to score a real',
    '      word of 3+ letters. Rare letters pay more; red bomb',
    '      letters fall fast and pay DOUBLE.',
    '3.  A wrong word shakes the tray and costs 10 points. Letters',
    '      that hit the red line are lost and break your combo.',
    '4.  90 seconds. Every 5 words you level up and the rain falls',
    '      faster. Chain words in a row for a combo multiplier.',
  ];
  lines.forEach((l, i) => ctx.fillText(l, 170, 250 + i * 24));
  ctx.fillStyle = '#7DD3FC';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText('CONTROLS', 170, 472);
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillStyle = '#E2E8F0';
  ctx.fillText('Mouse click catch · ← → choose column · Space catch · Enter submit', 170, 498);
  ctx.fillText('Backspace clear tray · P pause · M sound · R restart', 170, 522);
  ctx.textAlign = 'center';
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillStyle = '#7CFC9A';
  ctx.fillText('▶  Click or press Enter to start', 480, 556);
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(2,6,23,0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '800 44px system-ui, sans-serif';
  ctx.fillText('PAUSED', 480, 300);
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillStyle = '#CBD5E1';
  ctx.fillText('press P to keep playing', 480, 336);
}

function drawGameOver(ctx, g) {
  ctx.fillStyle = 'rgba(2,6,23,0.6)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 230, 92, 500, 456);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FBBF24';
  ctx.font = '800 40px system-ui, sans-serif';
  ctx.fillText('TIME UP!', 480, 158);
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText(`Final score  ${g.score}`, 480, 210);
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillStyle = '#E2E8F0';
  ctx.fillText(`Words found: ${g.wordsFound}    Level reached: ${g.level}`, 480, 248);
  ctx.fillText(`Best word: ${g.bestWord ? `${g.bestWord.word} (+${g.bestWord.score})` : '—'}`, 480, 276);
  if (g.foundWords.length > 0) {
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillStyle = '#94A3B8';
    const shown = g.foundWords.slice(-14);
    ctx.fillText(shown.join('  ·  '), 480, 312, 440);
  }
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillStyle = '#7CFC9A';
  ctx.fillText('Press R to play again', 480, 500);
}

function draw(ctx, g) {
  drawSky(ctx);
  drawColumns(ctx, g);
  drawFloor(ctx, g.floorFlashT);
  drawHud(ctx, g);
  for (const l of g.letters) {
    const wob = Math.sin(l.phase) * 4;
    drawTile(ctx, l.x + wob, l.y, l.ch, l.value, l.bomb);
  }
  drawTray(ctx, g);
  drawPopups(ctx, g);
  drawBanner(ctx, g);
  if (g.mode === 'title') drawTitle(ctx, g);
  else if (g.mode === 'paused') drawPaused(ctx);
  else if (g.mode === 'over') drawGameOver(ctx, g);
}
