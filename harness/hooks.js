// Small stand-in for the screen library: one component, its state and effects, no browser.
let S = null;
const same = (a, b) => a && b && a.length === b.length && a.every((x, i) => Object.is(x, b[i]));
const slot = (make) => { const i = S.i++; if (!(i in S.slots)) S.slots[i] = make(); return S.slots[i]; };

export const useState = (first) => {
  const s = S;
  const c = slot(() => ({ v: first }));
  c.set ??= (n) => { const x = typeof n === 'function' ? n(c.v) : n; if (!Object.is(x, c.v)) { c.v = x; s.dirty = true; } };
  return [c.v, c.set];
};

export const useEffect = (run, deps) => {
  const s = S;
  const c = slot(() => ({}));
  if (!same(c.deps, deps)) { c.deps = deps; s.effects.push(run); }
};

export const h = (type, props, ...children) => ({ type, props: props || {}, children: children.flat() });

export function mount(Component, props) {
  const s = { slots: [], i: 0, effects: [], dirty: true, props, tree: null };
  s.flush = () => {
    for (let n = 0; s.dirty; n++) {
      if (n > 50) throw new Error('the screen never settles');
      s.dirty = false; s.i = 0; s.effects = []; S = s;
      s.tree = Component(s.props);
      S = null;
      s.effects.forEach((run) => run());
    }
  };
  s.setProps = (p) => { s.props = { ...s.props, ...p }; s.dirty = true; s.flush(); };
  s.flush();
  return s;
}
