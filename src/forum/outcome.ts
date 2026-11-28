/** What a rule of the forum gives: the record it wrote, or its faults in words and nothing written. */
export type Outcome<T> = { readonly ok: true; readonly record: T } | { readonly ok: false; readonly faults: readonly string[] };

/** A refusal with its faults. */
export function refused<T>(...faults: string[]): Outcome<T> {
  return { ok: false, faults };
}
