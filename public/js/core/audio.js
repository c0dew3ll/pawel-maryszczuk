import { clamp } from './util.js';

export class CodecAudio {
  constructor(muted = false) {
    this.muted = Boolean(muted);
    this.ctx = null;
    this.master = null;
    this.noiseBuffer = null;
    this.volume = 0.55;
  }

  get supported() {
    return Boolean(window.AudioContext || window.webkitAudioContext);
  }

  async unlock() {
    if (!this.supported) return false;
    if (!this.ctx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : this.volume;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      try { await this.ctx.resume(); } catch { return false; }
    }
    return true;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.ctx && this.master) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, now, 0.02);
    }
  }

  tone(freq, dur, { type = 'square', vol = 0.1, when = 0, slide = null } = {}) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + Math.max(0, when);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(0.02, dur));
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.04);
  }

  blip() {
    this.tone(1480, 0.035, { type: 'square', vol: 0.045 });
  }

  textStart() {
    this.tone(660, 0.03, { type: 'square', vol: 0.035 });
  }

  connectChirp() {
    this.tone(740, 0.07, { type: 'square', vol: 0.08 });
    this.tone(1110, 0.07, { type: 'square', vol: 0.08, when: 0.08 });
    this.tone(1480, 0.1, { type: 'square', vol: 0.07, when: 0.16 });
  }

  disconnect() {
    this.tone(980, 0.06, { type: 'square', vol: 0.06 });
    this.tone(620, 0.12, { type: 'sawtooth', vol: 0.05, when: 0.07, slide: 180 });
  }

  ring() {
    if (!this.ctx || this.muted) return;
    const seq = [1568, 1174, 1568, 1174, 1568, 1174, 1568, 1174];
    seq.forEach((freq, index) => {
      this.tone(freq, 0.085, { type: 'square', vol: 0.11, when: 0.04 + index * 0.115 });
    });
  }

  keygen() {
    [880, 1108, 1318, 1760].forEach((freq, index) => {
      this.tone(freq, 0.055, { type: 'square', vol: 0.06, when: index * 0.055 });
    });
  }

  glitch() {
    if (!this.ctx || this.muted) return;
    [220, 1880, 140, 2500, 330, 980].forEach((freq, index) => {
      this.tone(freq, 0.05, { type: index % 2 ? 'sawtooth' : 'square', vol: 0.07, when: index * 0.045 });
    });
    this.staticBurst(0.35, 0.09);
  }

  staticBurst(duration = 0.5, vol = 0.08) {
    if (!this.ctx || this.muted) return;
    if (!this.noiseBuffer) {
      const length = Math.max(1, Math.floor(this.ctx.sampleRate * 1.2));
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
      this.noiseBuffer = buffer;
    }
    const t0 = this.ctx.currentTime;
    const source = this.ctx.createBufferSource();
    source.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400;
    filter.Q.value = 0.7;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(clamp(vol, 0.001, 0.25), t0 + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(0.08, duration));
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(t0);
    source.stop(t0 + duration + 0.05);
  }
}
