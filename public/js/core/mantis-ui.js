import { h } from './util.js';

class MantisSession {
  constructor(ui, { root, body, actions, quote, title }) {
    this.ui = ui;
    this.root = root;
    this.body = body;
    this.actions = actions;
    this.quote = quote;
    this.title = title;
    this.cleanups = [];
    this.disposed = false;
  }

  add(node) {
    this.body.appendChild(node);
    return node;
  }

  setQuote(text) {
    this.quote.textContent = text;
  }

  clearActions() {
    this.actions.textContent = '';
  }

  waitForActivate({ label = 'WYKONAJ [ENTER]', hint = '' } = {}) {
    return new Promise(resolve => {
      this.clearActions();
      let settled = false;
      const finish = (result) => {
        if (settled) return;
        settled = true;
        document.removeEventListener('keydown', onKey, true);
        finishElement.remove();
        cleanup();
        resolve(result);
      };
      const onKey = (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          event.stopPropagation();
          finish('active');
        } else if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          finish('cancelled');
        }
      };
      const button = h('button', {
        class: 'mantis-btn',
        type: 'button',
        onClick: () => finish('active'),
        text: label,
      });
      const hintNode = hint ? h('p', { class: 'mantis__hint', text: hint }) : null;
      const escNode = h('p', { class: 'mantis__esc', text: 'ESC — przerwij połączenie' });
      const finishElement = h('div', { class: 'mantis__prompt' }, hintNode, escNode);
      const cleanup = () => {
        if (hintNode) hintNode.remove();
        escNode.remove();
      };
      this.actions.appendChild(button);
      this.actions.appendChild(finishElement);
      this.cleanups.push(() => finish('cancelled'));
      document.addEventListener('keydown', onKey, true);
    });
  }

  waitForDismiss({ autoMs = 0, label = 'ZAMKNIJ [ENTER]' } = {}) {
    return new Promise(resolve => {
      this.clearActions();
      let settled = false;
      let timer = 0;
      const finish = (result) => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        document.removeEventListener('keydown', onKey, true);
        button.remove();
        resolve(result);
      };
      const onKey = (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          event.stopPropagation();
          finish('closed');
        } else if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          finish('closed');
        }
      };
      const button = h('button', {
        class: 'mantis-btn',
        type: 'button',
        onClick: () => finish('closed'),
        text: label,
      });
      this.actions.appendChild(button);
      this.cleanups.push(() => finish('cancelled'));
      document.addEventListener('keydown', onKey, true);
      if (autoMs > 0) timer = setTimeout(() => finish('timeout'), autoMs);
    });
  }

  async close() {
    await this.ui.close();
  }

  dispose() {
    this.disposed = true;
    this.cleanups.forEach(fn => { try { fn(); } catch {} });
    this.cleanups = [];
  }
}

export class MantisUI {
  constructor({ layer, audio, reducedMotion = false }) {
    this.layer = layer;
    this.audio = audio;
    this.reducedMotion = Boolean(reducedMotion);
    this.session = null;
  }

  open({ title = 'PSYCHO MANTIS', kicker = 'PSYCHIC INTERFERENCE // SIGNAL HIJACKED', quote = '' } = {}) {
    if (this.session) this.closeImmediate();
    this.layer.hidden = false;
    const sensorBars = Array.from({ length: 9 }, (_, index) => h('i', {
      class: index % 3 === 0 ? 'is-on' : '',
    }));
    const sensor = h('div', { class: 'mantis__sensor', attrs: { 'aria-hidden': 'true' } }, sensorBars);
    const head = h('div', { class: 'mantis__head' },
      h('span', { class: 'mantis__kicker', text: kicker }),
      sensor,
    );
    const quoteNode = h('p', { class: 'mantis__quote', text: quote });
    const body = h('div', { class: 'mantis__body' });
    const copy = h('div', { class: 'mantis__copy' },
      h('h2', { class: 'mantis__title', text: title }),
      quoteNode,
      body,
    );
    const figure = h('div', { class: 'mantis__figure' },
      h('img', { src: 'assets/portraits/mantis.svg', alt: 'Portret: Psycho Mantis', decoding: 'async' }),
    );
    const actions = h('div', { class: 'mantis__actions' });
    const root = h('div', {
      class: 'mantis is-entering',
      attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    }, head, copy, figure, actions);
    this.layer.textContent = '';
    this.layer.appendChild(root);
    document.getElementById('app')?.classList.add('is-interrupted');
    if (this.audio) {
      this.audio.staticBurst(0.5, 0.09);
      this.audio.glitch();
    }
    root.addEventListener('animationend', () => root.classList.remove('is-entering'), { once: true });
    const session = new MantisSession(this, { root, body, actions, quote: quoteNode, title });
    this.session = session;
    return session;
  }

  closeImmediate() {
    if (this.session) this.session.dispose();
    this.session = null;
    this.layer.hidden = true;
    this.layer.textContent = '';
    document.getElementById('app')?.classList.remove('is-interrupted');
  }

  async close() {
    if (this.session) this.session.dispose();
    this.session = null;
    if (!this.reducedMotion) await new Promise(resolve => setTimeout(resolve, 140));
    this.layer.hidden = true;
    this.layer.textContent = '';
    document.getElementById('app')?.classList.remove('is-interrupted');
  }
}
