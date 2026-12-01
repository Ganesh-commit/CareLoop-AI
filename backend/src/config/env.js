import dotenv from 'dotenv';
import { z } from 'zod';
dotenv.config();
const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.string().transform((val) => parseInt(val, 10)).default('5001'),
    FRONTEND_URL: z.string().default('http://localhost:5173'),
    CORS_ORIGIN: z.string().default('http://localhost:5173'),
    DEMO_MODE: z.string().transform((val) => val === 'true').default('true'),
    JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters').default('careloop_super_secret_jwt_key_development_only_change_in_prod_32chars!'),
    JWT_EXPIRES_IN: z.string().default('7d'),
    MONGODB_URI: z.string().default('mongodb://127.0.0.1:27017/careloop'),
    OPENAI_API_KEY: z.string().optional().default(''),
    OPENAI_MODEL: z.string().default('gpt-4o-mini'),
    RATE_LIMIT_WINDOW_MS: z.string().transform((val) => parseInt(val, 10)).default('900000'),
    RATE_LIMIT_MAX_REQUESTS: z.string().transform((val) => parseInt(val, 10)).default('300'),
});
const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
    console.error('Invalid environment variables:', parsed.error.format());
    throw new Error('Environment validation failed');
}
export const env = parsed.data;
export const isDemoMode = env.DEMO_MODE;
export const hasOpenAIKey = Boolean(env.OPENAI_API_KEY && env.OPENAI_API_KEY.trim().length > 0 && !env.OPENAI_API_KEY.includes('your-key-here'));
