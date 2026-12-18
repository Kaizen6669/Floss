import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Check FLOSS response latency.'),
  async execute(interaction) {
    const sent = await interaction.reply({ content: 'Checking latency…', fetchReply: true });
    const latency = sent.createdTimestamp - interaction.createdTimestamp;

    const embed = new EmbedBuilder()
      .setColor(0x8B7CFF)
      .setTitle('FLOSS • Latency')
      .addFields(
        { name: 'Round trip', value: `${latency}ms`, inline: true },
        { name: 'Gateway', value: `${Math.round(interaction.client.ws.ping)}ms`, inline: true }
      )
      .setTimestamp();

    await interaction.editReply({ content: null, embeds: [embed] });
  }
};
