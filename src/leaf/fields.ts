// Invariant: FOR-04
/** The largest id the store issues: Number.MAX_SAFE_INTEGER, so every id is exact. */
export const MAX_ID = Number.MAX_SAFE_INTEGER;

/** A record's fields as read from an unknown value: a plain object gives itself; anything else gives undefined. */
export function recordOf(value: unknown): Record<string, unknown> | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  return value as Record<string, unknown>;
}

/** Whether a value is a whole number from low to high, both included: isWhole(3, 1, 5) is true; isWhole(2.5, 1, 5) is false. */
export function isWhole(value: unknown, low: number, high: number): value is number {
  return Number.isInteger(value) && (value as number) >= low && (value as number) <= high;
}

/** Whether a value is an id the store could hold: a whole number from 1 to MAX_ID. */
export function isId(value: unknown): value is number {
  return isWhole(value, 1, MAX_ID);
}

/** The faults of a record's field names against a type's: each missing field and each field the type does not name, in words. */
export function nameFaults(record: Record<string, unknown>, fields: readonly string[], kind: string): string[] {
  const missing = fields.filter((field) => !Object.hasOwn(record, field)).map((field) => `${kind} has no ${field}`);
  const extra = Object.keys(record).filter((key) => !fields.includes(key)).map((key) => `${key} is not a field of ${kind}`);
  return [...missing, ...extra];
}

/** A name: one to eighty letters, digits, spaces and the marks . , ' & ( ) -, starting with a letter or a digit. */
export const NAME = /^[A-Za-z0-9][A-Za-z0-9 .,'&()-]{0,79}$/;

/** The words for a name that does not match NAME, as a fault of the field it is in. */
export const NAME_WORDS = 'is not one to eighty letters, digits, spaces and the marks . , \' & ( ) -';
