// WebAudio echo playback for EchoTiles. No game logic here.

export interface EchoSoundOptions {
  /** Origin tile pitch in Hz */
  pitch: number;
  /** Number of tiles revealed by the echo */
  revealedCount: number;
  /** Number of new path cells revealed */
  newPathCount: number;
  /** Whether reduced motion is preferred (shorter, softer sound) */
  reducedMotion: boolean;
}

export class EchoAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  muted = false;

  private ensure(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    if (!this.ctx) {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  setMuted(m: boolean): void {
    this.muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : 0.5, this.ctx.currentTime, 0.02);
    }
  }

  /** Play an echo blip. No-ops when muted or audio is unavailable. */
  playEcho(opts: EchoSoundOptions): void {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    const t = ctx.currentTime;
    const dur = opts.reducedMotion ? 0.12 : 0.35;
    const gain = opts.reducedMotion ? 0.12 : 0.22;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(Math.max(40, opts.pitch), t);
    // Echo tail: pitch drops slightly as the echo "decays"
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, opts.pitch * 0.6), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.05);

    // Echo tail: a quieter delayed repeat, only when not reduced-motion
    if (!opts.reducedMotion) {
      const osc2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(Math.max(40, opts.pitch * 0.8), t + 0.12);
      g2.gain.setValueAtTime(0.0001, t + 0.12);
      g2.gain.exponentialRampToValueAtTime(gain * 0.4, t + 0.14);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.12 + dur * 0.7);
      osc2.connect(g2);
      g2.connect(this.master);
      osc2.start(t + 0.12);
      osc2.stop(t + 0.12 + dur * 0.7 + 0.05);
    }

    // Bright chime when the echo reveals new path cells
    if (opts.newPathCount > 0) {
      const osc3 = ctx.createOscillator();
      const g3 = ctx.createGain();
      osc3.type = 'triangle';
      osc3.frequency.setValueAtTime(opts.pitch * 2, t + 0.05);
      g3.gain.setValueAtTime(0.0001, t + 0.05);
      g3.gain.exponentialRampToValueAtTime(opts.reducedMotion ? 0.06 : 0.1, t + 0.07);
      g3.gain.exponentialRampToValueAtTime(0.0001, t + 0.05 + dur);
      osc3.connect(g3);
      g3.connect(this.master);
      osc3.start(t + 0.05);
      osc3.stop(t + 0.05 + dur + 0.05);
    }
  }

  /** Play a short win fanfare. */
  playWin(): void {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = f;
      const start = t + i * 0.12;
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.3);
      osc.connect(g);
      g.connect(this.master!);
      osc.start(start);
      osc.stop(start + 0.35);
    });
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
