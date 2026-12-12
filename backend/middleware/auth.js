import { verifyToken } from '../utils/security.js';
import { AppError } from '../utils/AppError.js';
import { UserModel } from '../models/userModel.js';

function readToken(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  return scheme === 'Bearer' && token ? token : null;
}

function loadUser(token) {
  const payload = verifyToken(token);
  if (!payload?.sub) return null;
  return UserModel.findById(payload.sub);
}

/** Requires a valid token; attaches the fresh user record to req.user. */
export function protect(req, _res, next) {
  const token = readToken(req);
  if (!token) return next(AppError.unauthorized());
  const user = loadUser(token);
  if (!user) return next(AppError.unauthorized('Your session has expired. Please sign in again.'));
  req.user = user;
  next();
}

/** Attaches req.user when a valid token is present, but never blocks the request. */
export function optionalAuth(req, _res, next) {
  const token = readToken(req);
  if (token) req.user = loadUser(token) || undefined;
  next();
}

/** Role-based access control. Use after `protect`. */
export const requireRole =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user) return next(AppError.unauthorized());
    if (!roles.includes(req.user.role)) return next(AppError.forbidden());
    next();
  };
