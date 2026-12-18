const STORAGE_KEY = 'codec.state.v3';

const LEGACY_IDS = { deepthroat: 'informant' };
const DEFAULT_UNLOCKED = ['campbell', 'mei-ling', 'otacon', 'nastasha'];

function remapId(id) {
  return LEGACY_IDS[id] || id;
}

function defaults() {
  return {
    muted: false,
    visits: {},
    completedCalls: 0,
    flags: {},
    mantisTotal: 0,
    mantisLastAt: 0,
    mantisCallMark: 0,
    mantisSeen: {},
    unlocked: [...DEFAULT_UNLOCKED],
    autoCallDone: false,
    lastChannel: null,
    informantNoticePending: false,
  };
}

export function loadState() {
  const base = defaults();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) || {};
    const merged = { ...base, ...parsed };
    merged.visits = { ...base.visits };
    for (const [id, count] of Object.entries(parsed.visits || {})) {
      merged.visits[remapId(id)] = count;
    }
    merged.flags = { ...base.flags, ...(parsed.flags || {}) };
    merged.mantisSeen = { ...base.mantisSeen, ...(parsed.mantisSeen || {}) };
    const unlocked = Array.isArray(parsed.unlocked) ? parsed.unlocked.map(remapId) : base.unlocked;
    merged.unlocked = [...new Set(unlocked)];
    merged.lastChannel = parsed.lastChannel ? remapId(parsed.lastChannel) : null;
    merged.informantNoticePending = Boolean(parsed.informantNoticePending ?? parsed.deepthroatNoticePending ?? false);
    delete merged.deepthroatNoticePending;
    return merged;
  } catch {
    return base;
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      muted: state.muted,
      visits: state.visits,
      completedCalls: state.completedCalls,
      flags: state.flags,
      mantisTotal: state.mantisTotal,
      mantisLastAt: state.mantisLastAt,
      mantisCallMark: state.mantisCallMark,
      mantisSeen: state.mantisSeen,
      unlocked: state.unlocked,
      autoCallDone: state.autoCallDone,
      lastChannel: state.lastChannel,
      informantNoticePending: Boolean(state.informantNoticePending),
    }));
  } catch {
  }
}

export function resetPersistedState() {
  try { localStorage.removeItem(STORAGE_KEY); } catch {
  }
}
