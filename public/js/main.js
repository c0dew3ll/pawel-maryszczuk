import { CHARACTERS } from './content/characters/index.js';
import { INTERACTIONS } from './content/interactions/index.js';
import { loadState, saveState, resetPersistedState } from './core/state.js';
import { CodecAudio } from './core/audio.js';
import { SignalMeter } from './core/signal-meter.js';
import { generateKey } from './core/keygen.js';
import { copyText } from './core/clipboard.js';
import { prefersReducedMotion } from './core/util.js';
import { BootSequence } from './core/boot.js';
import { Codec } from './core/codec.js';
import { MantisUI } from './core/mantis-ui.js';
import { InteractionEngine } from './core/interactions.js';

const $ = id => document.getElementById(id);
const state = loadState();
const reducedMotion = prefersReducedMotion();
const save = () => saveState(state);
const audio = new CodecAudio(state.muted);

const app = $('app');
const gateScreen = $('gate-screen');
const bootScreen = $('boot-screen');
const codecScreen = $('codec-screen');
const hudFreq = $('hud-freq');
const audioToggle = $('audio-toggle');
const gateButton = $('initiate-btn');
const gateArchive = $('gate-archive');
const bootLog = $('boot-log');
const bootStatus = $('boot-status');
const bootSkip = $('boot-skip');
const srStatus = $('sr-status');
const hijackPanel = $('hijack-panel');

const meter = new SignalMeter($('level-meter'), { bars: 11, reducedMotion });

const ctx = {
  state,
  reducedMotion,
  audio,
  copy: copyText,
  codec: null,
  mantis: null,
  engine: null,
  actions: {
    save,
    generateKey() {
      state.key = generateKey();
      return state.key;
    },
    ensureKey() {
      if (!state.key) state.key = generateKey();
      return state.key;
    },
    getKey() {
      return state.key || null;
    },
    recordCall(characterId, { aborted = false } = {}) {
      if (aborted) return;
      state.visits[characterId] = (state.visits[characterId] || 0) + 1;
      state.completedCalls = (state.completedCalls || 0) + 1;
      save();
    },
    unlockContact(characterId) {
      if (!state.unlocked.includes(characterId)) {
        state.unlocked.push(characterId);
        state.informantNoticePending = true;
        save();
      }
    },
    isUnlocked(characterId) {
      return state.unlocked.includes(characterId);
    },
    setFlag(name, value) {
      state.flags[name] = Boolean(value);
      save();
    },
    goHome() {
      window.location.assign('/');
    },
  },
  onUserActivity() {
    engine.resetIdle();
  },
  onStandby() {
    engine.resetIdle();
  },
  onCallStart() {
    engine.cancelIdle();
  },
  onCallEnded({ aborted }) {
    if (aborted) return;
    setTimeout(() => {
      engine.maybeTrigger('call-end');
    }, 700);
  },
  onInteractionFinished() {
    engine.resetIdle();
  },
};

const mantis = new MantisUI({ ctx, panel: hijackPanel, audio, reducedMotion });
ctx.mantis = mantis;

const codec = new Codec({
  refs: {
    screen: codecScreen,
    colContact: $('col-contact'),
    frameContact: $('frame-contact'),
    portraitContact: $('portrait-contact'),
    contactEmpty: $('contact-empty'),
    captionContact: $('caption-contact'),
    colSnake: $('col-snake'),
    frameSnake: $('frame-snake'),
    portraitSnake: $('portrait-snake'),
    captionSnake: $('caption-snake'),
    levelMeter: $('level-meter'),
    freqDisplay: $('freq-display'),
    linkState: $('link-state'),
    dialogueBox: $('dialogue-box'),
    channelMenu: $('channel-menu'),
    channelList: $('channel-list'),
    channelNote: $('channel-note'),
    archiveBtn: $('archive-btn'),
    archivePanel: $('archive-panel'),
    callPanel: $('call-panel'),
    speakerTag: $('speaker-tag'),
    lineText: $('line-text'),
    advanceRow: $('advance-row'),
    advanceBtn: $('advance-btn'),
    choices: $('choices'),
    hijackPanel,
    hints: $('codec-hints'),
    hudFreq,
    srStatus,
  },
  ctx,
  characters: CHARACTERS,
  audio,
  meter,
  reducedMotion,
});
ctx.codec = codec;

