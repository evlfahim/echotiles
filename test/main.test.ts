import { describe, it, expect, beforeEach, vi } from 'vitest';

const HTML = `
<div id="sr-status" role="status"></div>
<span id="hud-level"></span><span id="hud-echoes"></span><span id="hud-streak"></span>
<span id="hud-score"></span><span id="hud-time"></span>
<div id="hud-progress-bar"></div><span id="hud-progress-text"></span>
<div id="board" role="grid"></div>
<button id="btn-mute"></button><button id="btn-reset"></button><button id="btn-next" hidden></button>
<div id="win-overlay" hidden><p id="win-stats"></p><button id="btn-win-next"></button></div>
`;

function setupDom(): void {
  document.body.innerHTML = HTML;
  localStorage.clear();
  (window as unknown as { AudioContext: unknown }).AudioContext = class {
    state = 'running'; currentTime = 0; destination = {};
    createOscillator() { return { connect: vi.fn(), start: vi.fn(), stop: vi.fn(), frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), value: 0 }, type: '' }; }
    createGain() { return { connect: vi.fn(), gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), setTargetAtTime: vi.fn(), value: 0 } }; }
    resume() { return Promise.resolve(); }
  };
}

async function loadMain(): Promise<void> {
  vi.resetModules();
  await import('../src/ui/main');
}

function board(): HTMLElement { return document.getElementById('board')!; }
function tiles(): HTMLButtonElement[] { return Array.from(board().querySelectorAll('button.tile')); }

describe('main.ts UI', () => {
  beforeEach(() => { setupDom(); });

  it('renders a grid of tiles on load', async () => {
    await loadMain();
    expect(tiles().length).toBeGreaterThan(0);
    expect(document.getElementById('hud-level')!.textContent).toBe('1');
    expect(document.getElementById('hud-echoes')!.textContent).toBe('0');
  });

  it('clicking a tile selects it and updates cursor', async () => {
    await loadMain();
    tiles()[0].click();
    expect(board().querySelector('.tile.selected')).not.toBeNull();
  });

  it('clicking two tiles sends an echo and increments echoes', async () => {
    await loadMain();
    const t = tiles();
    t[0].click();
    t[1].click();
    expect(document.getElementById('hud-echoes')!.textContent).not.toBe('0');
  });

  it('reset button resets the level', async () => {
    await loadMain();
    tiles()[0].click();
    tiles()[1].click();
    document.getElementById('btn-reset')!.click();
    expect(document.getElementById('hud-echoes')!.textContent).toBe('0');
  });

  it('mute button toggles aria-pressed and persists', async () => {
    await loadMain();
    const btn = document.getElementById('btn-mute')!;
    const before = btn.getAttribute('aria-pressed');
    btn.click();
    expect(btn.getAttribute('aria-pressed')).not.toBe(before);
    expect(localStorage.getItem('echotiles-muted')).toBe(btn.getAttribute('aria-pressed') === 'true' ? '1' : '0');
  });

  it('keyboard arrow moves cursor', async () => {
    await loadMain();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    const cursorTile = board().querySelector('.tile.cursor');
    expect(cursorTile).not.toBeNull();
  });

  it('keyboard Enter selects a tile', async () => {
    await loadMain();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(board().querySelector('.tile.selected')).not.toBeNull();
  });
});
