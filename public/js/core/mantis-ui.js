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
  constructor({ ctx, panel, audio, reducedMotion = false }) {
    this.ctx = ctx;
    this.panel = panel;
    this.audio = audio;
    this.reducedMotion = Boolean(reducedMotion);
    this.session = null;
  }

  open({ title = 'PSYCHO MANTIS', kicker = 'PSYCHIC INTERFERENCE // SIGNAL HIJACKED', quote = '' } = {}) {
    if (this.session) this.disposeSession();
    this.ctx.codec?.beginHijack?.();
    document.getElementById('app')?.classList.add('is-interrupted');

    const sensorBars = Array.from({ length: 9 }, (_, index) => h('i', {
      class: index % 3 === 0 ? 'is-on' : '',
    }));
    const head = h('div', { class: 'hijack__head' },
      h('div', { class: 'hijack__labels' },
        h('span', { class: 'hijack__kicker', text: kicker }),
        h('span', { class: 'hijack__title', text: title }),
      ),
      h('div', { class: 'hijack__sensor', attrs: { 'aria-hidden': 'true' } }, sensorBars),
    );
    const quoteNode = h('p', { class: 'hijack__quote', text: quote });
    const body = h('div', { class: 'hijack__body' });
    const actions = h('div', { class: 'hijack__actions' });
    const root = h('div', { class: 'hijack is-entering' }, head, quoteNode, body, actions);

    this.panel.hidden = false;
    this.panel.textContent = '';
    this.panel.appendChild(root);
    root.addEventListener('animationend', () => root.classList.remove('is-entering'), { once: true });

    if (this.audio) {
      this.audio.staticBurst(0.5, 0.09);
      this.audio.glitch();
    }

    const session = new MantisSession(this, { root, body, actions, quote: quoteNode, title });
    this.session = session;
    return session;
  }

  disposeSession() {
    if (this.session) this.session.dispose();
    this.session = null;
  }

  closeImmediate() {
    this.disposeSession();
    if (this.panel) {
      this.panel.hidden = true;
      this.panel.textContent = '';
    }
    document.getElementById('app')?.classList.remove('is-interrupted');
    this.ctx.codec?.endHijack?.();
  }

  async close() {
    this.disposeSession();
    if (!this.reducedMotion) await new Promise(resolve => setTimeout(resolve, 120));
    if (this.panel) {
      this.panel.hidden = true;
      this.panel.textContent = '';
    }
    document.getElementById('app')?.classList.remove('is-interrupted');
    this.ctx.codec?.endHijack?.();
  }
}