const engine = new InteractionEngine({
  interactions: INTERACTIONS,
  ctx,
  cooldownMs: 45000,
  idleMs: 42000,
  onFinished() {
    ctx.onInteractionFinished();
  },
});
ctx.engine = engine;

const boot = new BootSequence({
  elements: {
    screen: bootScreen,
    log: bootLog,
    status: bootStatus,
    skip: bootSkip,
  },
  ctx,
  reducedMotion,
  onComplete({ skipped }) {
    enterCodec(skipped);
  },
});

function updateAudioButton() {
  audioToggle.textContent = state.muted ? 'AUDIO OFF' : 'AUDIO ON';
  audioToggle.setAttribute('aria-pressed', String(!state.muted));
}

audioToggle.addEventListener('click', () => {
  state.muted = !state.muted;
  audio.setMuted(state.muted);
  save();
  updateAudioButton();
});

let bootStarted = false;

function beginBoot() {
  if (bootStarted) return;
  bootStarted = true;
  audio.unlock();
  gateScreen.classList.add('hidden');
  bootScreen.classList.remove('hidden');
  app.dataset.phase = 'boot';
  boot.start();
}

function beginArchivePreview() {
  if (bootStarted) return;
  bootStarted = true;
  audio.unlock();
  gateScreen.classList.add('hidden');
  bootScreen.classList.add('hidden');
  app.dataset.phase = 'codec';
  codecScreen.classList.remove('hidden');
  codecScreen.classList.add('is-entering');
  setTimeout(() => codecScreen.classList.remove('is-entering'), 500);
  codec.showStandby({ focus: false, note: 'ARCHIWUM ARTYKUŁÓW // TRYB PODGLĄDU' });
  codec.openArchive();
}

function enterCodec(skipped) {
  app.dataset.phase = 'codec';
  gateScreen.classList.add('hidden');
  bootScreen.classList.add('hidden');
  bootScreen.classList.remove('is-exiting');
  codecScreen.classList.remove('hidden');
  codecScreen.classList.add('is-entering');
  setTimeout(() => codecScreen.classList.remove('is-entering'), 500);
  codec.showStandby({ note: skipped ? 'INTRO POMINIĘTE. TERMINAL CODEC GOTOWY.' : '' });
  if (!state.autoCallDone) {
    state.autoCallDone = true;
    save();
    setTimeout(() => {
      if (codec.isStandby()) codec.startCall('campbell', { auto: true });
    }, 650);
  }
}

gateButton.addEventListener('click', beginBoot);
gateArchive?.addEventListener('click', beginArchivePreview);

document.addEventListener('keydown', (event) => {
  if (app.dataset.phase === 'gate' && !bootStarted) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      beginBoot();
    } else if (event.key === 'a' || event.key === 'A') {
      event.preventDefault();
      beginArchivePreview();
    }
  }
});

window.addEventListener('pagehide', () => {
  engine.cancelIdle();
  meter.stopLoop();
});

updateAudioButton();
audioToggle.setAttribute('aria-pressed', String(!state.muted));

window.__CODEC__ = {
  state,
  ctx,
  codec,
  engine,
  boot,
  characters: CHARACTERS,
  interactions: INTERACTIONS,
  startCall(characterId) {
    return codec.startCall(characterId);
  },
  trigger(interactionOrId) {
    const interaction = typeof interactionOrId === 'string'
      ? INTERACTIONS.find(item => item.id === interactionOrId)
      : interactionOrId;
    if (interaction) return engine.trigger(interaction, 'debug');
    return engine.maybeTrigger('debug', { force: true });
  },
  openArchive() {
    return codec.openArchive();
  },
  skipBoot() {
    if (app.dataset.phase === 'gate') beginBoot();
    if (app.dataset.phase === 'boot') boot.skip();
  },
  reset() {
    resetPersistedState();
    window.location.assign('/');
  },
};
