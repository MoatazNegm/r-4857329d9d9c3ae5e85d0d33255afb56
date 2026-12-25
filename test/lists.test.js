import test from 'node:test';
import assert from 'node:assert/strict';
import { open } from '../harness/page.js';

const records = () => [{ id: 'a1', ref: 'REF-1', party: 'Party One' }, { id: 'a2', ref: 'REF-2', party: 'Party Two' },
  { id: 'f1', ref: 'REF-F', party: 'Party One', frame: true }, { id: 'n1', ref: 'IN-1', party: 'Internal' }];
const byId = (id) => records().find((r) => r.id === id);
const stored = (r, file = null) => ({ openId: r.id, ref: r.ref, party: r.party, file });
const refuse = async () => { throw new Error('Open the record again.'); };

// label of the button, screen it shows, records it can be pressed with (the frame bar is only there with a frame record)
const buttons = [
  ['Logged records', 'list', ['a1', 'n1', 'f1']],
  ['New terms', 'new_terms', ['f1']],
  ['Logged terms', 'terms_list', ['f1']],
  ['Logged frame records', 'frame_list', ['f1']],
];

async function withOpen(id, save) {
  const p = open(records(), save);
  await p.press('Logged records');
  await p.openRecord(id);
  assert.equal(p.form().openId, id);
  return p;
}

for (const [label, screen, ids] of buttons) {
  for (const id of ids) {
    test(`${label} with ${id} open shows its screen, also after the records are read again`, async () => {
      const p = await withOpen(id);
      await p.press(label);
      assert.equal(p.screen(), screen);
      assert.equal(p.form(), null);
      assert.equal(p.message(), '');
      await p.setRecords(records());
      assert.equal(p.screen(), screen);
      assert.equal(p.message(), '');
    });

    test(`${label} drops the refused save, the file and the edits of ${id} and saves nothing`, async () => {
      let saves = 0;
      const p = await withOpen(id, async () => { saves++; await refuse(); });
      await p.type('party', id === 'n1' ? 'INTERNAL' : byId(id).party.toUpperCase());
      await p.attach('scan.pdf');
      await p.press('Save');
      assert.equal(p.message(), 'Open the record again.');
      await p.press(label);
      assert.equal(p.screen(), screen);
      assert.equal(p.message(), '');
      assert.equal(saves, 1);

      const now = records().map((r) => (r.id === id ? { ...r, ref: r.ref + '-B' } : r));
      await p.setRecords(now);
      assert.equal(p.screen(), screen);
      // back to a list that has the record, without a button that empties the form by itself
      if (screen !== 'list' && screen !== 'frame_list') await p.press('Logged frame records');
      await p.openRecord(id);
      assert.deepEqual(p.form(), stored(now.find((r) => r.id === id)));
      assert.equal(p.message(), '');
    });
  }

  test(`${label} with no record open keeps the new form as it is`, async () => {
    const p = open(records(), refuse);
    // reach the frame bar with a new form
    await p.press('Frame records');
    await p.type('ref', 'NEW-9');
    await p.type('party', 'Party Nine');
    await p.attach('new.pdf');
    await p.press('Save');
    await p.press(label);
    assert.equal(p.screen(), screen);
    assert.equal(p.message(), screen === 'new_terms' ? 'Open the record again.' : '');
    // a record with the typed reference turns up: the look-up opens it, so the fields were still there
    const added = { id: 'f9', ref: 'NEW-9', party: 'Party Nine', frame: true };
    await p.setRecords([...records(), added]);
    assert.deepEqual(p.form(), stored(added, 'new.pdf'));
    assert.equal(p.message(), 'Existing record opened.');
  });
}

test('Logged terms clears the terms message with a frame record open and on a new form', async () => {
  const a = await withOpen('f1');
  await a.press('Logged terms');
  assert.equal(a.screen(), 'terms_list');
  assert.equal(a.message(), '');

  const b = await withOpen('f1');
  await b.press('Create new');
  await b.press('Logged terms');
  assert.equal(b.screen(), 'terms_list');
  assert.equal(b.message(), '');
});
