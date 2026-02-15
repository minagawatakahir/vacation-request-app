import initSqlJs, { Database as SqlJsDatabase } from 'sql.js';
import fs from 'fs';
import path from 'path';
import { config } from '../config/config';
import { logger } from '../middleware/logger';

let db: SqlJsDatabase | null = null;

/**
 * Initialize SQLite Database using sql.js
 */
export async function initializeDatabase(): Promise<SqlJsDatabase> {
  if (db) {
    return db;
  }

  try {
    const SQL = await initSqlJs();
    const dbPath = config.database.path;
    const dbDir = path.dirname(dbPath);

    // Create db directory if it doesn't exist
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    // Try to load existing database
    let fileBuffer: Buffer | undefined;
    if (fs.existsSync(dbPath)) {
      fileBuffer = fs.readFileSync(dbPath);
    }

    db = new SQL.Database(fileBuffer);

    // Execute schema
    const schemaPath = path.join(__dirname, '../../../db/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf-8');
    
    // Split schema by semicolon and execute each statement
    const statements = schema.split(';').filter(s => s.trim());
    for (const statement of statements) {
      try {
        db.run(statement);
      } catch (err) {
        // Ignore table already exists errors
        if (!(err instanceof Error) || !err.message.includes('table') || !err.message.includes('already exists')) {
          console.log('SQL statement:', statement);
          console.log('Error:', err);
        }
      }
    }

    // Save database to file
    saveDatabase();

    logger.info({ message: 'Database initialized', dbPath });

    return db;
  } catch (err) {
    logger.error({
      message: 'Failed to initialize database',
      error: err instanceof Error ? err.message : 'Unknown error',
    });
    throw err;
  }
}

/**
 * Save database to file
 */
export function saveDatabase(): void {
  if (!db) {
    return;
  }

  try {
    const data = db.export();
    const buffer = Buffer.from(data);
    const dbPath = config.database.path;
    fs.writeFileSync(dbPath, buffer);
  } catch (err) {
    logger.error({
      message: 'Failed to save database',
      error: err instanceof Error ? err.message : 'Unknown error',
    });
  }
}

/**
 * Get database instance
 */
export function getDatabase(): SqlJsDatabase {
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db;
}

/**
 * Close database connection
 */
export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}
