import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/custom.errors';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
    });
    return;
  }

  // Catat error server yang tidak terduga
  console.error('Unhandled server error:', err);

  res.status(500).json({
    status: 'error',
    message: 'Internal Server Error',
  });
}
