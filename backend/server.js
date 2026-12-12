import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import { BACKEND_ROOT, config } from './config/env.js';
import { createSchema, isEmpty } from './config/database.js';
import { seedDatabase, upgradeSampleVideos } from './seed/seed.js';
import apiRoutes from './routes/index.js';
import { errorHandler, notFound, requestLogger } from './middleware/errorHandler.js';

/* ----------------------------- Database setup ----------------------------- */
createSchema();
if (isEmpty()) {
  console.log('[eduflow] Empty database detected — seeding sample data…');
  seedDatabase();
} else {
  upgradeSampleVideos();
}

/* --------------------------------- App ----------------------------------- */
const app = express();
app.disable('x-powered-by');
app.use(
  cors({
    origin: (origin, cb) => cb(null, !origin || config.clientUrls.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)),
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(requestLogger);

app.use('/api', apiRoutes);
app.use('/api', notFound);

/* In production, serve the built React app from ../frontend/dist */
const distDir = path.resolve(BACKEND_ROOT, '../frontend/dist');
if (fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir, { maxAge: '1h', index: false }));
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`\n  \x1b[35m●\x1b[0m EduFlow API running at \x1b[36mhttp://localhost:${config.port}/api\x1b[0m\n`);
});

export default app;
