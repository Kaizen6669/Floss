import test from 'node:test';
import assert from 'node:assert/strict';
import { requiredSkipVotes, hasSkipQuorum } from '../src/core/authorization.js';

test('skip vote thresholds include the initiating listener', () => {
  assert.equal(requiredSkipVotes(1), 1);
  assert.equal(requiredSkipVotes(2), 1);
  assert.equal(requiredSkipVotes(3), 2);
  assert.equal(requiredSkipVotes(4), 2);
  assert.equal(requiredSkipVotes(5), 3);
  assert.equal(requiredSkipVotes(6), 4);
});

test('skip quorum counts unique voters and always includes initiator', () => {
  assert.equal(hasSkipQuorum({ listenerCount: 3, initiatorId: 'a', voterIds: ['a'] }), false);
  assert.equal(hasSkipQuorum({ listenerCount: 3, initiatorId: 'a', voterIds: ['b'] }), true);
  assert.equal(hasSkipQuorum({ listenerCount: 5, initiatorId: 'a', voterIds: ['a', 'b', 'c'] }), true);
  assert.equal(hasSkipQuorum({ listenerCount: 5, initiatorId: 'a', voterIds: ['a', 'a', 'b'] }), false);
});