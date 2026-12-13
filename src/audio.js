// EVENT HORIZON // GARGANTUA — Interstellar-Inspired Pipe Organ Ambient & Cosmic Chime Audio
export class CosmicAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.droneGain = null;
    this.muted = true; // Starts silent until toggled or interacted cleanly
    this.started = false;
    this.chordStep = 0;
    this.timer = null;
  }

  init(unmute = false) {
    if (unmute) this.muted = false;
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      this._syncGain();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.ratio.value = 5;

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.65;

      // Deep warm low-pass horizon rumble
      const sub1 = this.ctx.createOscillator();
      const sub2 = this.ctx.createOscillator();
      sub1.type = 'sine'; sub1.frequency.value = 36.71; // Low D1
      sub2.type = 'triangle'; sub2.frequency.value = 55.0; // A1 fifth
      const subFilter = this.ctx.createBiquadFilter();
      subFilter.type = 'lowpass'; subFilter.frequency.value = 140;
      this.droneGain = this.ctx.createGain();
      this.droneGain.gain.value = 0.22;

      sub1.connect(subFilter); sub2.connect(subFilter);
      subFilter.connect(this.droneGain);
      this.droneGain.connect(comp);
      comp.connect(this.master);
      this.master.connect(this.ctx.destination);
      sub1.start(); sub2.start();

      this.comp = comp;
      this.started = true;
      this._playOrganSwell();
      this.timer = setInterval(() => this._playOrganSwell(), 4800);
    } catch (_) {
      this.ctx = null;
    }
  }

  _syncGain() {
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.65, this.ctx.currentTime, 0.08);
    }
  }

  toggle() {
    if (!this.ctx) {
      this.init(true);
      return !this.muted;
    }
    this.muted = !this.muted;
    if (!this.muted && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    this._syncGain();
    return !this.muted;
  }

  _m2f(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  _playOrganSwell() {
    if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
    // Ethereal Hans-Zimmer-inspired organ chords (Am -> F -> C -> G/E)
    const chords = [
      [45, 52, 57, 60, 64],
      [41, 48, 53, 57, 64],
      [48, 55, 60, 64, 67],
      [43, 50, 55, 59, 64]
    ];
    const notes = chords[this.chordStep % chords.length];
    this.chordStep++;
    const now = this.ctx.currentTime;

    notes.forEach((m, i) => {
      const o = this.ctx.createOscillator();
      const f = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      o.type = i === 0 ? 'sawtooth' : 'triangle';
      o.frequency.setValueAtTime(this._m2f(m), now);
      f.type = 'lowpass';
      f.frequency.setValueAtTime(320, now);
      f.frequency.linearRampToValueAtTime(1150, now + 2.4);
      f.frequency.linearRampToValueAtTime(360, now + 4.9);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.08 : 0.05, now + 1.8);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 5.1);

      o.connect(f); f.connect(g); g.connect(this.comp);
      o.start(now); o.stop(now + 5.2);
    });
  }

  playLaunch() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(220, t);
    o.frequency.exponentialRampToValueAtTime(660, t + 0.28);
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    o.connect(g); g.connect(this.comp);
    o.start(t); o.stop(t + 0.48);
  }

  playTidalShatter() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    // Deep gravity thump + crystalline harmonic scatter
    const sub = this.ctx.createOscillator(), sg = this.ctx.createGain();
    sub.type = 'sine'; sub.frequency.setValueAtTime(110, t); sub.frequency.exponentialRampToValueAtTime(28, t + 0.55);
    sg.gain.setValueAtTime(0.35, t); sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    sub.connect(sg); sg.connect(this.comp); sub.start(t); sub.stop(t + 0.62);

    [76, 81, 84, 88].forEach((m, i) => {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain(), st = t + i * 0.04;
      o.type = 'sine'; o.frequency.setValueAtTime(this._m2f(m), st);
      g.gain.setValueAtTime(0.09, st); g.gain.exponentialRampToValueAtTime(0.0001, st + 0.85);
      o.connect(g); g.connect(this.comp); o.start(st); o.stop(st + 0.9);
    });
  }
}
