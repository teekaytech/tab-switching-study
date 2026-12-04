// Event logger. Every timestamp is performance.now() read inside the event
// handler (milliseconds since page load, sub-millisecond resolution), plus a
// wall-clock time for reference. Data is mirrored to localStorage so a crash or
// accidental reload does not lose a session.

const STORE_PREFIX = 'tabstudy:';

class Logger {
  constructor() {
    this.reset({});
  }

  reset(meta) {
    this.meta = { ...meta, createdAt: new Date().toISOString(), userAgent: navigator.userAgent };
    this.events = [];
    this.trials = [];
    this.questionnaires = {};
    this.context = {};
    this.listeners = new Set();
  }

  setContext(ctx) {
    this.context = { ...ctx };
  }

  // t: a performance.now() value taken in the handler. If omitted, read now.
  log(type, data = {}, t = performance.now()) {
    const ev = { t: Math.round(t * 1000) / 1000, wall: Date.now(), type, ...this.context, ...data };
    this.events.push(ev);
    this.listeners.forEach((fn) => fn(ev));
    return ev;
  }

  addTrial(row) {
    this.trials.push(row);
    this.persist();
  }

  setQuestionnaire(key, value) {
    this.questionnaires[key] = value;
    this.log('questionnaire', { key });
    this.persist();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  storageKey() {
    return `${STORE_PREFIX}${this.meta.mode || 'study'}:P${String(this.meta.participant ?? 'x').padStart(2, '0')}`;
  }

  snapshot() {
    return {
      meta: this.meta,
      questionnaires: this.questionnaires,
      trials: this.trials,
      events: this.events,
    };
  }

  persist() {
    try {
      localStorage.setItem(this.storageKey(), JSON.stringify(this.snapshot()));
    } catch {
      // Storage can be full or blocked; the in-memory copy is still exported.
    }
  }
}

export const logger = new Logger();

export function savedSessions() {
  const out = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(STORE_PREFIX)) out.push(k);
    }
  } catch {
    /* ignore */
  }
  return out.sort();
}

export function loadSaved(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

export function restoreInto(target, snap) {
  target.meta = snap.meta;
  target.trials = snap.trials || [];
  target.events = snap.events || [];
  target.questionnaires = snap.questionnaires || {};
}
