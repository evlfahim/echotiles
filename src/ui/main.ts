// EchoTiles UI: renders the grid and wires pointer, keyboard, and touch input.
import { createGame, sendEcho, resetGame, progress, isGameWon, type GameState } from '../core/game';
import { emptyBest, recordResult, formatTime, type BestRecord } from '../core/best';
import type { Vec2 } from '../core/types';
import { EchoAudio, prefersReducedMotion } from './audio';

const board = document.getElementById('board') as HTMLDivElement;
const hudLevel = document.getElementById('hud-level') as HTMLSpanElement;
const hudEchoes = document.getElementById('hud-echoes') as HTMLSpanElement;
const hudStreak = document.getElementById('hud-streak') as HTMLSpanElement;
const hudScore = document.getElementById('hud-score') as HTMLSpanElement;
const hudTime = document.getElementById('hud-time') as HTMLSpanElement;
const hudProgressBar = document.getElementById('hud-progress-bar') as HTMLDivElement;
const hudProgressText = document.getElementById('hud-progress-text') as HTMLSpanElement;
const btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
const btnNext = document.getElementById('btn-next') as HTMLButtonElement;
const winOverlay = document.getElementById('win-overlay') as HTMLDivElement;
const winStats = document.getElementById('win-stats') as HTMLParagraphElement;
const btnWinNext = document.getElementById('btn-win-next') as HTMLButtonElement;
const btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
const srStatus = document.getElementById('sr-status') as HTMLDivElement;
function announce(msg: string): void { srStatus.textContent = ''; requestAnimationFrame(() => { srStatus.textContent = msg; }); }

const audio = new EchoAudio();
const mutedKey = 'echotiles-muted';
audio.muted = localStorage.getItem(mutedKey) === '1';

function syncMuteButton(): void {
  btnMute.textContent = audio.muted ? 'Sound: off' : 'Sound: on';
  btnMute.setAttribute('aria-pressed', String(audio.muted));
}
syncMuteButton();

btnMute.addEventListener('click', () => {
  audio.setMuted(!audio.muted);
  localStorage.setItem(mutedKey, audio.muted ? '1' : '0');
  syncMuteButton();
});

let state: GameState = createGame(1);
let selected: Vec2 | null = null;
let cursor: Vec2 = { ...state.grid.start };
let wasWon = false;
let startTime = performance.now();
let elapsedMs = 0;
let timerId: number | null = null;
let timerStarted = false;

const bestKey = 'echotiles-best';
function loadBest(): BestRecord {
  try {
    const raw = localStorage.getItem(bestKey);
    if (!raw) return emptyBest();
    const parsed = JSON.parse(raw);
    return { bestTimeMs: parsed.bestTimeMs ?? {}, bestScore: parsed.bestScore ?? {} };
  } catch { return emptyBest(); }
}
let best = loadBest();
function saveBest(): void {
  try { localStorage.setItem(bestKey, JSON.stringify(best)); } catch { /* ignore */ }
}

function startTimer(): void {
  if (timerStarted) return;
  timerStarted = true;
  stopTimer();
  startTime = performance.now();
  elapsedMs = 0;
  timerId = window.setInterval(() => {
    if (!isGameWon(state)) {
      elapsedMs = performance.now() - startTime;
      hudTime.textContent = formatTime(elapsedMs);
    }
  }, 100);
}
function resetTimer(): void {
  stopTimer();
  timerStarted = false;
  startTime = performance.now();
  elapsedMs = 0;
  hudTime.textContent = formatTime(0);
}
function stopTimer(): void {
  if (timerId !== null) { clearInterval(timerId); timerId = null; }
}
function currentElapsed(): number {
  return isGameWon(state) ? elapsedMs : performance.now() - startTime;
}

