import mongoose from 'mongoose';
import { env, isDemoMode } from './env.js';
let mongoConnected = false;
export async function initDatabase() {
    if (!env.MONGODB_URI) {
        if (isDemoMode) {
            console.warn('⚠️ [CareLoop AI] No MONGODB_URI provided. Starting in DEMO MODE with in-memory storage.');
            return { isConnected: false, mode: 'demo_memory' };
        }
        throw new Error('MONGODB_URI is required when DEMO_MODE is false.');
    }
    try {
        // Attempt short-timeout connection so startup doesn't hang if local mongo isn't running
        mongoose.set('strictQuery', false);
        await mongoose.connect(env.MONGODB_URI, {
            serverSelectionTimeoutMS: 3000,
            connectTimeoutMS: 3000,
        });
        mongoConnected = true;
        console.log('✅ [CareLoop AI] Connected to MongoDB database successfully.');
        return { isConnected: true, mode: 'mongodb' };
    }
    catch (error) {
        mongoConnected = false;
        if (isDemoMode) {
            console.warn(`⚠️ [CareLoop AI] MongoDB connection failed (${error.message}). Starting in DEMO MODE with local in-memory storage.`);
            return { isConnected: false, mode: 'demo_memory' };
        }
        else {
            console.error('❌ [CareLoop AI] FATAL: Production mode requires a functioning MongoDB instance.');
            throw error;
        }
    }
}
export function isMongoConnected() {
    return mongoConnected;
}
