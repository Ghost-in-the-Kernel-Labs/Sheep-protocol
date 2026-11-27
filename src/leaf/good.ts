/** The goods a buy-side offer may name at founding (SH-003). */
export const GOODS = ['lamb', 'wool'] as const;

export type Good = (typeof GOODS)[number];

/** Whether a value is one of GOODS: isGood('wool') is true; isGood('beef') and isGood(1) are false. */
export function isGood(value: unknown): value is Good {
  return (GOODS as readonly unknown[]).includes(value);
}
