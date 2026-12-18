import { SlashCommandBuilder, MessageFlags } from 'discord.js';

export default {
  data: new SlashCommandBuilder().setName('pause').setDescription('Pause the current track.'),
  async execute(interaction) {
    const player = interaction.client.lavalink?.getPlayer(interaction.guildId);
    if (!player?.playing) return interaction.reply({ content: 'Nothing is playing.', flags: MessageFlags.Ephemeral });
    if (player.paused) return interaction.reply({ content: 'Playback is already paused.', flags: MessageFlags.Ephemeral });
    await player.pause(true);
    return interaction.reply('Playback paused.');
  }
};
