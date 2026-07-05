import dotenv from 'dotenv';
import { z } from 'zod';
dotenv.config();
const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(4040),
    DATABASE_URL: z.string().url().or(z.string().startsWith('postgres://')).or(z.string().startsWith('postgresql://')),
    JWT_SECRET: z.string().min(32),
    JWT_ISSUER: z.string().default('lios'),
    JWT_AUDIENCE: z.string().default('lios-storefront'),
    CORS_ORIGIN: z.string().default('http://localhost:3000,http://localhost:5173'),
    LIOS_MESSAGING_SERVICE_URL: z.string().url().default('http://localhost:7081'),
    LIOS_MESSAGING_SERVICE_TOKEN: z.string().optional().default(''),
    PAYMENT_PROVIDER: z.enum(['mock', 'stripe', 'checkoutcom', 'adyen']).default('mock'),
    ENABLE_MOCK_CHECKOUT: z.coerce.boolean().default(true)
});
export const env = envSchema.parse(process.env);
export const corsOrigins = env.CORS_ORIGIN.split(',').map(x => x.trim()).filter(Boolean);
