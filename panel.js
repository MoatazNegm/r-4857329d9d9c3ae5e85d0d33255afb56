// The record screen. Edit only between the marker lines of r00 to r04 (see TASK.md).
import { useState, useEffect, h } from './harness/hooks.js';

const isInner = (r) => r.party === 'Internal';
const isFrame = (r) => !isInner(r) && r.frame === true;
const key = (v) => String(v || '').trim().toLowerCase();

export function Panel({ records, save }) {
  const [activeTab, setActiveTab] = useState('new');
  const [frameTab, setFrameTab] = useState('new_frame');
  const [openId, setOpenId] = useState(null);
  const [ref, setRef] = useState('');
  const [party, setParty] = useState('');
  const [frame, setFrame] = useState(false);
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState(null);
  const [termsMessage, setTermsMessage] = useState({ type: 'success', text: 'Terms ready.' });

  const loadRecord = (r) => {
    setRef(r.ref);
    setParty(r.party);
    setFrame(isFrame(r));
    setOpenId(r.id);
    if (isInner(r)) setActiveTab('inner');
    else if (isFrame(r)) { setActiveTab('frame'); setFrameTab('new_frame'); }
    else setActiveTab('new');
  };

  // Look-up: the open record keeps its own form tab; on a new form a known reference of the same party opens its record.
  useEffect(() => {
    if (!key(ref)) return;
    const own = records.find((r) => r.id === openId && key(r.ref) === key(ref));
    const match = own || records.find((r) => key(r.ref) === key(ref) && (!key(party) || key(r.party) === key(party)));
    if (!match) return;
    if (match.id === openId) {
      if (isInner(match) && activeTab !== 'inner') setActiveTab('inner');
      else if (isFrame(match) && (activeTab !== 'frame' || frameTab !== 'new_frame')) { setActiveTab('frame'); setFrameTab('new_frame'); }
      else if (!isInner(match) && !isFrame(match) && activeTab !== 'new') setActiveTab('new');
      return;
    }
    if (openId) { setMessage({ type: 'warning', text: 'This reference belongs to another record.' }); return; }
    loadRecord(match);
    setMessage({ type: 'info', text: 'Existing record opened.' });
  }, [ref, party, records, openId, activeTab, frameTab]);

  const resetForm = (clearMessage = true) => {
    setRef('');
    setParty('');
    setFrame(activeTab === 'frame');
    setOpenId(null);
    setFile(null);
    if (clearMessage) setMessage(null);
  };

  const submit = async () => {
    try {
      await save(openId, { ref, party, frame, file });
      resetForm(false);
      setMessage({ type: 'success', text: 'Saved.' });
    } catch (e) {
      setMessage({ type: 'error', text: e.message });
    }
  };

  // <r00>
  // Close a stored record before another screen is shown, or the look-up effect brings its form tab back.
  const closeOpen = () => { if (openId) resetForm(); };
  // </r00>

  const list = (rows) => rows.map((r) => h('div', null, r.ref, h('button', { record: r.id, onClick: () => loadRecord(r) }, 'Resume')));
  const onForm = activeTab === 'new' || activeTab === 'inner' || (activeTab === 'frame' && frameTab === 'new_frame');
  const screen = onForm ? 'form' : activeTab === 'list' ? 'list' : frameTab;

  return h('main', { screen },
    h('button', { onClick: () => { setActiveTab('new'); resetForm(); } }, 'New records'),
    h('button', { onClick: () => { setActiveTab('frame'); resetForm(); setFrame(true); setTermsMessage(null); } }, 'Frame records'),
    h('button', {
      // <r01>
      onClick: () => { closeOpen(); setActiveTab('list'); },
      // </r01>
    }, 'Logged records'),
    activeTab === 'frame' && h('nav', null,
      h('button', { onClick: () => { setFrameTab('new_frame'); resetForm(); setFrame(true); } }, 'New frame record'),
      h('button', {
        // <r02>
        onClick: () => { closeOpen(); setFrameTab('new_terms'); },
        // </r02>
      }, 'New terms'),
      h('button', {
        // <r03>
        onClick: () => { closeOpen(); setFrameTab('terms_list'); setTermsMessage(null); },
        // </r03>
      }, 'Logged terms'),
      h('button', {
        // <r04>
        onClick: () => { closeOpen(); setFrameTab('frame_list'); },
        // </r04>
      }, 'Logged frame records')),
    onForm && h('form', { openId },
      message && h('p', null, message.text),
      openId && h('button', { onClick: () => resetForm() }, 'Create new'),
      h('input', { name: 'ref', value: ref, onChange: setRef }),
      h('input', { name: 'party', value: party, onChange: setParty }),
      h('input', { name: 'file', value: file, onChange: setFile }),
      h('button', { onClick: submit }, 'Save')),
    screen === 'new_terms' && message && h('p', null, message.text),
    screen === 'terms_list' && termsMessage && h('p', null, termsMessage.text),
    screen === 'list' && list(records),
    screen === 'frame_list' && list(records.filter(isFrame)));
}
