// A page for the tests: press buttons, fill in fields, see what is on screen (see CONTRACT.md).
import { mount } from './hooks.js';
import { Panel } from '../panel.js';

const all = (e, pick, out = []) => {
  if (Array.isArray(e)) e.forEach((x) => all(x, pick, out));
  else if (e && typeof e === 'object') { if (pick(e)) out.push(e); all(e.children, pick, out); }
  return out;
};
const text = (e) => Array.isArray(e) ? e.map(text).join('') : e && typeof e === 'object' ? text(e.children) : e === null || e === undefined || typeof e === 'boolean' ? '' : String(e);

export function open(records, save = async () => {}) {
  const s = mount(Panel, { records, save });
  const find = (pick) => all(s.tree, pick);
  const settle = async () => { for (let i = 0; i < 4; i++) { await new Promise((r) => setImmediate(r)); s.flush(); } };
  const run = async (b, name) => { if (!b) throw new Error('not on screen: ' + name); b.props.onClick(); await settle(); };
  const field = (name) => find((e) => e.type === 'input' && e.props.name === name)[0];
  return {
    press: (label, n = 0) => run(find((e) => e.type === 'button' && text(e) === label)[n], label),
    openRecord: (id) => run(find((e) => e.type === 'button' && e.props.record === id)[0], 'record ' + id),
    type: async (name, value) => { field(name).props.onChange(value); await settle(); },
    attach: async (file) => { field('file').props.onChange(file); await settle(); },
    setRecords: async (r) => { s.setProps({ records: r }); await settle(); },
    screen: () => find((e) => e.type === 'main')[0].props.screen,
    form: () => { const f = find((e) => e.type === 'form')[0]; return f ? { openId: f.props.openId, ref: field('ref').props.value, party: field('party').props.value, file: field('file').props.value } : null; },
    message: () => text(find((e) => e.type === 'p')),
    labels: () => find((e) => e.type === 'button').map(text),
  };
}
