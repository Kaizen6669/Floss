import { SlashCommandBuilder, EmbedBuilder, MessageFlags } from 'discord.js';
import { FLOSS_COLOR, formatDuration } from '../../music/ui.js';

export default {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('Search for music and add it to the player.')
    .addStringOption(option =>
      option.setName('query').setDescription('Song name or supported URL').setRequired(true)
    ),
  async execute(interaction) {
    const voiceChannel = interaction.member.voice?.channel;
    if (!voiceChannel) {
      return interaction.reply({ content: 'Join a voice channel first.', flags: MessageFlags.Ephemeral });
    }

    const manager = interaction.client.lavalink;
    if (!manager?.useable) {
      return interaction.reply({ content: 'All Lavalink nodes are currently unavailable. Try again shortly.', flags: MessageFlags.Ephemeral });
    }

    const query = interaction.options.getString('query', true).trim();
    await interaction.deferReply();

    try {
      let player = manager.getPlayer(interaction.guildId);
      if (player?.voiceChannelId && player.voiceChannelId !== voiceChannel.id) {
        return interaction.editReply('FLOSS is already playing in another voice channel in this server.');
      }

      if (!player) {
        player = manager.createPlayer({
          guildId: interaction.guildId,
          voiceChannelId: voiceChannel.id,
          textChannelId: interaction.channelId,
          selfDeaf: true,
          selfMute: false,
          volume: 80
        });
      } else {
        player.voiceChannelId = voiceChannel.id;
        player.textChannelId = interaction.channelId;
      }

      if (!player.connected) await player.connect();

      const result = await player.search({ query }, interaction.user);
      if (!result?.tracks?.length) {
        return interaction.editReply('No playable results found. Check the query or the Lavalink source configuration.');
      }

      const tracks = result.loadType === 'playlist' ? result.tracks : [result.tracks[0]];
      await player.queue.add(tracks);
      if (!player.playing && !player.paused) await player.play();

      const first = tracks[0];
      const embed = new EmbedBuilder()
        .setColor(FLOSS_COLOR)
        .setTitle(result.loadType === 'playlist' ? 'Playlist added' : 'Added to queue')
        .setDescription(`[**${first.info.title}**](${first.info.uri})`)
        .addFields(
          { name: 'Requested by', value: interaction.user.toString(), inline: true },
          { name: 'Tracks added', value: String(tracks.length), inline: true },
          { name: 'Duration', value: first.info.isStream ? 'LIVE' : formatDuration(first.info.length), inline: true }
        )
        .setTimestamp();

      if (first.info.artworkUrl) embed.setThumbnail(first.info.artworkUrl);
      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error('[FLOSS:MUSIC] /play failed:', error);
      await interaction.editReply('Playback failed. Check the Lavalink logs and source plugins, then try again.');
    }
  }
};
