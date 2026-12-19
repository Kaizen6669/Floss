const ADMINISTRATOR = 1n << 3n;

function hasAdministrator(member) {
  const permissions = member?.permissions;
  if (!permissions) return false;
  try { return (BigInt(permissions.bitfield ?? permissions) & ADMINISTRATOR) === ADMINISTRATOR; }
  catch { return false; }
}

function memberHasRole(member, roleIds) {
  if (!roleIds?.length) return false;
  const cache = member?.roles?.cache;
  return roleIds.some((id) => cache?.has?.(id) ?? false);
}

export function authorizeCommand({
  member,
  commandName,
  settings = {},
  isOwner = false,
  isPremium = false,
  player = null,
  requireSameVoice = false
} = {}) {
  if (isOwner || hasAdministrator(member)) return { allowed: true, bypassed: true };

  if (requireSameVoice && player) {
    const memberVoiceId = member?.voice?.channelId;
    if (!memberVoiceId || memberVoiceId !== player.voiceChannelId) {
      return { allowed: false, reason: 'same_voice_required' };
    }
  }

  const blockedChannels = settings.allowedVoiceChannelIds;
  if (Array.isArray(blockedChannels) && blockedChannels.length > 0) {
    const voiceId = member?.voice?.channelId;
    if (!voiceId || !blockedChannels.includes(voiceId)) {
      return { allowed: false, reason: 'voice_channel_restricted' };
    }
  }

  const djOnly = settings.djOnlyCommands ?? [];
  if (djOnly.includes(commandName)) {
    const djRoleIds = settings.djRoleIds ?? [];
    if (!memberHasRole(member, djRoleIds)) {
      return { allowed: false, reason: 'dj_role_required' };
    }
  }

  const premiumCommands = settings.premiumCommands ?? [];
  const voteCommands = settings.voteCommands ?? [];
  if (premiumCommands.includes(commandName) && !isPremium) {
    if (!voteCommands.includes(commandName)) return { allowed: false, reason: 'premium_required' };
    return { allowed: true, requiresVote: true, reason: 'vote_or_premium' };
  }

  return { allowed: true, requiresVote: voteCommands.includes(commandName) && !isPremium };
}

export function requiredSkipVotes(listenerCount) {
  if (!Number.isFinite(listenerCount) || listenerCount <= 0) return 1;
  if (listenerCount <= 2) return 1;
  if (listenerCount <= 4) return 2;
  return Math.ceil(listenerCount * 0.6);
}

export function hasSkipQuorum({ listenerCount, voterIds = [], initiatorId } = {}) {
  const uniqueVoters = new Set(voterIds.filter(Boolean));
  if (initiatorId) uniqueVoters.add(initiatorId);
  return uniqueVoters.size >= requiredSkipVotes(listenerCount);
}