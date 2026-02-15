import express, { Express } from 'express';
import cors from 'cors';
import { config } from './config/config';
import { requestLogger } from './middleware/request-logger';
import { errorHandler } from './middleware/error-handler';
import { VacationRequestRepository } from './repositories/vacation-request-repository';
import { VacationRequestService } from './services/vacation-request-service';
import { createRequestsRouter } from './routes/requests';
import { initializeDatabase } from './db/database';

/**
 * Create Express Application
 */
export async function createApp(): Promise<Express> {
  const app = express();

  // Middleware
  app.use(cors({ origin: config.cors.origin }));
  app.use(express.json());
  app.use(requestLogger);

  // Initialize database and services
  const db = await initializeDatabase();
  const repository = new VacationRequestRepository(db);
  const service = new VacationRequestService(repository);

  // Routes
  app.use('/api/v1/requests', createRequestsRouter(service));

  // Health check
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Error handler (must be last)
  app.use(errorHandler);

  return app;
}
