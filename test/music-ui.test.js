import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDuration, getCurrentTrack, getQueuedTracks } from '../src/music/ui.js';

test('formatDuration formats seconds and minutes', () => {
  assert.equal(formatDuration(0), '0:00');
  assert.equal(formatDuration(65_000), '1:05');
  assert.equal(formatDuration(3_661_000), '1:01:01');
});

test('formatDuration labels invalid and negative durations as live', () => {
  assert.equal(formatDuration(-1), 'LIVE');
  assert.equal(formatDuration(Number.NaN), 'LIVE');
});

test('getCurrentTrack returns the queue current track', () => {
  const track = { info: { title: 'Example' } };
  assert.equal(getCurrentTrack({ queue: { current: track } }), track);
});

test('getCurrentTrack supports the currentTrack fallback', () => {
  const track = { info: { title: 'Example' } };
  assert.equal(getCurrentTrack({ queue: { currentTrack: track } }), track);
});

test('getQueuedTracks returns an array and safely handles missing queues', () => {
  const tracks = [{ info: { title: 'One' } }];
  assert.equal(getQueuedTracks({ queue: { tracks } }), tracks);
  assert.deepEqual(getQueuedTracks({}), []);
  assert.deepEqual(getQueuedTracks({ queue: { tracks: null } }), []);
});
