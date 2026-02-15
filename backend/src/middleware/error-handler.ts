import { Request, Response, NextFunction } from 'express';
import { logger } from './logger';
import { RequestWithId } from './request-logger';
import { BusinessErrorCode, SystemErrorCode, HttpStatus } from '../models/enums';

/**
 * BusinessError Class
 * 業務例外を表すクラス
 */
export class BusinessError extends Error {
  constructor(
    public code: BusinessErrorCode,
    public httpStatus: HttpStatus,
    message: string,
    public details: Record<string, unknown> = {}
  ) {
    super(message);
    this.name = 'BusinessError';
  }
}

/**
 * ValidationError Class
 * バリデーションエラーを表すクラス
 */
export interface ValidationErrorField {
  name: string;
  message: string;
}

export class ValidationError extends BusinessError {
  constructor(fields: ValidationErrorField[]) {
    super(
      BusinessErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
      '入力内容に誤りがあります。',
      { fields }
    );
    this.name = 'ValidationError';
  }
}

/**
 * Error Handler Middleware
 * すべてのエラーをキャッチし、適切なレスポンスを返す
 */
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const requestId = (req as RequestWithId).requestId || 'unknown';

  // BusinessError の場合
  if (err instanceof BusinessError) {
    logger.warn({
      message: 'Business error occurred',
      requestId,
      errorCode: err.code,
      errorMessage: err.message,
      details: err.details,
    });

    res.status(err.httpStatus).json({
      errorCode: err.code,
      message: err.message,
      details: err.details,
    });
    return;
  }

  // SystemError（予期せぬエラー）の場合
  logger.error({
    message: 'Unexpected error occurred',
    requestId,
    errorName: err.name,
    errorMessage: err.message,
    stack: err.stack,
  });

  res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
    errorCode: SystemErrorCode.INTERNAL_ERROR,
    message: 'システムエラーが発生しました。時間をおいて再度お試しください。',
    details: {},
  });
};
