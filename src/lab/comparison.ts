/** Vergleichslinks enthalten nur Schlüssel aus dem Katalog, nie eine fremde URL. */
type Entry = { key: string; collection: string };

export function comparison<T extends Entry>(runs: T[], first?: string, second?: string) {
  const left = first ? runs.find((r) => r.key === first) : runs[0];
  if (!left) return null;
  const choices = runs.filter((r) => r.collection === left.collection && r.key !== left.key);
  const right = second ? choices.find((r) => r.key === second) : choices[0];
  return right ? [left, right] as const : null;
}
