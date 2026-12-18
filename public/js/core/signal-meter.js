import { clamp, h } from './util.js';

const MODE_STATIC = {
  idle: [0.14, 0.1, 0.12, 0.09, 0.13, 0.1, 0.12, 0.09, 0.11, 0.1, 0.09],
  ring: [0.85, 0.3, 0.8, 0.25, 0.9, 0.32, 0.78, 0.26, 0.86, 0.3, 0.82],
  connected: [0.32, 0.5, 0.28, 0.6, 0.34, 0.52, 0.3, 0.56, 0.28, 0.48, 0.3],
  speaking: [0.7, 0.35, 0.88, 0.42, 0.75, 0.38, 0.92, 0.44, 0.68, 0.5, 0.62],
  corrupted: [0.95, 0.2, 0.85, 0.15, 0.9, 0.1, 0.98, 0.25, 0.8, 0.18, 0.92],
};

export class SignalMeter {
  constructor(container, { bars = 11, reducedMotion = false } = {}) {
    this.container = container;
    this.bars = bars;
    this.reducedMotion = reducedMotion;
    this.mode = 'idle';
    this.frame = 0;
    this.elements = [];
    container.textContent = '';
    for (let i = 0; i < bars; i += 1) {
      const bar = h('span', { class: 'meter-bar' });
      container.appendChild(bar);
      this.elements.push(bar);
    }
    this.applyStatic('idle');
  }

  setReducedMotion(value) {
    this.reducedMotion = Boolean(value);
    if (this.reducedMotion) this.stopLoop();
    this.setMode(this.mode);
  }

  setMode(mode) {
    this.mode = mode;
    this.stopLoop();
    if (this.reducedMotion || mode === 'idle' || mode === 'off') {
      this.applyStatic(mode);
      return;
    }
    const tick = (now) => {
      if (this.mode !== mode) return;
      this.draw(now / 1000, mode);
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  stopLoop() {
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  applyStatic(mode) {
    const pattern = MODE_STATIC[mode] || MODE_STATIC.idle;
    this.elements.forEach((bar, index) => {
      const value = pattern[index % pattern.length];
      bar.style.transform = `scaleX(${value.toFixed(3)})`;
      bar.classList.toggle('is-on', mode !== 'idle' && mode !== 'off' && value > 0.22);
    });
  }

  draw(t, mode) {
    const count = this.elements.length;
    for (let i = 0; i < count; i += 1) {
      let value;
      if (mode === 'ring') {
        value = 0.2 + 0.72 * Math.abs(Math.sin(t * 10 + i * 1.17));
      } else if (mode === 'connected') {
        value = 0.22 + 0.36 * Math.abs(Math.sin(t * 5 + i * 0.55)) + 0.18 * Math.abs(Math.sin(t * 11 + i * 1.3));
      } else if (mode === 'speaking') {
        value = 0.3 + 0.55 * Math.abs(Math.sin(t * 8 + i * 0.62)) + 0.25 * Math.abs(Math.sin(t * 15 + i * 1.7));
      } else if (mode === 'corrupted') {
        value = 0.25 + 0.7 * Math.abs(Math.sin(t * 17 + i * 2.4) * Math.cos(t * 7 + i * 0.9));
      } else {
        value = 0.12;
      }
      value = clamp(value * (1 - i * 0.025), 0.06, 1);
      const bar = this.elements[i];
      bar.style.transform = `scaleX(${value.toFixed(3)})`;
      bar.classList.toggle('is-on', value > 0.26);
    }
  }
}
