import { pageFromValues } from '../project/page.js';

/** What a command reads and writes: a file's text by path, a file written, and a line said. */
export interface Io {
  readonly read: (path: string) => string;
  readonly write: (path: string, text: string) => void;
  readonly say: (line: string) => void;
}

/** The command `page <values.json> <page.html>`: writes the forum's page from the values; 0 when written; 1, with the faults said, when not. */
export function main(args: readonly string[], io: Io): number {
  if (args.length !== 3 || args[0] !== 'page') {
    io.say('usage: page <values.json> <page.html>');
    return 1;
  }
  let values: unknown;
  try {
    values = JSON.parse(io.read(args[1]!));
  } catch {
    io.say(`page: ${args[1]} is not JSON`);
    return 1;
  }
  const built = pageFromValues(values);
  if ('faults' in built) {
    for (const fault of built.faults) io.say(`page: ${fault}`);
    return 1;
  }
  io.write(args[2]!, built.html);
  io.say(`page: wrote ${args[2]}`);
  return 0;
}
