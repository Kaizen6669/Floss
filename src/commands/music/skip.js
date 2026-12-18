import { SlashCommandBuilder, MessageFlags } from 'discord.js';

export default {
  data: new SlashCommandBuilder().setName('skip').setDescription('Skip the current track.'),
  async execute(interaction) {
    const player = interaction.client.lavalink?.getPlayer(interaction.guildId);
    if (!player?.playing) return interaction.reply({ content: 'Nothing is playing.', flags: MessageFlags.Ephemeral });
    await player.skip();
    return interaction.reply('Skipped the current track.');
  }
};
