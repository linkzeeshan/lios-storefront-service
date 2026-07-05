export class AppError extends Error {
    statusCode;
    code;
    details;
    constructor(statusCode, message, code = 'APP_ERROR', details) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
    }
}
export const notFound = (message = 'Resource not found') => new AppError(404, message, 'NOT_FOUND');
export const forbidden = (message = 'Forbidden') => new AppError(403, message, 'FORBIDDEN');
export const badRequest = (message = 'Bad request', details) => new AppError(400, message, 'BAD_REQUEST', details);
export const conflict = (message = 'Conflict') => new AppError(409, message, 'CONFLICT');
export const unauthorized = (message = 'Unauthorized') => new AppError(401, message, 'UNAUTHORIZED');
