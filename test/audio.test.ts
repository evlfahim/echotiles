import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EchoAudio, prefersReducedMotion } from '../src/ui/audio';

function makeParam() {
  return { value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), setTargetAtTime: vi.fn() };
}
function makeNode() {
  return { connect: vi.fn(), start: vi.fn(), stop: vi.fn(), frequency: makeParam(), gain: makeParam(), type: '' };
}
class FakeAudioContext {
  state = 'running';
  currentTime = 0;
  destination = {};
  oscCount = 0;
  createOscillator() { this.oscCount++; return makeNode(); }
  createGain() { return makeNode(); }
  resume() { return Promise.resolve(); }
}

describe('EchoAudio', () => {
  beforeEach(() => {
    (window as unknown as { AudioContext: unknown }).AudioContext = FakeAudioContext;
  });

  it('no-ops when muted', () => {
    const a = new EchoAudio();
    a.setMuted(true);
    expect(() => a.playEcho({ pitch: 440, revealedCount: 3, newPathCount: 1, reducedMotion: false })).not.toThrow();
    expect(() => a.playWin()).not.toThrow();
  });

  it('plays main + tail + chime oscillators when unmuted with new path cells', () => {
    const a = new EchoAudio();
    let ctx: FakeAudioContext | null = null;
    (window as unknown as { AudioContext: unknown }).AudioContext = function () { ctx = new FakeAudioContext(); return ctx; };
    a.playEcho({ pitch: 440, revealedCount: 5, newPathCount: 2, reducedMotion: false });
    expect(ctx!.oscCount).toBe(3);
  });

  it('reduced motion skips tail; no new path cells skips chime', () => {
    const a = new EchoAudio();
    let ctx: FakeAudioContext | null = null;
    (window as unknown as { AudioContext: unknown }).AudioContext = function () { ctx = new FakeAudioContext(); return ctx; };
    a.playEcho({ pitch: 440, revealedCount: 5, newPathCount: 2, reducedMotion: true });
    expect(ctx!.oscCount).toBe(2); // main + chime
    a.playEcho({ pitch: 440, revealedCount: 5, newPathCount: 0, reducedMotion: false });
    expect(ctx!.oscCount).toBe(4); // main + tail
  });

  it('setMuted toggles muted flag', () => {
    const a = new EchoAudio();
    a.setMuted(true);
    expect(a.muted).toBe(true);
    a.setMuted(false);
    expect(a.muted).toBe(false);
  });

  it('playWin plays three note oscillators', () => {
    const a = new EchoAudio();
    let ctx: FakeAudioContext | null = null;
    (window as unknown as { AudioContext: unknown }).AudioContext = function () { ctx = new FakeAudioContext(); return ctx; };
    a.playWin();
    expect(ctx!.oscCount).toBe(3);
  });

  it('prefersReducedMotion returns false without matchMedia', () => {
    const orig = window.matchMedia;
    // @ts-expect-error remove
    delete window.matchMedia;
    expect(prefersReducedMotion()).toBe(false);
    window.matchMedia = orig;
  });

  it('prefersReducedMotion reads matchMedia', () => {
    const orig = window.matchMedia;
    window.matchMedia = ((q: string) => ({ matches: true, media: q })) as unknown as typeof window.matchMedia;
    expect(prefersReducedMotion()).toBe(true);
    window.matchMedia = orig;
  });
});
