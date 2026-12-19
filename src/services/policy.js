import { authorizeCommand } from '../core/authorization.js';
import { getCommandPolicy } from '../database/repositories/command-policies.js';
import { getEntitlements } from '../database/repositories/entitlements.js';

export async function evaluateCommandAccess({ guildId, userId, member, commandName, player, requireSameVoice = false }) {
  const [policy, entitlements] = await Promise.all([
    getCommandPolicy(guildId, commandName),
    getEntitlements({ guildId, userId })
  ]);
  const settings = {
    djOnlyCommands: policy.djOnly ? [commandName] : [],
    djRoleIds: policy.djRoleIds ?? [],
    allowedVoiceChannelIds: policy.allowedVoiceChannelIds ?? [],
    premiumCommands: policy.premiumRequired ? [commandName] : [],
    voteCommands: policy.voteAllowed ? [commandName] : []
  };
  return authorizeCommand({
    member, commandName, settings, player, requireSameVoice,
    isPremium: entitlements.guild.premium || entitlements.user.premium
  });
}