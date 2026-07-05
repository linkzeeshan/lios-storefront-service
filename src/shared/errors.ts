export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code = 'APP_ERROR',
    public details?: unknown
  ) {
    super(message);
  }
}

export const notFound = (message = 'Resource not found') => new AppError(404, message, 'NOT_FOUND');
export const forbidden = (message = 'Forbidden') => new AppError(403, message, 'FORBIDDEN');
export const badRequest = (message = 'Bad request', details?: unknown) => new AppError(400, message, 'BAD_REQUEST', details);
export const conflict = (message = 'Conflict') => new AppError(409, message, 'CONFLICT');
export const unauthorized = (message = 'Unauthorized') => new AppError(401, message, 'UNAUTHORIZED');