function shapeSvg(shape: string): string {
  switch (shape) {
    case 'circle': return '<svg class="shape-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="currentColor"/></svg>';
    case 'square': return '<svg class="shape-icon" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2" fill="currentColor"/></svg>';
    case 'triangle': return '<svg class="shape-icon" viewBox="0 0 24 24"><path d="M12 3 L22 21 L2 21 Z" fill="currentColor"/></svg>';
    case 'diamond': return '<svg class="shape-icon" viewBox="0 0 24 24"><path d="M12 2 L22 12 L12 22 L2 12 Z" fill="currentColor"/></svg>';
    default: return '';
  }
}

function clampCursor(p: Vec2): Vec2 {
  return {
    x: Math.max(0, Math.min(state.grid.width - 1, p.x)),
    y: Math.max(0, Math.min(state.grid.height - 1, p.y)),
  };
}

function render(focusCursor = false): void {
  const { grid } = state;
  board.style.gridTemplateColumns = `repeat(${grid.width}, minmax(0, 1fr))`;
  board.innerHTML = '';
  for (let y = 0; y < grid.height; y++) {
    for (let x = 0; x < grid.width; x++) {
      const tile = grid.tiles[y][x];
      const key = `${x},${y}`;
      const revealed = state.revealed.has(key);
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'tile';
      el.setAttribute('role', 'gridcell');
      el.setAttribute('aria-label', `Tile at ${x},${y}${revealed ? `: ${tile.shape}, hue ${tile.hue}, pitch ${tile.pitch}Hz` : ' (hidden)'}`);
      el.style.background = revealed
        ? `hsl(${tile.hue} 70% 55%)`
        : '#2a3348';
      el.style.color = revealed ? 'rgba(0,0,0,0.6)' : 'transparent';
      if (!revealed) el.classList.add('hidden');
      else el.classList.add('revealed');
      if (revealed && (tile.type === 'path' || tile.type === 'start' || tile.type === 'end')) el.classList.add('path-revealed');
      if (tile.type === 'start') el.classList.add('start');
      if (tile.type === 'end') el.classList.add('end');
      if (selected && selected.x === x && selected.y === y) el.classList.add('selected');
      if (cursor.x === x && cursor.y === y) el.classList.add('cursor');
      el.innerHTML = revealed ? shapeSvg(tile.shape) : '';
      el.addEventListener('click', () => onTileClick({ x, y }));
      board.appendChild(el);
    }
  }

  hudLevel.textContent = String(state.level);
  hudEchoes.textContent = String(state.echoesSent);
  hudStreak.textContent = String(state.streak);
  hudScore.textContent = String(state.score);
  hudTime.textContent = formatTime(currentElapsed());
  const p = progress(state);
  hudProgressBar.style.width = `${Math.round(p * 100)}%`;
  hudProgressText.textContent = `${Math.round(p * 100)}%`;

  const won = isGameWon(state);
  if (won && !wasWon) {
    announce(`Level ${state.level} complete. Score ${state.score}.`);
    audio.playWin();
    stopTimer();
    elapsedMs = performance.now() - startTime;
    best = recordResult(best, state.level, elapsedMs, state.score);
    saveBest();
  }
  wasWon = won;
  winOverlay.hidden = !won;
  btnNext.hidden = !won;
  if (won) {
    const bestTime = best.bestTimeMs[state.level];
    const bestScore = best.bestScore[state.level];
    winStats.textContent = `Level ${state.level} cleared in ${state.echoesSent} echoes · score ${state.score} · ${formatTime(elapsedMs)} · best ${formatTime(bestTime ?? elapsedMs)} / ${bestScore ?? state.score} pts`;
  }

  if (focusCursor) {
    const idx = cursor.y * grid.width + cursor.x;
    const el = board.children[idx] as HTMLButtonElement | undefined;
    el?.focus();
  }
}

