import { AppError } from '../utils/AppError.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Password policy shared with the frontend: 8+ chars, upper, lower and a number. */
export function passwordProblems(pw = '') {
  const problems = [];
  if (pw.length < 8) problems.push('at least 8 characters');
  if (!/[a-z]/.test(pw)) problems.push('a lowercase letter');
  if (!/[A-Z]/.test(pw)) problems.push('an uppercase letter');
  if (!/\d/.test(pw)) problems.push('a number');
  return problems;
}

/**
 * Tiny declarative body validator.
 * rules: { field: { required, type: 'string'|'number'|'boolean'|'array'|'email'|'password',
 *                   min, max, oneOf, label, trim } }
 * Normalised values replace the originals on req.body; unknown fields are dropped.
 */
export const validateBody = (rules, { partial = false } = {}) => (req, _res, next) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const errors = {};
  const clean = {};

  for (const [field, rule] of Object.entries(rules)) {
    const label = rule.label || field;
    let value = body[field];
    const missing = value === undefined || value === null || (typeof value === 'string' && value.trim() === '');

    if (missing) {
      if (rule.required && !partial) errors[field] = `${label} is required`;
      else if (rule.default !== undefined && !partial) clean[field] = rule.default;
      continue;
    }

    switch (rule.type) {
      case 'number': {
        value = Number(value);
        if (!Number.isFinite(value)) { errors[field] = `${label} must be a number`; continue; }
        if (rule.integer) value = Math.round(value);
        if (rule.min !== undefined && value < rule.min) { errors[field] = `${label} must be at least ${rule.min}`; continue; }
        if (rule.max !== undefined && value > rule.max) { errors[field] = `${label} must be at most ${rule.max}`; continue; }
        break;
      }
      case 'boolean':
        value = value === true || value === 'true' || value === 1 || value === '1';
        break;
      case 'array':
        if (!Array.isArray(value)) { errors[field] = `${label} must be a list`; continue; }
        value = value.map((v) => String(v).trim()).filter(Boolean).slice(0, rule.max ?? 50);
        break;
      default: {
        value = String(value).trim();
        if (rule.type === 'email') {
          value = value.toLowerCase();
          if (!EMAIL_RE.test(value)) { errors[field] = 'Enter a valid email address'; continue; }
        }
        if (rule.type === 'password') {
          value = String(body[field]); // never trim passwords
          const problems = passwordProblems(value);
          if (problems.length) { errors[field] = `Password needs ${problems.join(', ')}`; continue; }
        }
        if (rule.min !== undefined && value.length < rule.min) { errors[field] = `${label} must be at least ${rule.min} characters`; continue; }
        if (rule.max !== undefined && value.length > rule.max) { errors[field] = `${label} must be at most ${rule.max} characters`; continue; }
      }
    }

    if (rule.oneOf && !rule.oneOf.includes(value)) {
      errors[field] = `${label} must be one of: ${rule.oneOf.join(', ')}`;
      continue;
    }
    clean[field] = value;
  }

  if (Object.keys(errors).length) {
    return next(AppError.badRequest(Object.values(errors)[0], errors));
  }
  req.body = clean;
  next();
};
