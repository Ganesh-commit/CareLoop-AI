import { app } from './app.js';
import { env, isDemoMode, hasOpenAIKey } from './config/env.js';
import { initDatabase } from './config/database.js';
async function startServer() {
    try {
        const dbStatus = await initDatabase();
        const server = app.listen(env.PORT, () => {
            console.log('================================================================');
            console.log(`🌿 CareLoop AI Backend Server running on http://localhost:${env.PORT}`);
            console.log(`📦 Database Mode: ${dbStatus.mode === 'mongodb' ? 'MongoDB (Connected)' : 'In-Memory Demo Repository'}`);
            console.log(`🤖 AI Engine: ${hasOpenAIKey ? `OpenAI API (${env.OPENAI_MODEL})` : 'Demo Agent Simulation (No API Key Required)'}`);
            console.log(`🎯 Demo Mode: ${isDemoMode ? 'ENABLED (Zero external credentials required)' : 'DISABLED'}`);
            console.log(`🔗 API Health: http://localhost:${env.PORT}/api/health`);
            console.log('================================================================');
        });
        // Graceful shutdown
        process.on('SIGTERM', () => {
            console.log('SIGTERM signal received: closing HTTP server');
            server.close(() => {
                console.log('HTTP server closed');
            });
        });
    }
    catch (error) {
        console.error('Failed to start CareLoop AI server:', error);
        process.exit(1);
    }
}
startServer();
