import { h, sleep } from './util.js';
import { renderFrequency } from './frequency.js';
import { createTypewriter } from './typewriter.js';
import { getCharacter } from '../content/characters/index.js';
import { HOME_QUOTE, ARCHIVE_INTRO, CONTACT_EMAIL, ARTICLE_GROUPS } from '../content/articles.js';

const FREQ_IDLE = '---.--';

export class Codec {
  constructor({ refs, ctx, characters, audio, meter, reducedMotion = false }) {
    this.refs = refs;
    this.ctx = ctx;
    this.characters = characters;
    this.audio = audio;
    this.meter = meter;
    this.reducedMotion = Boolean(reducedMotion);
    this.mode = 'off';
    this.token = 0;
    this.interrupted = false;
    this.selectedId = null;
    this.channels = [];
    this.current = null;
    this.tw = null;
    this.advance = null;
    this.choice = null;
    this.choiceResolve = null;
    this.choices = [];
    this.choiceIndex = 0;
    this.choicesResolveActive = false;
    this.advanceTimer = null;
    this.channelButtons = new Map();
    this.lastSelectionNote = '';
    this.archiveOpen = false;
    this.hijacked = false;
    this.advanceLockUntil = 0;
    this._hijackTimer = 0;
    this._bindEvents();
  }

