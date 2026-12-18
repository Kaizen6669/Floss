import { Events, MessageFlags } from 'discord.js';

export default {
  name: Events.InteractionCreate,
  async execute(interaction, client) {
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

      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(payload).catch(() => {});
      } else {
        await interaction.reply(payload).catch(() => {});
      }
    }
  }
};
