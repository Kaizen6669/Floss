import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';

export const FLOSS_COLOR = 0x8B7CFF;

export function formatDuration(ms = 0) {
  if (!Number.isFinite(ms) || ms < 0) return 'LIVE';
  const total = Math.floor(ms / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return hours
    ? `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    : `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function getCurrentTrack(player) {
  return player?.queue?.current ?? player?.queue?.currentTrack ?? null;
}

export function getQueuedTracks(player) {
  const tracks = player?.queue?.tracks;
  return Array.isArray(tracks) ? tracks : [];
}

export function buildPlayerEmbed(player, track = getCurrentTrack(player)) {
  const queue = getQueuedTracks(player);
  const embed = new EmbedBuilder()
    .setColor(FLOSS_COLOR)
    .setTitle('FLOSS • Now Playing')
    .setDescription(track
      ? `[**${track.info.title}**](${track.info.uri})`
      : 'Nothing is currently playing.')
    .addFields(
      { name: 'Artist', value: track?.info?.author || 'Unknown', inline: true },
      { name: 'Duration', value: track?.info?.isStream ? 'LIVE' : formatDuration(track?.info?.length), inline: true },
      { name: 'Queue', value: `${queue.length} track(s)`, inline: true },
      { name: 'Status', value: player?.paused ? 'Paused' : player?.playing ? 'Playing' : 'Idle', inline: true },
      { name: 'Node', value: player?.node?.id || 'Auto-selected', inline: true }
    )
    .setTimestamp();

  if (track?.info?.artworkUrl) embed.setThumbnail(track.info.artworkUrl);
  if (track?.info?.uri) embed.setURL(track.info.uri);
  return embed;
}

export function buildPlayerControls(player) {
  const paused = Boolean(player?.paused);
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('floss:previous').setLabel('Previous').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('floss:toggle').setLabel(paused ? 'Resume' : 'Pause').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('floss:skip').setLabel('Skip').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('floss:stop').setLabel('Stop').setStyle(ButtonStyle.Danger)
  );
}

export function buildNowPlayingPayload(player) {
  return {
    embeds: [buildPlayerEmbed(player)],
    components: [buildPlayerControls(player)]
  };
}
