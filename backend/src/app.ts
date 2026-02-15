import express, { Express } from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { config } from './config/config';
import { requestLogger } from './middleware/logger';
import { errorHandler } from './middleware/error-handler';
import { VacationRequestRepository } from './repositories/vacation-request-repository';
import { VacationRequestService } from './services/vacation-request-service';
import { createRequestsRouter } from './routes/requests';
import { logger } from './middleware/logger';

/**
 * Initialize Database
 */
function initializeDatabase(): Database.Database {
  const dbPath = config.database.path;
  const dbDir = path.dirname(dbPath);

  // Create db directory if it doesn't exist
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const db = new Database(dbPath);

  // Execute schema
  const schemaPath = path.join(__dirname, '../../db/schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  db.exec(schema);

  logger.info({ message: 'Database initialized', dbPath });

  return db;
}

/**
 * Create Express Application
 */
export function createApp(): Express {
  const app = express();

  // Middleware
  app.use(cors({ origin: config.cors.origin }));
  app.use(express.json());
  app.use(requestLogger);

  // Initialize database and services
  const db = initializeDatabase();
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
