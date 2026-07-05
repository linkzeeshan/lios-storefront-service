import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { pinoHttp } from 'pino-http';
import { corsOrigins } from './config/env.js';
import { requestId } from './middlewares/requestId.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { router } from './routes.js';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './swagger.js';
export function createApp() {
    const app = express();
    app.disable('x-powered-by');
    app.use(requestId);
    app.use(pinoHttp());
    app.use(helmet());
    app.use(cors({ origin: corsOrigins, credentials: true }));
    app.use(compression());
    app.use(express.json({ limit: '1mb' }));
    app.use(rateLimit({ windowMs: 60_000, limit: 300, standardHeaders: true, legacyHeaders: false }));
    /**
     * @openapi
     * /health:
     *   get:
     *     summary: Health check
     *     description: Returns service health status
     *     responses:
     *       200:
     *         description: Service is healthy
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 status:
     *                   type: string
     *                 service:
     *                   type: string
     *                 time:
     *                   type: string
     */
    app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'lios-storefront-service', time: new Date().toISOString() }));
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
    app.use('/api/v1', router);
    app.use(notFoundHandler);
    app.use(errorHandler);
    return app;
}
