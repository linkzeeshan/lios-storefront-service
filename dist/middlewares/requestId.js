import { randomUUID } from 'node:crypto';
export function requestId(req, res, next) {
    const id = req.headers['x-request-id']?.toString() || randomUUID();
    res.setHeader('x-request-id', id);
    next();
}
