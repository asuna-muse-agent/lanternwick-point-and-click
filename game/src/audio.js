// LANTERNWICK — audio.js
// One job: every sound the game makes, all synthesised with WebAudio —
// no audio files, no network. Silent until the player's first click, and
// a no-op in screenshot mode where no gesture ever arrives.

const MUSIC_BOX_NOTES = [523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25];

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  ensure() {
    if (this.ctx) return this.ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    } catch {
      this.ctx = null;
    }
    return this.ctx;
  }

  unlock() {
    const ctx = this.ensure();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted) this.stopMusic();
    else this.startMusic();
  }

  tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    try {
      const t0 = ctx.currentTime + when;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch {
      // Audio is decoration; a failed note never breaks the game.
    }
  }

  click() { this.tone(660, 0.08, 'triangle', 0.12); }
  bell() {
    this.tone(1244, 1.6, 'sine', 0.22);
    this.tone(1866, 1.2, 'sine', 0.10);
    this.tone(622, 1.8, 'sine', 0.12);
  }
  gulls() {
    this.tone(1400, 0.25, 'sawtooth', 0.05, 0, 900);
    this.tone(1600, 0.22, 'sawtooth', 0.04, 0.18, 1000);
    this.tone(1250, 0.28, 'sawtooth', 0.04, 0.36, 850);
  }
  keyClick() {
    this.tone(1800, 0.06, 'square', 0.08);
    this.tone(1200, 0.1, 'square', 0.08, 0.09);
    this.tone(2400, 0.12, 'triangle', 0.1, 0.2);
  }
  whoosh() { this.tone(220, 0.9, 'sine', 0.16, 0, 880); }
  pickup() {
    this.tone(880, 0.12, 'triangle', 0.12);
    this.tone(1318, 0.2, 'triangle', 0.12, 0.1);
  }
  winStinger() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.7, 'triangle', 0.16, i * 0.16));
    this.tone(2093, 1.4, 'sine', 0.08, 0.7);
  }

  startMusic() {
    if (this.muted || this.musicTimer || !this.ensure()) return;
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx) return;
      const note = MUSIC_BOX_NOTES[this.musicStep % MUSIC_BOX_NOTES.length];
      this.musicStep += 1;
      this.tone(note, 1.1, 'sine', 0.045);
      this.tone(note * 2, 0.5, 'sine', 0.015);
    }, 620);
  }

  stopMusic() {
    if (this.musicTimer) clearInterval(this.musicTimer);
    this.musicTimer = null;
  }
}
