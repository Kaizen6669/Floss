import { SlashCommandBuilder, MessageFlags } from 'discord.js';

export default {
  data: new SlashCommandBuilder().setName('stop').setDescription('Stop playback and leave the voice channel.'),
  async execute(interaction) {
    const player = interaction.client.lavalink?.getPlayer(interaction.guildId);
    if (!player) return interaction.reply({ content: 'FLOSS is not playing in this server.', flags: MessageFlags.Ephemeral });
    await player.destroy();
    return interaction.reply('Playback stopped and FLOSS left the voice channel.');
  }
};
