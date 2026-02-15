import { createApp } from './app';
import { config } from './config/config';
import { logger } from './middleware/logger';

/**
 * Start Server
 */
const app = createApp();

app.listen(config.port, () => {
  logger.info({
    message: 'Server started',
    port: config.port,
    nodeEnv: config.nodeEnv,
  });
  console.log(`🚀 Server is running on http://localhost:${config.port}`);
  console.log(`📊 Health check: http://localhost:${config.port}/health`);
});
