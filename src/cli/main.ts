import { mapFromValues, pageFromValues } from '../project/page.js';

/** What a command reads and writes: a file's text by path, a file written, and a line said. */
export interface Io {
  readonly read: (path: string) => string;
  readonly write: (path: string, text: string) => void;
  readonly say: (line: string) => void;
}

/** The commands `page <values.json> <page.html>` and `map <values.json> <map.html>`: each writes its page from the
 * values; 0 when written; 1, with the faults said, when not. */
export async function main(args: readonly string[], io: Io): Promise<number> {
  const command = args[0];
  if (args.length !== 3 || (command !== 'page' && command !== 'map')) {
    io.say('usage: page|map <values.json> <page.html>');
    return 1;
  }
  let values: unknown;
  try {
    values = JSON.parse(io.read(args[1]!));
  } catch {
    io.say(`${command}: ${args[1]} is not JSON`);
    return 1;
  }
  const built = command === 'page' ? pageFromValues(values) : await mapFromValues(values);
  if ('faults' in built) {
    for (const fault of built.faults) io.say(`${command}: ${fault}`);
    return 1;
  }
  io.write(args[2]!, built.html);
  io.say(`${command}: wrote ${args[2]}`);
  return 0;
}
