import { h } from './util.js';

const SEGMENTS = {
  '0': 'abcdef',
  '1': 'bc',
  '2': 'abged',
  '3': 'abgcd',
  '4': 'fgbc',
  '5': 'afgcd',
  '6': 'afgecd',
  '7': 'abc',
  '8': 'abcdefg',
  '9': 'abcdfg',
  '-': 'g',
  '?': 'abdfg',
};

const SEG_NAMES = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];

export function renderFrequency(container, value) {
  container.textContent = '';
  container.dataset.freq = value;
  container.setAttribute('aria-label', `Częstotliwość ${value}`);
  for (const char of value) {
    if (char === '.') {
      container.appendChild(h('span', { class: 'freq-dot', attrs: { 'aria-hidden': 'true' } }));
      continue;
    }
    const active = SEGMENTS[char] || SEGMENTS['?'];
    const digit = h('span', {
      class: 'freq-digit',
      dataset: { digit: char },
      attrs: { 'aria-hidden': 'true' },
    });
    for (const seg of SEG_NAMES) {
      digit.appendChild(h('i', { class: `seg seg-${seg}${active.includes(seg) ? ' on' : ''}` }));
    }
    container.appendChild(digit);
  }
}
