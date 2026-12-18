import { h, sleep } from './util.js';

const PROMPT = 'c0dew3ll@localhost:~$ ';

const SCRIPT = [
  { kind: 'cmd', text: 'uname -srm' },
  { kind: 'out', text: 'Linux 6.8.0-codec x86_64' },
  { kind: 'cmd', text: 'ip link show wlan0' },
  { kind: 'out', text: '3: wlan0: <BROADCAST,MULTICAST> mtu 1500 qdisc noop state DOWN mode DEFAULT group default qlen 1000' },
  { kind: 'out', text: '    link/ether 3c:97:0e:14:08:5a brd ff:ff:ff:ff:ff:ff' },
  { kind: 'cmd', text: 'sudo ip link set wlan0 up' },
  { kind: 'out', text: '[sudo] password for c0dew3ll: ********' },
  { kind: 'cmd', text: 'sudo iw dev wlan0 connect FOXHOUND-14085' },
  { kind: 'cmd', text: 'sudo iw dev wlan0 link' },
  { kind: 'out', text: 'Connected to 3c:5a:b4:14:08:55 (on wlan0)' },
  { kind: 'out', text: '        SSID: FOXHOUND-14085' },
  { kind: 'out', text: '        freq: 5180' },
  { kind: 'out', text: '        signal: -41 dBm   tx bitrate: 390.0 MBit/s' },
  { kind: 'cmd', text: 'sudo dhclient -1 wlan0 2>&1 | tail -n 1' },
  { kind: 'out', text: 'bound to 10.85.140.85 -- renewal in 1500 seconds.' },
  { kind: 'cmd', text: 'openssl rand -base64 24 | tee ~/.codec.key' },
  { kind: 'keygen' },
  { kind: 'cmd', text: 'chmod 600 ~/.codec.key' },
  { kind: 'cmd', text: 'nc -lu 14085' },
  { kind: 'out', text: 'listening on 0.0.0.0:14085 (udp)' },
  { kind: 'out', text: 'incoming carrier detected // freq 140.85 // decrypting CODEC handshake...', cls: 'term-line--ok' },
];

export class BootSequence {
  constructor({ elements, ctx, reducedMotion = false, onComplete }) {
    this.screen = elements.screen;
    this.log = elements.log;
    this.status = elements.status;
    this.skipButton = elements.skip;
    this.ctx = ctx;
    this.reducedMotion = Boolean(reducedMotion);
    this.onComplete = onComplete;
    this.started = false;
    this.done = false;
    this.aborted = false;
    this.token = 0;
    this.typeTimer = 0;
    this._escapeKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        this.skip();
      }
    };
    if (this.skipButton) {
      this.skipButton.addEventListener('click', () => this.skip());
    }
  }

  start() {
    if (this.started || this.done) return;
    this.started = true;
    this.token += 1;
    document.addEventListener('keydown', this._escapeKey, true);
    this._run(this.token);
  }

  skip() {
    if (this.done) return;
    this.done = true;
    this.aborted = true;
    this.token += 1;
    this._cleanup();
    this.ctx.actions.ensureKey();
    this.onComplete({ skipped: true });
  }

  _cleanup() {
    clearTimeout(this.typeTimer);
    document.removeEventListener('keydown', this._escapeKey, true);
  }

  _scroll() {
    this.log.scrollTop = this.log.scrollHeight;
  }

  _append(text, cls = 'term-line--out') {
    this.log.appendChild(h('div', { class: `term-line ${cls}`, text }));
    this._scroll();
  }

  async _typeCommand(text) {
    if (!this.reducedMotion) await sleep(130);
    const cmd = h('span', { class: 'term-line--cmd' });
    const cursor = h('span', { class: 'term-cursor' });
    const line = h('div', { class: 'term-line' }, h('span', { class: 'term-prompt', text: PROMPT }), cmd, cursor);
    this.log.appendChild(line);
    this._scroll();
    if (this.reducedMotion) {
      cmd.textContent = text;
      cursor.remove();
      return;
    }
    await new Promise(resolve => {
      let index = 0;
      const tick = () => {
        if (this.aborted || this.done) { resolve(); return; }
        index = Math.min(text.length, index + 2);
        cmd.textContent = text.slice(0, index);
        this._scroll();
        if (index >= text.length) {
          cursor.remove();
          resolve();
        } else {
          this.typeTimer = setTimeout(tick, 15);
        }
      };
      tick();
    });
  }

  async _run(token) {
    for (const step of SCRIPT) {
      if (token !== this.token || this.aborted) return;
      if (step.kind === 'cmd') {
        await this._typeCommand(step.text);
      } else if (step.kind === 'out') {
        if (!this.reducedMotion) await sleep(95);
        if (token !== this.token || this.aborted) return;
        this._append(step.text, step.cls || 'term-line--out');
      } else if (step.kind === 'keygen') {
        if (!this.reducedMotion) await sleep(110);
        const key = this.ctx.actions.generateKey();
        this._append(key, 'term-line--key');
      }
    }
    if (token !== this.token || this.aborted) return;
    if (!this.reducedMotion) await sleep(420);
    if (token !== this.token || this.aborted) return;
    this._complete();
  }

  _complete() {
    if (this.done) return;
    this.done = true;
    this._cleanup();
    if (this.status) this.status.textContent = 'POŁĄCZENIE NAWIĄZANE. OTWIERANIE TERMINALA CODEC...';
    if (this.reducedMotion) {
      this.onComplete({ skipped: false });
      return;
    }
    this.screen.classList.add('is-exiting');
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      this.onComplete({ skipped: false });
    };
    this.screen.addEventListener('animationend', finish, { once: true });
    setTimeout(finish, 460);
  }
}
