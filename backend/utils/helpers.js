export const nowIso = () => new Date().toISOString();

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function parseJsonArray(value) {
  try {
    const parsed = JSON.parse(value ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Escapes LIKE wildcards so user search terms are matched literally. */
export const likeTerm = (term) => `%${String(term).replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

export const toInt = (value, fallback) => {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : fallback;
};

export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

export const round = (n, digits = 1) => {
  const f = 10 ** digits;
  return Math.round((Number(n) || 0) * f) / f;
};

/** Returns an array of `days` ISO dates (YYYY-MM-DD, UTC) ending today. */
export function lastNDays(days) {
  const out = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}
