// Mirrors the backend password policy (backend/middleware/validate.js).
export const PASSWORD_RULES = [
  { id: 'length', label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { id: 'lower', label: 'One lowercase letter', test: (p) => /[a-z]/.test(p) },
  { id: 'upper', label: 'One uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { id: 'number', label: 'One number', test: (p) => /\d/.test(p) },
];

export const isStrongPassword = (p = '') => PASSWORD_RULES.every((r) => r.test(p));

/** 0–4 score used by the strength meter. Symbols and extra length add a little. */
export function passwordScore(p = '') {
  if (!p) return 0;
  let score = PASSWORD_RULES.filter((r) => r.test(p)).length;
  if (p.length >= 12) score += 0.5;
  if (/[^A-Za-z0-9]/.test(p)) score += 0.5;
  return Math.min(4, Math.floor(score));
}

export const isEmail = (v = '') => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
