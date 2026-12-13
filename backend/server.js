import { config } from './config/env.js';
import app from './app.js';

app.listen(config.port, () => {
  console.log(`\n  \x1b[35m●\x1b[0m EduFlow API running at \x1b[36mhttp://localhost:${config.port}/api\x1b[0m\n`);
});
