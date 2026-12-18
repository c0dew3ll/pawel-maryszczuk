const STORAGE_KEY = 'codec.state.v3';

const DEFAULT_UNLOCKED = ['campbell', 'mei-ling', 'otacon', 'nastasha'];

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
    deepthroatNoticePending: false,
  };
}

export function loadState() {
  const base = defaults();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    return {
      ...base,
      ...parsed,
      visits: { ...base.visits, ...(parsed.visits || {}) },
      flags: { ...base.flags, ...(parsed.flags || {}) },
      mantisSeen: { ...base.mantisSeen, ...(parsed.mantisSeen || {}) },
      unlocked: Array.isArray(parsed.unlocked) ? parsed.unlocked : base.unlocked,
    };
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
      deepthroatNoticePending: state.deepthroatNoticePending,
    }));
  } catch {
  }
}

export function resetPersistedState() {
  try { localStorage.removeItem(STORAGE_KEY); } catch {
  }
}
