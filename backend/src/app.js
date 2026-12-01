import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env, isDemoMode, hasOpenAIKey } from './config/env.js';
import { isMongoConnected } from './config/database.js';
import { errorHandler } from './middleware/errorHandler.js';
// Route imports
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import handoffRoutes from './routes/handoffRoutes.js';
import teamRoutes from './routes/teamRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import auditRoutes from './routes/auditRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
export const app = express();
// Security Headers
app.use(helmet());
// CORS configuration
const allowedOrigins = [
    env.CORS_ORIGIN,
    env.FRONTEND_URL,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:5000',
].filter(Boolean);
app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps, curl, postman)
        if (!origin)
            return callback(null, true);
        if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === 'development') {
            return callback(null, true);
        }
        return callback(new Error('Blocked by CORS policy'));
    },
    credentials: true,
}));
// Rate Limiting (generous in development/demo, protected in production)
const limiter = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX_REQUESTS,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: 'Too many requests from this IP, please try again later.' },
});
app.use('/api/', limiter);
// Body parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
// Non-clinical coordination disclaimer header
app.use((req, res, next) => {
    res.setHeader('X-CareLoop-NonClinical', 'Care coordination only - not a medical diagnostic or prescription device');
    next();
});
// Health & Diagnostic Endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        service: 'CareLoop AI Coordination Engine',
        version: '1.0.0',
        diagnostics: {
            demoMode: isDemoMode,
            database: isMongoConnected() ? 'MongoDB (Persistent)' : 'In-Memory Demo Store (Local Sandbox)',
            mongoConnected: isMongoConnected(),
            openAIConfigured: hasOpenAIKey,
            openAIModel: env.OPENAI_MODEL,
            environment: env.NODE_ENV,
        },
        notice: isDemoMode
            ? 'Demo Mode Active: running with local fictional care circle data. Credential-free evaluation enabled.'
            : 'Production Mode Active',
    });
});
// Mount modular API routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/handoffs', handoffRoutes);
app.use('/api/team', teamRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/settings', settingsRoutes);
// 404 Route handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        error: `Route ${req.originalUrl} not found on CareLoop AI server.`,
    });
});
// Centralized Error Handling Middleware
app.use(errorHandler);