  _bindEvents() {
    this.refs.dialogueBox.addEventListener('click', (event) => {
      if (this.mode !== 'dialogue' || this.interrupted) return;
      if (event.target.closest('button') || event.target.closest('a')) return;
      if (event.detail > 1) return;
      if (this.tw && !this.tw.done) {
        event.preventDefault();
        this.tw.finish();
        return;
      }
      if (this.advance) this._advance();
    });
    this.refs.advanceBtn.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (this.mode !== 'dialogue' || this.interrupted) return;
      if (event.detail > 1) return;
      this._advance();
    });
    if (this.refs.archiveBtn) {
      this.refs.archiveBtn.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (this.isStandby()) this.openArchive();
      });
    }
    if (this.refs.archivePanel) {
      this.refs.archivePanel.addEventListener('click', (event) => {
        const back = event.target.closest('[data-archive-back]');
        if (back) {
          event.preventDefault();
          this.closeArchive();
        }
      });
    }
    document.addEventListener('keydown', (event) => this._handleKey(event));
  }

  _handleKey(event) {
    if (this.mode === 'off' || this.interrupted || this.hijacked) return;
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) return;
    if (this.archiveOpen) {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.closeArchive();
      }
      return;
    }
    if (this.mode === 'standby') {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        this._moveSelection(event.key === 'ArrowDown' ? 1 : -1);
      } else if (event.key === 'Enter' || event.key === ' ') {
        if (event.target && event.target.closest && event.target.closest('.channel, .archive-entry')) return;
        event.preventDefault();
        if (this.selectedId) this.startCall(this.selectedId);
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        const index = event.key === 'Home' ? 0 : this.channels.length - 1;
        if (this.channels[index]) this._selectChannel(this.channels[index].id, { focus: true });
      } else if (event.key === 'a' || event.key === 'A') {
        event.preventDefault();
        this.openArchive();
      }
      return;
    }
    if (this.mode === 'ringing') {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.abortCall();
      }
      return;
    }
    if (this.mode === 'dialogue') {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.abortCall();
        return;
      }
      if (this.choicesResolveActive) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          this._moveChoice(event.key === 'ArrowDown' ? 1 : -1);
        } else if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          this._selectChoice(this.choiceIndex);
        } else if (/^[1-9]$/.test(event.key)) {
          event.preventDefault();
          const index = Number(event.key) - 1;
          if (index < this.choices.length) this._selectChoice(index);
        }
        return;
      }
      if (this.tw && !this.tw.done) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          this.tw.finish();
        }
        return;
      }
      if (this.advance && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        this._advance();
      }
    }
  }

  isStandby() {
    return this.mode === 'standby' && !this.interrupted && !this.hijacked && !this.archiveOpen;
  }

  _setHash(hash) {
    try { history.replaceState(null, '', hash); } catch {}
  }

  _setHints(text) {
    this.refs.hints.textContent = text;
  }

  _setLinkState(text) {
    this.refs.linkState.textContent = text;
    this.refs.linkState.dataset.state = text;
  }

  _setFrequency(value) {
    this.refs.hudFreq.textContent = value;
    this.refs.freqDisplay.classList.remove('is-corrupt');
    renderFrequency(this.refs.freqDisplay, value);
    if (!this.reducedMotion) {
      this.refs.freqDisplay.classList.add('is-corrupt');
      setTimeout(() => this.refs.freqDisplay.classList.remove('is-corrupt'), 380);
    }
  }

  _setPortrait(character) {
    const { portraitContact, contactEmpty, captionContact } = this.refs;
    if (character) {
      portraitContact.src = character.portrait;
      portraitContact.alt = character.portraitAlt;
      portraitContact.hidden = false;
      portraitContact.classList.remove('is-visible');
      contactEmpty.hidden = true;
      captionContact.textContent = character.shortName;
    } else {
      portraitContact.hidden = true;
      portraitContact.classList.remove('is-visible');
      contactEmpty.hidden = false;
      captionContact.textContent = 'NO SIGNAL';
    }
  }

  _clearSpeaker() {
    this.refs.colContact.classList.remove('is-speaking');
    this.refs.colSnake.classList.remove('is-speaking');
  }

  _setSpeaker(who) {
    this.refs.colContact.classList.remove('is-speaking');
    this.refs.colSnake.classList.remove('is-speaking');
    if (who === 'contact') this.refs.colContact.classList.add('is-speaking');
    else if (who === 'snake') this.refs.colSnake.classList.add('is-speaking');
  }

  _setLive(on) {
    this.refs.colContact.classList.toggle('is-live', on);
    this.refs.colSnake.classList.toggle('is-live', on);
  }

  _renderChannelList() {
    const list = this.refs.channelList;
    list.textContent = '';
    this.channelButtons.clear();
    for (const character of this.channels) {
      const isSelected = character.id === this.selectedId;
      const isNew = character.id === 'informant' && !(this.ctx.state.visits.informant);
      const button = h('button', {
        class: 'channel',
        type: 'button',
        role: 'option',
        attrs: {
          'aria-selected': String(isSelected),
          tabindex: isSelected ? '0' : '-1',
        },
        onClick: () => {
          if (!this.isStandby()) return;
          this._selectChannel(character.id, { focus: false });
          this.startCall(character.id);
        },
        onFocus: () => {
          if (this.isStandby() && this.selectedId !== character.id) this._selectChannel(character.id, { focus: false });
        },
      },
        h('span', { class: 'channel__freq', text: character.frequency }),
        h('span', { class: 'channel__name' },
          character.menuName,
          isNew ? h('span', { class: 'channel__badge', text: 'NOWY' }) : null,
        ),
        h('span', { class: 'channel__role', text: character.role }),
      );
      this.channelButtons.set(character.id, button);
      list.appendChild(h('li', { attrs: { role: 'none' } }, button));
    }
  }

  _selectChannel(id, { focus = false } = {}) {
    if (!this.isStandby()) return;
    if (!this.channels.some(character => character.id === id)) return;
    this.selectedId = id;
    this.ctx.state.lastChannel = id;
    this.ctx.actions.save();
    for (const [characterId, button] of this.channelButtons) {
      const selected = characterId === id;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    }
    this._renderStandbyPreview();
    if (focus) {
      const button = this.channelButtons.get(id);
      if (button) button.focus({ preventScroll: true });
    }
    this.audio.blip();
    this.ctx.onUserActivity?.();
  }

  _moveSelection(delta) {
    if (!this.channels.length) return;
    const index = Math.max(0, this.channels.findIndex(character => character.id === this.selectedId));
    const next = (index + delta + this.channels.length) % this.channels.length;
    this._selectChannel(this.channels[next].id, { focus: true });
    this.audio.blip();
  }

  _renderStandbyPreview() {
    const selected = getCharacter(this.selectedId) || null;
    this._setPortrait(selected);
    this._clearSpeaker();
    this._setLive(false);
    this._setFrequency(selected ? selected.frequency : FREQ_IDLE);
    this._setLinkState('STANDBY');
  }

  _consumeNote(note) {
    let text = note || '';
    if (this.ctx.state.informantNoticePending) {
      const unlock = 'NOWA CZĘSTOTLIWOŚĆ // 140.48 INFORMANT — KANAŁ ODBLOKOWANY.';
      text = text ? `${text} ${unlock}` : unlock;
      this.ctx.state.informantNoticePending = false;
      this.ctx.actions.save();
    }
    return text;
  }

  showStandby({ note = '', focus = true } = {}) {
    this.token += 1;
    this._releasePending();
    this.hijacked = false;
    this.archiveOpen = false;
    this.advanceLockUntil = 0;
    clearTimeout(this._hijackTimer);
    this.refs.screen.classList.remove('is-hijacked', 'is-hijack-enter', 'is-mirrored');
    this.refs.freqDisplay.classList.remove('is-hijacked');
    if (this.refs.hijackPanel) {
      this.refs.hijackPanel.hidden = true;
      this.refs.hijackPanel.textContent = '';
    }
    if (this.refs.archivePanel) {
      this.refs.archivePanel.hidden = true;
      this.refs.archivePanel.textContent = '';
    }
    this.mode = 'standby';
    this.current = null;
    this.choices = [];
    this.choiceIndex = 0;
    this.channels = this.characters
      .filter(character => this.ctx.state.unlocked.includes(character.id))
      .sort((a, b) => parseFloat(a.frequency) - parseFloat(b.frequency));
    if (!this.channels.some(character => character.id === this.selectedId)) {
      const remembered = this.ctx.state.lastChannel;
      this.selectedId = this.channels.some(character => character.id === remembered)
        ? remembered
        : (this.channels[0] ? this.channels[0].id : null);
    }
    this.refs.channelMenu.hidden = false;
    this.refs.callPanel.hidden = true;
    this.refs.choices.hidden = true;
    this.refs.advanceRow.hidden = true;
    this._renderChannelList();
    this._renderStandbyPreview();
    const resolvedNote = this._consumeNote(note);
    this.lastSelectionNote = resolvedNote;
    this.refs.channelNote.textContent = resolvedNote || 'Wybrany kanał gotowy. Naciśnij ENTER, aby nawiązać połączenie.';
    this.meter.setMode('idle');
    this._setHints('↑ ↓ WYBÓR KANAŁU  ·  ENTER / DOTYK — POŁĄCZ  ·  A — ARTYKUŁY');
    this._setHash('#codec');
    if (focus) {
      const button = this.channelButtons.get(this.selectedId);
      if (button) button.focus({ preventScroll: true });
    }
    this.ctx.onStandby?.();
  }

  _buildArchive() {
    const panel = this.refs.archivePanel;
    panel.textContent = '';
    const groupNodes = ARTICLE_GROUPS.map(group => {
      const items = group.articles.map((article, index) => h('li', null,
        h('a', {
          class: 'archive__link',
          href: article.url,
          attrs: { target: '_blank', rel: 'noopener noreferrer' },
        },
          h('span', { class: 'archive__index', text: String(index + 1).padStart(2, '0') }),
          h('span', { class: 'archive__link-title', text: article.title }),
          h('span', { class: 'archive__source', text: `${article.source} ↗` }),
        ),
      ));
      return h('section', { class: 'archive__group' },
        h('h3', { class: 'archive__group-label', text: group.label }),
        h('ul', { class: 'archive__list' }, ...items),
      );
    });
    const root = h('div', { class: 'archive' },
      h('div', { class: 'archive__head' },
        h('h2', { class: 'archive__head-title', text: 'ARCHIWUM ARTYKUŁÓW' }),
        h('span', { text: 'DOKUMENTY // MEDIUM' }),
      ),
      h('p', { class: 'archive__quote', text: HOME_QUOTE }),
      h('p', { class: 'archive__intro', text: ARCHIVE_INTRO }),
      h('div', { class: 'archive__groups' }, ...groupNodes),
      h('div', { class: 'archive__footer' },
        h('span', null, 'Kontakt: ', h('a', { class: 'archive__mail', href: `mailto:${CONTACT_EMAIL}` }, CONTACT_EMAIL)),
        h('button', { class: 'archive__back', type: 'button', attrs: { 'data-archive-back': '' } }, 'WRÓĆ DO MENU [ESC]'),
      ),
    );
    panel.appendChild(root);
  }

  openArchive() {
    if (this.mode !== 'standby' || this.interrupted || this.hijacked || this.archiveOpen) return false;
    this.archiveOpen = true;
    this.refs.channelMenu.hidden = true;
    this.refs.callPanel.hidden = true;
    if (this.refs.hijackPanel) this.refs.hijackPanel.hidden = true;
    this.refs.choices.hidden = true;
    this.refs.advanceRow.hidden = true;
    this._buildArchive();
    this.refs.archivePanel.hidden = false;
    this.refs.dialogueBox.scrollTop = 0;
    this._setFrequency(FREQ_IDLE);
    this._setLinkState('ARCHIVE');
    this._setHints('ESC — POWRÓT DO MENU  ·  TAB / ENTER — OTWÓRZ ARTYKUŁ');
    this._clearSpeaker();
    this._setLive(false);
    this.meter.setMode('idle');
    if (this.refs.srStatus) this.refs.srStatus.textContent = 'Otwarto archiwum artykułów.';
    this.ctx.onUserActivity?.();
    const firstLink = this.refs.archivePanel.querySelector('.archive__link');
    if (firstLink) firstLink.focus({ preventScroll: true });
    return true;
  }

  closeArchive({ focus = true } = {}) {
    if (!this.archiveOpen) return;
    this.archiveOpen = false;
    this.refs.archivePanel.hidden = true;
    this.refs.archivePanel.textContent = '';
    this.refs.channelMenu.hidden = false;
    this._renderStandbyPreview();
    this._setHints('↑ ↓ WYBÓR KANAŁU  ·  ENTER / DOTYK — POŁĄCZ  ·  A — ARTYKUŁY');
    if (this.refs.srStatus) this.refs.srStatus.textContent = 'Powrót do menu kanałów.';
    if (focus) {
      const button = this.channelButtons.get(this.selectedId);
      if (button) button.focus({ preventScroll: true });
    }
    this.ctx.onStandby?.();
  }

  beginHijack() {
    if (this.mode !== 'standby' || this.hijacked) return false;
    this.hijacked = true;
    this.archiveOpen = false;
    this.refs.channelMenu.hidden = true;
    this.refs.callPanel.hidden = true;
    if (this.refs.archivePanel) {
      this.refs.archivePanel.hidden = true;
      this.refs.archivePanel.textContent = '';
    }
    this.refs.choices.hidden = true;
    this.refs.advanceRow.hidden = true;
    if (this.refs.hijackPanel) {
      this.refs.hijackPanel.hidden = false;
      this.refs.hijackPanel.textContent = '';
    }
    const img = this.refs.portraitContact;
    img.src = 'assets/portraits/mantis.svg';
    img.alt = 'Portret: Psycho Mantis';
    img.hidden = false;
    img.classList.remove('is-visible');
    this.refs.contactEmpty.hidden = true;
    this.refs.captionContact.textContent = 'PSYCHO MANTIS';
    this._clearSpeaker();
    this._setSpeaker('contact');
    this._setLive(true);
    this._setFrequency('140.85');
    this.refs.freqDisplay.classList.add('is-hijacked');
    this._setLinkState('SIGNAL HIJACKED');
    this.meter.setMode('corrupted');
    this._setHints('ENTER / DOTYK — ZATWIERDŹ  ·  ESC — ZAMKNIJ');
    this.refs.screen.classList.remove('is-hijack-enter', 'is-mirrored');
    void this.refs.screen.offsetWidth;
    this.refs.screen.classList.add('is-hijacked', 'is-hijack-enter');
    clearTimeout(this._hijackTimer);
    this._hijackTimer = setTimeout(() => this.refs.screen.classList.remove('is-hijack-enter'), 720);
    this.refs.dialogueBox.scrollTop = 0;
    if (this.refs.srStatus) this.refs.srStatus.textContent = 'Psycho Mantis przejął terminal CODEC.';
    return true;
  }

  endHijack() {
    if (!this.hijacked) return;
    this.hijacked = false;
    clearTimeout(this._hijackTimer);
    this.refs.screen.classList.remove('is-hijacked', 'is-hijack-enter', 'is-mirrored');
    this.refs.freqDisplay.classList.remove('is-hijacked');
    if (this.refs.hijackPanel) {
      this.refs.hijackPanel.hidden = true;
      this.refs.hijackPanel.textContent = '';
    }
    this._clearSpeaker();
    this._setLive(false);
    this.meter.setMode('idle');
  }

  _releasePending() {
    if (this.tw && !this.tw.done) this.tw.finish();
    this.tw = null;
    if (this.advance) {
      const advance = this.advance;
      this.advance = null;
      advance();
    }
    if (this.choiceResolve) {
      const resolve = this.choiceResolve;
      this.choiceResolve = null;
      this.choice = null;
      resolve(null);
    }
    this.choices = [];
    this.choicesResolveActive = false;
  }

  async startCall(characterId, { auto = false } = {}) {
    if (!this.isStandby()) return false;
    const character = getCharacter(characterId);
    if (!character || !this.ctx.state.unlocked.includes(characterId)) return false;
    const token = ++this.token;
    this.advanceLockUntil = 0;
    this.mode = 'ringing';
    this.interrupted = false;
    this.current = character;
    this.selectedId = characterId;
    this.ctx.actions.save();
    this.ctx.onCallStart?.();
    this.refs.channelMenu.hidden = true;
    if (this.refs.archivePanel) {
      this.refs.archivePanel.hidden = true;
      this.refs.archivePanel.textContent = '';
    }
    if (this.refs.hijackPanel) {
      this.refs.hijackPanel.hidden = true;
      this.refs.hijackPanel.textContent = '';
    }
    this.refs.callPanel.hidden = false;
    this.refs.choices.hidden = true;
    this.refs.advanceRow.hidden = true;
    this.refs.speakerTag.textContent = '';
    this.refs.lineText.textContent = '';
    this.refs.channelNote.textContent = '';
    this._setPortrait(character);
    this._clearSpeaker();
    this._setLive(false);
    this._setFrequency(character.frequency);
    this._setLinkState('RINGING...');
    this.meter.setMode('ring');
    this._setHints('WYWOŁYWANIE...  ·  ESC — ANULUJ');
    this._setHash(`#call/${character.frequency}`);
    this.audio.ring();
    if (this.refs.srStatus) this.refs.srStatus.textContent = `Wywoływanie kanału ${character.frequency}.`;
    await sleep(this.reducedMotion ? 320 : 1350);
    if (token !== this.token || this.mode !== 'ringing') return false;
    this.mode = 'dialogue';
    this.audio.connectChirp();
    this._setLive(true);
    this._setLinkState('CONNECTED');
    this.meter.setMode('connected');
    await this._runDialogue(character, token);
    return true;
  }

  async _runDialogue(character, token) {
    let nodeId = typeof character.start === 'function' ? character.start(this.ctx) : 'intro';
    let guard = 0;
    while (nodeId && guard < 48 && token === this.token) {
      guard += 1;
      const node = character.nodes[nodeId];
      if (!node) break;
      if (typeof node.onEnter === 'function') node.onEnter(this.ctx);
      const lines = node.lines || [];
      for (const rawLine of lines) {
        if (token !== this.token) return;
        const who = rawLine.who || 'contact';
        const rawText = typeof rawLine.text === 'function' ? rawLine.text(this.ctx) : rawLine.text;
        await this._playLine(who, String(rawText), token);
        if (token !== this.token) return;
      }
      let nextId = null;
      const choices = Array.isArray(node.choices)
        ? node.choices.filter(choice => !choice.when || choice.when(this.ctx))
        : [];
      if (choices.length) {
        const chosen = await this._waitChoice(choices, token);
        if (token !== this.token) return;
        if (!chosen) {
          this.endCall({ aborted: true });
          return;
        }
        if (typeof chosen.effect === 'function') chosen.effect(this.ctx);
        nextId = typeof chosen.next === 'function' ? chosen.next(this.ctx) : chosen.next;
      } else {
        nextId = typeof node.next === 'function' ? node.next(this.ctx) : node.next;
      }
      nodeId = nextId;
    }
    if (token === this.token) this.endCall();
  }

  async _playLine(who, text, token) {
    const character = this.current;
    const label = who === 'contact' ? (character ? character.shortName : 'CONTACT') : who === 'snake' ? 'SNAKE' : 'SYSTEM';
    this.refs.speakerTag.textContent = label;
    this._setSpeaker(who);
    this.refs.lineText.textContent = '';
    this.refs.choices.hidden = true;
    this.refs.advanceRow.hidden = true;
    if (this.refs.advanceRow.contains(document.activeElement)) this.refs.advanceBtn.blur();
    this.meter.setMode('speaking');
    this.audio.textStart();
    this._setHints('ENTER / DOTYK — POMIŃ TEKST  ·  ESC — ROZŁĄCZ');
    if (this.reducedMotion) {
      this.refs.lineText.textContent = text;
    } else {
      this.tw = createTypewriter(this.refs.lineText, text, { cps: 46 });
      await this.tw.promise;
    }
    if (token !== this.token) return;
    this.tw = null;
    this.meter.setMode('connected');
    if (this.refs.srStatus) this.refs.srStatus.textContent = `${label}: ${text}`;
    this.refs.advanceRow.hidden = false;
    this._setHints('ENTER / DOTYK — DALEJ  ·  ESC — ROZŁĄCZ');
    await new Promise(resolve => {
      this.advance = () => resolve();
    });
    this.refs.advanceRow.hidden = true;
    if (this.refs.advanceRow.contains(document.activeElement)) this.refs.advanceBtn.blur();
  }

  _advance() {
    if (!this.advance) return;
    const now = performance.now();
    if (now < this.advanceLockUntil) return;
    this.advanceLockUntil = now + 140;
    const advance = this.advance;
    this.advance = null;
    advance();
  }

  async _waitChoice(choices, token) {
    this.choices = choices;
    this.choiceIndex = 0;
    const container = this.refs.choices;
    container.textContent = '';
    container.hidden = false;
    const buttons = choices.map((choice, index) => {
      const button = h('button', {
        class: 'choice',
        type: 'button',
        onClick: (event) => {
          event.preventDefault();
          event.stopPropagation();
          this._selectChoice(index);
        },
        onMouseenter: () => this._highlightChoice(index),
      },
        h('span', { class: 'choice__key', text: `[${index + 1}]` }),
        h('span', { text: choice.text }),
      );
      container.appendChild(button);
      return button;
    });
    this._highlightChoice(0, { focus: true });
    this._setHints('↑ ↓ WYBÓR  ·  ENTER ZATWIERDŹ  ·  1–9 SKRÓT  ·  ESC — ROZŁĄCZ');
    if (this.refs.srStatus) this.refs.srStatus.textContent = `Wybierz odpowiedź: ${choices.map((choice, index) => `${index + 1}. ${choice.text}`).join(' ')}`;
    return new Promise(resolve => {
      this.choicesResolveActive = true;
      this.choiceResolve = (chosen) => {
        this.choiceResolve = null;
        this.choicesResolveActive = false;
        this.choice = null;
        this.choices = [];
        container.hidden = true;
        container.textContent = '';
        this.refs.choices.hidden = true;
        resolve(chosen);
      };
    });
  }

  _highlightChoice(index, { focus = false } = {}) {
    if (!this.choices.length) return;
    this.choiceIndex = (index + this.choices.length) % this.choices.length;
    const buttons = this.refs.choices.querySelectorAll('.choice');
    buttons.forEach((button, buttonIndex) => {
      const selected = buttonIndex === this.choiceIndex;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-current', selected ? 'true' : 'false');
      if (selected && focus) button.focus({ preventScroll: true });
    });
    this.audio.blip();
  }

  _moveChoice(delta) {
    this._highlightChoice(this.choiceIndex + delta, { focus: true });
  }

  _selectChoice(index) {
    if (!this.choiceResolve || index < 0 || index >= this.choices.length) return;
    const chosen = this.choices[index];
    const resolve = this.choiceResolve;
    resolve(chosen);
  }

  abortCall() {
    if (this.mode !== 'dialogue' && this.mode !== 'ringing') return;
    this.endCall({ aborted: true });
  }

  endCall({ aborted = false } = {}) {
    if (this.mode !== 'dialogue' && this.mode !== 'ringing') return;
    const character = this.current;
    this.mode = 'ended';
    this.token += 1;
    this._releasePending();
    this.audio.disconnect();
    this.meter.setMode('idle');
    this._setSpeaker(null);
    this._setLive(false);
    this._setLinkState(aborted ? 'CALL ABORTED' : 'CALL ENDED');
    this.refs.choices.hidden = true;
    this.refs.choices.textContent = '';
    this.refs.channelMenu.hidden = true;
    this.refs.callPanel.hidden = false;
    this.refs.advanceRow.hidden = true;
    this.refs.speakerTag.textContent = 'SYSTEM';
    this.refs.lineText.textContent = aborted ? 'POŁĄCZENIE PRZERWANE.' : 'POŁĄCZENIE ZAKOŃCZONE.';
    this._setHints('');
    this._setHash('#codec');
    if (character) this.ctx.actions.recordCall(character.id, { aborted });
    this.current = null;
    const token = this.token;
    setTimeout(() => {
      if (this.mode !== 'ended' || token !== this.token) return;
      this.showStandby({
        note: aborted ? 'Połączenie przerwane.' : `Połączenie z ${character ? character.shortName : 'kontaktem'} zakończone.`,
      });
      this.ctx.onCallEnded?.({ character, aborted });
    }, this.reducedMotion ? 160 : 820);
  }

  setInterrupted(value) {
    const next = Boolean(value);
    if (this.interrupted === next) return;
    this.interrupted = next;
    if (next) {
      this.meter.setMode('corrupted');
      return;
    }
    if (this.hijacked) this.endHijack();
    if (this.mode === 'standby') {
      this.showStandby({ note: 'POŁĄCZENIE ZAKŁÓCONE // PSYCHO MANTIS' });
    }
  }
}