function sendEchoFrom(origin: Vec2, dir: Vec2): void {
  const originTile = state.grid.tiles[origin.y]?.[origin.x];
  const prev = state;
  state = sendEcho(state, origin, dir);
  if (state === prev) return; // echo ignored (won or invalid origin): no announce/audio
  selected = null;
  if (state.lastEcho) {
    announce(`Echo sent. ${state.lastEcho.revealedCount} tiles revealed, ${state.lastEcho.newPathCount} new path tiles.`);
    audio.playEcho({
      pitch: originTile ? originTile.pitch : 440,
      revealedCount: state.lastEcho.revealedCount,
      newPathCount: state.lastEcho.newPathCount,
      reducedMotion: prefersReducedMotion(),
    });
  }
}

function onTileClick(pos: Vec2): void {
  if (isGameWon(state)) return;
  startTimer();
  cursor = { ...pos };
  if (!selected) {
    selected = pos;
    render();
    return;
  }
  if (selected.x === pos.x && selected.y === pos.y) {
    selected = null;
    render();
    return;
  }
  const dir = { x: pos.x - selected.x, y: pos.y - selected.y };
  sendEchoFrom(selected, dir);
  render();
}

function handleKey(e: KeyboardEvent): void {
  if (isGameWon(state)) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextLevel(); }
    return;
  }
  startTimer();
  const key = e.key.toLowerCase();
  const dirMap: Record<string, Vec2> = {
    arrowup: { x: 0, y: -1 }, w: { x: 0, y: -1 },
    arrowdown: { x: 0, y: 1 }, s: { x: 0, y: 1 },
    arrowleft: { x: -1, y: 0 }, a: { x: -1, y: 0 },
    arrowright: { x: 1, y: 0 }, d: { x: 1, y: 0 },
  };
  if (dirMap[key]) {
    e.preventDefault();
    const dir = dirMap[key];
    if (selected) {
      const origin = { ...selected };
      sendEchoFrom(origin, dir);
      cursor = clampCursor({ x: origin.x + dir.x, y: origin.y + dir.y });
      render(true);
    } else {
      cursor = clampCursor({ x: cursor.x + dir.x, y: cursor.y + dir.y });
      render(true);
    }
    return;
  }
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    if (!selected) {
      selected = { ...cursor };
    } else if (selected.x === cursor.x && selected.y === cursor.y) {
      selected = null;
    } else {
      const dir = { x: cursor.x - selected.x, y: cursor.y - selected.y };
      sendEchoFrom(selected, dir);
    }
    render(true);
    return;
  }
  if (e.key === 'Escape') {
    selected = null;
    render(true);
  }
}

document.addEventListener('keydown', handleKey);

// Touch: swipe on the board sends an echo from the selected tile.
let touchStart: { x: number; y: number } | null = null;
board.addEventListener('touchstart', (e) => {
  const t = e.changedTouches[0];
  touchStart = { x: t.clientX, y: t.clientY };
}, { passive: true });
board.addEventListener('touchend', (e) => {
  if (!touchStart) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - touchStart.x;
  const dy = t.clientY - touchStart.y;
  touchStart = null;
  const dist = Math.hypot(dx, dy);
  if (dist < 24) return; // treat as tap (click handler deals with it)
  if (isGameWon(state) || !selected) return;
  startTimer();
  const dir = Math.abs(dx) > Math.abs(dy)
    ? { x: Math.sign(dx), y: 0 }
    : { x: 0, y: Math.sign(dy) };
  sendEchoFrom(selected, dir);
  render();
}, { passive: true });

btnReset.addEventListener('click', () => {
  state = resetGame(state);
  selected = null;
  cursor = { ...state.grid.start };
  wasWon = false;
  resetTimer();
  render();
});

function nextLevel(): void {
  state = createGame(state.level + 1);
  selected = null;
  cursor = { ...state.grid.start };
  wasWon = false;
  resetTimer();
  render();
}
btnNext.addEventListener('click', nextLevel);
btnWinNext.addEventListener('click', nextLevel);

resetTimer();
render();
