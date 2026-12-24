/** Keeps the listed string params of a raw URL search object and drops everything else. */
export function pickSearch<K extends string>(
  raw: Record<string, unknown>,
  keys: readonly K[],
): Partial<Record<K, string>> {
  const out: Record<string, string> = {};
  for (const key of keys) {
    const value = raw[key];
    if ((typeof value === "string" || typeof value === "number") && value !== "") {
      out[key] = String(value);
    }
  }
  return out as Partial<Record<K, string>>;
}

/** Applies changes to search params; an empty or undefined value removes the param. */
export function patchSearch<K extends string>(
  prev: Partial<Record<K, string>>,
  changes: { [P in K]?: string | undefined },
): Partial<Record<K, string>> {
  const merged: Record<string, string | undefined> = { ...prev, ...changes };
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(merged)) {
    if (value) out[key] = value;
  }
  return out as Partial<Record<K, string>>;
}
