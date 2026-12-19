import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { authorizeCommand } from '../../core/authorization.js';

export default {
  data: new SlashCommandBuilder().setName('skip').setDescription('Skip the current track.'),
  async execute(interaction) {
    const player = interaction.client.lavalink?.getPlayer(interaction.guildId);
    if (!player?.playing) return interaction.reply({ content: 'Nothing is playing.', flags: MessageFlags.Ephemeral });
    const access = authorizeCommand({
      member: interaction.member,
      commandName: 'skip',
      player,
      requireSameVoice: true
    });
    if (!access.allowed) {
      return interaction.reply({ content: 'Join the same voice channel as FLOSS before using this command.', flags: MessageFlags.Ephemeral });
    }
    await player.skip();
    return interaction.reply('Skipped the current track.');
  }
};