const LEVELS = Object.freeze({ debug: 10, info: 20, warn: 30, error: 40 });
const configuredLevel = process.env.LOG_LEVEL?.toLowerCase() || 'info';
const threshold = LEVELS[configuredLevel] ?? LEVELS.info;

function write(level, scope, message, details) {
  if (LEVELS[level] < threshold) return;
  const prefix = `[${new Date().toISOString()}] [${level.toUpperCase()}] [${scope}]`;
  const output = details === undefined ? [prefix, message] : [prefix, message, details];
  console[level === 'debug' ? 'log' : level](...output);
}

export const logger = Object.freeze({
  debug: (scope, message, details) => write('debug', scope, message, details),
  info: (scope, message, details) => write('info', scope, message, details),
  warn: (scope, message, details) => write('warn', scope, message, details),
  error: (scope, message, details) => write('error', scope, message, details)
});