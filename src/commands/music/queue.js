import { SlashCommandBuilder, EmbedBuilder, MessageFlags } from 'discord.js';
import { FLOSS_COLOR, formatDuration, getCurrentTrack, getQueuedTracks } from '../../music/ui.js';

export default {
  data: new SlashCommandBuilder().setName('queue').setDescription('Show the current music queue.'),
  async execute(interaction) {
    const player = interaction.client.lavalink?.getPlayer(interaction.guildId);
    if (!player) return interaction.reply({ content: 'The queue is empty.', flags: MessageFlags.Ephemeral });

    const current = getCurrentTrack(player);
    const tracks = getQueuedTracks(player);
    if (!current && !tracks.length) return interaction.reply({ content: 'The queue is empty.', flags: MessageFlags.Ephemeral });

    const lines = tracks.slice(0, 10).map((track, index) =>
      `**${index + 1}.** [${track.info.title}](${track.info.uri}) · ${formatDuration(track.info.length)}`
    );
    const embed = new EmbedBuilder()
      .setColor(FLOSS_COLOR)
      .setTitle('FLOSS • Queue')
      .setDescription([
        current ? `**Now playing:** [${current.info.title}](${current.info.uri})` : '**Now playing:** Nothing',
        '',
        '**Up next:**',
        ...(lines.length ? lines : ['No upcoming tracks.'])
      ].join('\n'))
      .setFooter({ text: `${tracks.length} upcoming track(s)${tracks.length > 10 ? ' · showing first 10' : ''}` })
      .setTimestamp();

    return interaction.reply({ embeds: [embed] });
  }
};
