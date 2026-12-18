import { REST, Routes } from 'discord.js';
import { config } from './config.js';
import { createClient } from './core/client.js';
import { loadCommands } from './core/loader.js';

const client = createClient();
const commands = await loadCommands(client);
const body = commands.map((command) => command.data.toJSON());
const rest = new REST({ version: '10' }).setToken(config.token);

const route = config.guildId
  ? Routes.applicationGuildCommands(config.clientId, config.guildId)
  : Routes.applicationCommands(config.clientId);

await rest.put(route, { body });
console.log(`[FLOSS] Registered ${body.length} slash commands ${config.guildId ? 'to the development guild' : 'globally'}.`);
