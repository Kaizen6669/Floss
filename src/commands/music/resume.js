import { SlashCommandBuilder, MessageFlags } from 'discord.js';

export default {
  data: new SlashCommandBuilder().setName('resume').setDescription('Resume the paused track.'),
  async execute(interaction) {
    const player = interaction.client.lavalink?.getPlayer(interaction.guildId);
    if (!player?.paused) return interaction.reply({ content: 'Playback is not paused.', flags: MessageFlags.Ephemeral });
    await player.pause(false);
    return interaction.reply('Playback resumed.');
  }
};
