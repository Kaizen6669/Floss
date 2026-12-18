import { readdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

async function loadModules(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const modules = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      modules.push(...await loadModules(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      modules.push(await import(pathToFileURL(fullPath).href));
    }
  }

  return modules;
}

export async function loadCommands(client) {
  const directory = path.resolve('src/commands');
  const modules = await loadModules(directory);

  for (const module of modules) {
    const command = module.default;

    if (!command?.data?.name || typeof command.execute !== 'function') {
      throw new TypeError(`Invalid command module: ${module.default?.data?.name ?? 'unknown'}`);
    }

    if (client.commands.has(command.data.name)) {
      throw new Error(`Duplicate command name: ${command.data.name}`);
    }

    client.commands.set(command.data.name, command);
  }

  return [...client.commands.values()];
}

export async function loadEvents(client) {
  const directory = path.resolve('src/events');
  const modules = await loadModules(directory);

  for (const module of modules) {
    const event = module.default;

    if (!event?.name || typeof event.execute !== 'function') {
      throw new TypeError('Invalid event module.');
    }

    const handler = (...args) => event.execute(...args, client);
    if (event.once) client.once(event.name, handler);
    else client.on(event.name, handler);
  }
}
