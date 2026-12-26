import { cleanHistory } from './weave.js';

// Device save. Never throws: private mode, a full disk or a broken save all mean "start fresh".
const KEY = 'lamp.v1.';
export const SAVE_VERSION = 1;

export function createSave(storage) {
  let s = storage;
  if (s === undefined) { try { s = globalThis.localStorage; } catch { s = null; } }
  const get = k => { try { return JSON.parse(s.getItem(KEY + k)); } catch { return null; } };
  const put = (k, v) => { try { s.setItem(KEY + k, JSON.stringify(v)); return true; } catch { return false; } };
  const drop = k => { try { s.removeItem(KEY + k); } catch { /* nothing to drop */ } };
  return {
    loadLife() {
      const v = get('life');
      return v && v.version === SAVE_VERSION && v.life && Number.isFinite(v.life.seed) ? v.life : null;
    },
    saveLife: life => put('life', { version: SAVE_VERSION, life }),
    clearLife: () => drop('life'),
    // What the last finished life leaves behind: { pool: [beat ids], shoe: 'stay'|'go' }
    loadLast: () => { const v = get('last'); return v && Array.isArray(v.pool) ? v : { pool: [], shoe: 'none' }; },
    saveLast: v => put('last', v),
    // The last five woven lives, newest first, so the next one is different.
    loadHistory: () => cleanHistory(get('history')),
    saveHistory: v => put('history', v),
    loadSettings: () => ({ sound: true, quality: 'auto', reducedMotion: null, ...(get('settings') || {}) }),
    saveSettings: v => put('settings', v),
  };
}
