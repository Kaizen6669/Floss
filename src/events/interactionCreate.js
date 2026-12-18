import { Events, MessageFlags } from 'discord.js';
import { buildNowPlayingPayload } from '../music/ui.js';

export default {
  name: Events.InteractionCreate,
  async execute(interaction, client) {
    if (interaction.isButton() && interaction.customId.startsWith('floss:')) {
      const player = client.lavalink?.getPlayer(interaction.guildId);
      if (!player) {
        return interaction.reply({ content: 'The music player is no longer active.', flags: MessageFlags.Ephemeral });
      }

      const userVoice = interaction.member?.voice?.channelId;
      if (!userVoice || userVoice !== player.voiceChannelId) {
        return interaction.reply({ content: 'Join the same voice channel as FLOSS to use these controls.', flags: MessageFlags.Ephemeral });
      }

      try {
        switch (interaction.customId) {
          case 'floss:toggle':
            await player.pause(!player.paused);
            return interaction.update(buildNowPlayingPayload(player));
          case 'floss:skip':
            await player.skip();
            return interaction.update({ content: 'Skipped the current track.', embeds: [], components: [] });
          case 'floss:stop':
            await player.destroy();
            return interaction.update({ content: 'Playback stopped. FLOSS left the voice channel.', embeds: [], components: [] });
          case 'floss:previous':
            if (!player.queue.previous?.length) {
              return interaction.reply({ content: 'There is no previous track available.', flags: MessageFlags.Ephemeral });
            }
            await player.queue.add(player.queue.previous.at(-1), 0);
            await player.skip();
            return interaction.update(buildNowPlayingPayload(player));
          default:
            return interaction.reply({ content: 'Unknown player control.', flags: MessageFlags.Ephemeral });
        }
      } catch (error) {
        console.error('[FLOSS:MUSIC] Player button failed:', error);
        if (interaction.deferred || interaction.replied) {
          return interaction.followUp({ content: 'That player action failed.', flags: MessageFlags.Ephemeral }).catch(() => {});
        }
        return interaction.reply({ content: 'That player action failed.', flags: MessageFlags.Ephemeral });
      }
    }

    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) {
      await interaction.reply({
        content: 'That command is not available right now.',
        flags: MessageFlags.Ephemeral
      }).catch(() => {});
      return;
    }

    try {
      await command.execute(interaction, client);
    } catch (error) {
      console.error(`Command /${interaction.commandName} failed:`, error);
      const payload = {
        content: 'An unexpected error occurred while running this command.',
        flags: MessageFlags.Ephemeral
      };
      if (interaction.replied || interaction.deferred) await interaction.followUp(payload).catch(() => {});
      else await interaction.reply(payload).catch(() => {});
    }
  }
};
