import { config } from '../config/env.js';

export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl || req.url}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  // Malformed JSON body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body is not valid JSON' });
  }
  // SQLite constraint errors (e.g. UNIQUE)
  if (err.code === 'ERR_SQLITE_ERROR' && /UNIQUE constraint failed/.test(err.message)) {
    return res.status(409).json({ message: 'That record already exists' });
  }

  const status = err.status || 500;
  if (status >= 500) console.error('[eduflow]', err);

  res.status(status).json({
    message: err.expose ? err.message : 'Something went wrong on our side. Please try again.',
    ...(err.details ? { errors: err.details } : {}),
    ...(!config.isProduction && status >= 500 ? { stack: err.stack } : {}),
  });
}

export function requestLogger(req, res, next) {
  if (!req.url.startsWith('/api')) return next();
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    const color = res.statusCode >= 500 ? 31 : res.statusCode >= 400 ? 33 : 32;
    console.log(`\x1b[${color}m${res.statusCode}\x1b[0m ${req.method} ${req.originalUrl || req.url} \x1b[90m${ms.toFixed(1)}ms\x1b[0m`);
  });
  next();
}
