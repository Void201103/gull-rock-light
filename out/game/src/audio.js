// Gull Rock Light — tiny synthesised sound effects (WebAudio, no audio files).
// Every sound is built from oscillators and filtered noise at run time, so the
// game ships no audio assets and loads nothing over the network.

export function makeSoundBank() {
  const bank = {
    ctx: null,
    muted: false,
    enabled: false,

    // Call from the first user gesture: browsers only allow audio after one.
    unlock() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') void this.ctx.resume();
        this.enabled = true;
        return;
      }
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.enabled = true;
      } catch {
        this.ctx = null;
      }
    },

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    },

    // One short oscillator blip: a soft sine with a quick fade.
    blip(freq, dur, vol, when = 0, type = 'sine') {
      if (!this.enabled || this.muted || !this.ctx) return;
      const t0 = this.ctx.currentTime + when;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    },

    // A burst of filtered noise, for paper rustles and footsteps.
    hush(dur, vol, freq, when = 0) {
      if (!this.enabled || this.muted || !this.ctx) return;
      const t0 = this.ctx.currentTime + when;
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = freq;
      const gain = this.ctx.createGain();
      gain.gain.value = vol;
      src.connect(filter).connect(gain).connect(this.ctx.destination);
      src.start(t0);
    },

    click() {
      this.blip(660, 0.07, 0.08);
    },

    step() {
      this.hush(0.05, 0.05, 500);
    },

    pickup() {
      this.blip(880, 0.1, 0.1);
      this.blip(1318, 0.14, 0.08, 0.07);
    },

    paper() {
      this.hush(0.18, 0.12, 2400);
    },

    chest() {
      this.blip(180, 0.16, 0.12, 0, 'triangle');
      this.blip(120, 0.2, 0.1, 0.09, 'triangle');
    },

    purr() {
      this.blip(98, 0.5, 0.07, 0, 'sawtooth');
      this.blip(147, 0.5, 0.05, 0.12, 'sawtooth');
    },

    strike() {
      this.hush(0.06, 0.2, 5200);
      this.blip(2093, 0.1, 0.07, 0.05);
    },

    win() {
      const notes = [523, 659, 784, 1046, 1318];
      notes.forEach((f, i) => this.blip(f, 0.55, 0.09, i * 0.11, 'triangle'));
      this.blip(262, 1.1, 0.06, 0, 'sine');
    },

    denied() {
      this.blip(220, 0.12, 0.08, 0, 'square');
      this.blip(185, 0.16, 0.07, 0.1, 'square');
    },
  };
  return bank;
}
