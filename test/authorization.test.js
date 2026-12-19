import test from 'node:test';
import assert from 'node:assert/strict';
import { authorizeCommand, requiredSkipVotes, hasSkipQuorum } from '../src/core/authorization.js';

function member({ roles = [], permissions = 0n, voiceChannelId = null } = {}) {
  return { permissions: { bitfield: permissions }, voice: { channelId: voiceChannelId }, roles: { cache: new Map(roles.map((id) => [id, true])) } };
}

test('administrator and owner bypass command restrictions', () => {
  assert.equal(authorizeCommand({ member: member({ permissions: 8n }), commandName: 'skip', settings: { djOnlyCommands: ['skip'] } }).allowed, true);
  assert.equal(authorizeCommand({ commandName: 'skip', isOwner: true }).bypassed, true);
});

test('DJ-only commands require a configured DJ role', () => {
  const settings = { djOnlyCommands: ['skip'], djRoleIds: ['dj-role'] };
  assert.deepEqual(authorizeCommand({ member: member(), commandName: 'skip', settings }), { allowed: false, reason: 'dj_role_required' });
  assert.equal(authorizeCommand({ member: member({ roles: ['dj-role'] }), commandName: 'skip', settings }).allowed, true);
});

test('voice restrictions and same-channel checks are enforced', () => {
  const player = { voiceChannelId: 'voice-a' };
  assert.equal(authorizeCommand({ member: member({ voiceChannelId: 'voice-b' }), commandName: 'pause', player, requireSameVoice: true }).reason, 'same_voice_required');
  assert.equal(authorizeCommand({ member: member({ voiceChannelId: 'voice-a' }), commandName: 'pause', player, requireSameVoice: true }).allowed, true);
  assert.equal(authorizeCommand({ member: member({ voiceChannelId: 'voice-b' }), commandName: 'play', settings: { allowedVoiceChannelIds: ['voice-a'] } }).reason, 'voice_channel_restricted');
});

test('premium commands can require premium or a vote', () => {
  assert.equal(authorizeCommand({ commandName: 'filter', settings: { premiumCommands: ['filter'] } }).reason, 'premium_required');
  assert.equal(authorizeCommand({ commandName: 'filter', isPremium: true, settings: { premiumCommands: ['filter'] } }).allowed, true);
  assert.equal(authorizeCommand({ commandName: 'filter', settings: { premiumCommands: ['filter'], voteCommands: ['filter'] } }).requiresVote, true);
});

test('skip quorum follows the documented listener thresholds', () => {
  assert.equal(requiredSkipVotes(1), 1);
  assert.equal(requiredSkipVotes(4), 2);
  assert.equal(requiredSkipVotes(5), 3);
  assert.equal(requiredSkipVotes(10), 6);
  assert.equal(hasSkipQuorum({ listenerCount: 4, voterIds: ['a'], initiatorId: 'b' }), true);
  assert.equal(hasSkipQuorum({ listenerCount: 5, voterIds: ['a', 'b'], initiatorId: 'a' }), false);
});