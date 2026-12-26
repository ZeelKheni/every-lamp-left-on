// Event bus. Names and payloads are fixed.
export function createBus() {
  const map = new Map();
  const on = (name, fn) => {
    if (!map.has(name)) map.set(name, new Set());
    map.get(name).add(fn);
    return () => map.get(name).delete(fn);
  };
  const emit = (name, payload = {}) => {
    for (const fn of [...(map.get(name) || [])]) {
      try { fn(payload); } catch (e) { console.error(`bus "${name}":`, e); }
    }
  };
  const once = name => new Promise(res => { const off = on(name, p => { off(); res(p); }); });
  return { on, emit, once };
}
