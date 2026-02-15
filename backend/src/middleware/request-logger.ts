import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { logger } from './logger';

/**
 * RequestWithId Interface
 * リクエストにrequestIdを付与するための拡張インターフェース
 */
export interface RequestWithId extends Request {
  requestId: string;
}

/**
 * Request Logger Middleware
 * リクエストごとにrequestIdを生成し、ログに記録する
 */
export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const requestId = uuidv4();
  (req as RequestWithId).requestId = requestId;

  logger.info({
    message: 'Incoming request',
    requestId,
    method: req.method,
    path: req.path,
    query: req.query,
  });

  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    logger.info({
      message: 'Request completed',
      requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
    });
  });

  next();
};
