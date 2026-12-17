export type QueryValue =
  | string | number | boolean | null | undefined
  | QueryValue[]
  | { [key: string]: QueryValue };

export type ArrayMode = 'repeat' | 'comma' | 'bracket' | 'index';

export interface StringifyOptions {
  arrayMode?: ArrayMode;
  sortKeys?: boolean;
  skipNullish?: boolean;
}

function encodePart(value: string): string {
  return encodeURIComponent(value);
}

export function stringifyQuery(params: Record<string, QueryValue>, options: StringifyOptions = {}): string {
  const mode = options.arrayMode ?? 'repeat';
  const skipNullish = options.skipNullish ?? false;
  const parts: string[] = [];

  const push = (key: string, value: QueryValue): void => {
    if (value === null || value === undefined) {
      if (!skipNullish) parts.push(`${encodePart(key)}=`);
      return;
    }
    if (Array.isArray(value)) {
      if (mode === 'comma') {
        parts.push(`${encodePart(key)}=${encodePart(value.map(String).join(','))}`);
      } else if (mode === 'bracket') {
        for (const item of value) push(`${key}[]`, item);
      } else if (mode === 'index') {
        value.forEach((item, i) => push(`${key}[${i}]`, item));
      } else {
        for (const item of value) push(key, item);
      }
      return;
    }
    if (typeof value === 'object') {
      const entries = Object.entries(value).sort(([a], [b]) => (options.sortKeys ? a.localeCompare(b) : 0));
      for (const [sub, subValue] of entries) push(`${key}[${sub}]`, subValue);
      return;
    }
    parts.push(`${encodePart(key)}=${encodePart(String(value))}`);
  };

  const entries = Object.entries(params);
  if (options.sortKeys) entries.sort(([a], [b]) => a.localeCompare(b));
  for (const [key, value] of entries) push(key, value);
  return parts.join('&');
}

export function parseQuery(qs: string): Record<string, string | string[]> {
  const clean = qs.startsWith('?') ? qs.slice(1) : qs;
  const out: Record<string, string | string[]> = {};
  if (!clean) return out;
  const params = new URLSearchParams(clean);
  for (const [key, value] of params.entries()) {
    const existing = out[key];
    if (existing === undefined) out[key] = value;
    else if (Array.isArray(existing)) existing.push(value);
    else out[key] = [existing, value];
  }
  return out;
}

export function coerceQuery<T extends Record<string, 'string' | 'number' | 'boolean'>>(
  qs: string,
  spec: T,
): { [K in keyof T]: T[K] extends 'number' ? number : T[K] extends 'boolean' ? boolean : string } {
  const raw = parseQuery(qs);
  const out: Record<string, unknown> = {};
  for (const [key, kind] of Object.entries(spec)) {
    const value = raw[key];
    const single = Array.isArray(value) ? value[0] : value;
    if (single === undefined) continue;
    if (kind === 'number') out[key] = Number(single);
    else if (kind === 'boolean') out[key] = single === 'true';
    else out[key] = single;
  }
  return out as { [K in keyof T]: T[K] extends 'number' ? number : T[K] extends 'boolean' ? boolean : string };
}
