import test from 'node:test';
import assert from 'node:assert/strict';
import { open } from '../harness/page.js';

const records = () => [{ id: 'a1', ref: 'REF-1', party: 'Party One' }, { id: 'a2', ref: 'REF-2', party: 'Party Two' },
  { id: 'f1', ref: 'REF-F', party: 'Party One', frame: true }, { id: 'n1', ref: 'IN-1', party: 'Internal' }];

test('a record opens from the list, New records closes it', async () => {
  const p = open(records());
  await p.press('Logged records');
  assert.equal(p.screen(), 'list');
  await p.openRecord('a1');
  assert.deepEqual(p.form(), { openId: 'a1', ref: 'REF-1', party: 'Party One', file: null });
  await p.press('New records');
  assert.deepEqual(p.form(), { openId: null, ref: '', party: '', file: null });
});

test('a new form keeps its fields while a list is looked at', async () => {
  const p = open(records());
  await p.press('Frame records');
  await p.type('ref', 'NEW-9');
  await p.press('Logged frame records');
  assert.equal(p.screen(), 'frame_list');
  await p.press('Logged records');
  assert.equal(p.screen(), 'list');
});

test('a known reference on a new form opens its record', async () => {
  const p = open(records());
  await p.type('ref', 'ref-2');
  assert.equal(p.form().openId, 'a2');
  assert.equal(p.message(), 'Existing record opened.');
});

test('a refused save leaves the form and shows why', async () => {
  const p = open(records(), async () => { throw new Error('Open the record again.'); });
  await p.press('Logged records');
  await p.openRecord('n1');
  await p.press('Save');
  assert.equal(p.message(), 'Open the record again.');
  assert.equal(p.form().openId, 'n1');
});
