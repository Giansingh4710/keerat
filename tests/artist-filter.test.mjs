import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { getObjFromUrl } from '../utils/helper_funcs.js';
import { useStore } from '../utils/store.js';

const state = useStore.getState;
const current = () => state().getCurrentTrack().link;
const select = (...names) => state().selectArtists(new Set(names));

beforeEach(() => {
  useStore.setState(useStore.getInitialState(), true);
  state().setTracks({
    A: [{ type: 'one', checked: true, links: ['a1', 'a2'] }],
    B: [{ type: 'one', checked: true, links: ['b'] }],
    C: [
      { type: 'one', checked: false, links: ['excluded'] },
      { type: 'two', checked: true, links: ['c'] },
    ],
  });
});

test('ordered playback wraps across selected artists and respects album filters', () => {
  state().nextTrack();
  select('A', 'C');
  for (const link of ['a1', 'a2', 'c', 'a1']) {
    assert.equal(current(), link);
    state().nextTrack();
  }
});

test('shuffle and in-order playback use the same selection', (t) => {
  state().setShuffle(true);
  select('A', 'C');
  const random = t.mock.method(Math, 'random', () => 0.99);
  state().nextTrack();
  assert.equal(current(), 'c');
  random.mock.mockImplementation(() => 0);
  state().nextTrack();
  assert.equal(current(), 'a1');
  state().setShuffle(false);
  state().nextTrack();
  assert.equal(current(), 'a2');
});

test('filter changes skip excluded history and keep paused playback paused', () => {
  const [a1, , b, c] = state().tracksInQueue;
  state().setHistory([a1, b, c]);
  state().prevTrack();
  select('A', 'C');
  assert.equal(current(), 'c');
  assert.equal(state().pauseOnLoad, 'c');
  state().prevTrack();
  assert.equal(current(), 'a1');
  state().nextTrack();
  assert.equal(current(), 'c');
});

test('queued tracks wait until their artist is reselected', () => {
  const [a1, , b, c] = state().tracksInQueue;
  state().setHistory([a1]);
  state().setQueue([b, c]);
  select('A', 'C');
  state().nextTrack();
  assert.equal(current(), 'c');
  assert.deepEqual(state().queue, [b]);
  select('A', 'B', 'C');
  state().nextTrack();
  assert.equal(current(), 'b');
});

test('a recording shared by two artists restores under the saved artist after filtering', () => {
  const options = {
    A: [{ type: 'main', checked: false, links: ['shared'] }],
    B: [{ type: 'main', checked: true, links: ['first', 'shared'] }],
  };
  state().setTracks(options);
  state().setQueue([getObjFromUrl('shared', options, 'B')]);
  state().nextTrack();
  assert.equal(current(), 'shared');
  assert.equal(state().getCurrentTrack().artist, 'B');
  assert.equal(getObjFromUrl('shared', options, 'removed artist').artist, 'A');
});
