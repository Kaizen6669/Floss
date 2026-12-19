import { createClient } from './core/client.js';
import { loadCommands } from './core/loader.js';

const client = createClient();
const commands = await loadCommands(client);
const names = new Set();

for (const command of commands) {
  if (names.has(command.data.name)) {
    throw new Error(`Duplicate slash command name: ${command.data.name}`);
  }

  names.add(command.data.name);
  const definition = command.data.toJSON();

  if (!definition.name || !definition.description) {
    throw new Error(`Invalid slash command definition: ${command.data.name}`);
  }
}

console.log(`[FLOSS] Validated ${commands.length} slash command definitions.`);
