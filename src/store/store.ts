// Decision: SH-014, SH-015
import type { Kind, Records } from '../leaf/stored.js';

/** The one way the forum reads and writes what it holds; a store in memory and one on D1 both keep it. */
export interface Store {
  /** The record of a kind with an id, or undefined when none was written. */
  get<K extends Kind>(kind: K, id: number): Promise<Records[K] | undefined>;
  /** Every record of a kind, by id. */
  all<K extends Kind>(kind: K): Promise<Records[K][]>;
  /** Writes records, each replacing any of its kind with the same id, all or none. */
  put(writes: readonly Write[]): Promise<void>;
  /** The id the next record of a kind takes: one more than the largest written, 1 when none. */
  nextId(kind: Kind): Promise<number>;
}

/** One record to write, with its kind. */
type Write = { [K in Kind]: { readonly kind: K; readonly record: Records[K] } }[Kind];

/** A store in memory: each kind a map by id, every record copied in and out. */
export function memoryStore(): Store {
  const tables = new Map<Kind, Map<number, object>>();
  const table = (kind: Kind) => tables.get(kind) ?? tables.set(kind, new Map()).get(kind)!;
  return {
    get: async <K extends Kind>(kind: K, id: number) => {
      const found = table(kind).get(id);
      return found === undefined ? undefined : ({ ...found } as Records[K]);
    },
    all: async <K extends Kind>(kind: K) => [...table(kind).values()].map((record) => ({ ...record }) as Records[K]).sort((a, b) => a.id - b.id),
    put: async (writes) => {
      for (const { kind, record } of writes) table(kind).set(record.id, { ...record });
    },
    nextId: async (kind) => Math.max(0, ...table(kind).keys()) + 1,
  };
}
