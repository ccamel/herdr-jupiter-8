import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bank, instrumentSize, Observations, voiceVisibility } from '../mods/jupiter-8-panel/model.js';

const agents = n => Array.from({length: n}, (_, i) => ({
  address: `t${i + 1}`, pane_name: `Pane ${i + 1}`, status: 'idle', focused: i === 0,
}));

for (const [size, pages, last] of [[0, 1, 0], [1, 1, 1], [8, 1, 8], [9, 2, 1], [17, 3, 1]]) {
  test(`${size} agents: banks and keyboard reach the same targets`, () => {
    const list = agents(size);
    const first = bank(list);
    assert.equal(first.count, pages);
    assert.deepEqual(first.keys(true), list.slice(0, 8));
    assert.deepEqual(first.keys(false), list.slice(0, 16));
    const end = bank(list, first.at(pages - 1));
    assert.equal(end.index, pages - 1);
    assert.deepEqual(end.page, list.slice(size - last));
    assert.equal(end.selected, list[0]);
    assert.equal(end.neighbor(-1), size > 1 ? list.at(-1) : null);
    assert.equal(end.neighbor(1), list[1] ?? null);
  });
}

test('browsing follows the anchor through reorder, then yields to focus or removal', () => {
  const list = agents(17);
  const browse = bank(list).at(1);
  const anchor = list.splice(8, 1)[0];
  list.push(anchor);
  const moved = bank(list, browse);
  assert.deepEqual(moved.page, [anchor]);
  assert.equal(moved.at(0), null);
  assert.equal(bank(list.slice(0, -1), browse).index, 0);
  list[0].focused = false;
  list[9].focused = true;
  assert.equal(bank(list, browse).index, 1);
  assert.equal(bank(list, browse).selected, list[9]);
});

test('a filtered bank reacts to live status changes without moving focus', () => {
  const list = agents(10);
  list[0].status = 'working';
  const idle = bank(list, null, 'idle');
  assert.equal(idle.selected, undefined);
  assert.equal(idle.neighbor(1), list[1]);
  assert.equal(idle.neighbor(-1), list[9]);
  const browse = idle.at(1);
  assert.deepEqual(bank(list, browse, 'idle').page, [list[9]]);
  list[9].status = 'blocked';
  assert.equal(bank(list, browse, 'idle').index, 0);
  assert.equal(bank(list, null, 'blocked').neighbor(-1), list[9]);
  assert.equal(bank(list, null, 'done').neighbor(1), null);
  assert.equal(bank(list).selected, list[0]);
});

test('space and tab banks follow active IDs rather than positions', () => {
  const tabs = Array.from({length: 9}, (_, id) => ({id, active: id === 8}));
  const page = bank(tabs);
  assert.deepEqual(page.page, [tabs[8]]);
  assert.equal(bank(tabs, page.at(0)).page[0].id, 0);
  assert.equal(bank(tabs.slice().reverse()).index, 0);
});

test('observations ignore arrivals, departures, unchanged states and reordering', () => {
  const history = new Observations();
  const [a, b] = agents(2);
  history.observe([a]);
  history.observe([b, a]);
  history.observe([a, b]);
  history.observe([b]);
  a.status = 'working';
  history.observe([a, b]);
  assert.deepEqual(history.visible(), []);
  a.status = 'blocked';
  b.status = 'done';
  history.observe([b, a]);
  assert.deepEqual(history.visible(), [
    {label: 'Pane 2 · t2', before: 'idle', status: 'done'},
    {label: 'Pane 1 · t1', before: 'working', status: 'blocked'},
  ]);
});

test('step changes retain the last eight transitions and select the newest', () => {
  const history = new Observations();
  const list = agents(10);
  history.observe(list);
  history.resize(0);
  for (const agent of list) agent.status = 'working';
  history.observe(list);
  assert.deepEqual(history.visible().map(e => e.label), ['Pane 10 · t10']);
  assert.equal(history.cursor, 0);
  history.resize(99);
  assert.deepEqual(history.visible().map(e => e.label), list.slice(2).map(a => `${a.pane_name} · ${a.address}`));
  assert.equal(history.cursor, 7);
});

test('short windows keep terminal rows and switch back to full-size keys when space permits', () => {
  for (const height of [372, 480, 552, 600, 681, 682, 900]) {
    const {deck, keys} = instrumentSize(height, false);
    assert.ok(height - deck - keys >= 220);
    assert.ok(deck > 100, 'Performance must not switch to Studio');
    assert.equal(keys, height < 682 ? 36 : 166);
    assert.deepEqual(instrumentSize(height, true), {deck: 40, keys: 36});
  }
});

test('automatic folding respects the exact breakpoint, manual hiding and Fold', () => {
  assert.equal(voiceVisibility(999, false, false, false), 'hide');
  assert.equal(voiceVisibility(999, true, true, false), null);
  assert.equal(voiceVisibility(1000, true, true, false), 'show');
  assert.equal(voiceVisibility(1000, false, false, false), null);
  assert.equal(voiceVisibility(1001, true, false, false), null);
  assert.equal(voiceVisibility(1001, true, true, true), null);
});
