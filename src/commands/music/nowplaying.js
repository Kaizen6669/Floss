import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { buildNowPlayingPayload, getCurrentTrack } from '../../music/ui.js';

export default {
  data: new SlashCommandBuilder().setName('nowplaying').setDescription('Show the current track and player controls.'),
  async execute(interaction) {
    const player = interaction.client.lavalink?.getPlayer(interaction.guildId);
    if (!player || !getCurrentTrack(player)) {
      return interaction.reply({ content: 'Nothing is currently playing.', flags: MessageFlags.Ephemeral });
    }
    return interaction.reply(buildNowPlayingPayload(player));
  }
};
