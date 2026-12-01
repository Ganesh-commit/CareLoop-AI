import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
const AuthContext = createContext(undefined);
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [organization, setOrganization] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isDemoMode, setIsDemoMode] = useState(true);
    const [isDemoSession, setIsDemoSession] = useState(() => {
        return localStorage.getItem('careloop_is_demo') === 'true';
    });
    // Check initial authentication and backend health
    useEffect(() => {
        async function initAuth() {
            try {
                // Query backend health to check demo mode status
                try {
                    const healthRes = await api.get('/health');
                    if (healthRes.diagnostics?.demoMode !== undefined) {
                        setIsDemoMode(healthRes.diagnostics.demoMode);
                    }
                }
                catch (e) {
                    console.warn('Backend health check failed:', e);
                }
                const token = localStorage.getItem('careloop_token');
                const isDemo = localStorage.getItem('careloop_is_demo') === 'true';
                if (token) {
                    const res = await api.get('/auth/me');
                    if (res.success && res.data) {
                        setUser(res.data.user);
                        setOrganization(res.data.organization);
                        setIsDemoSession(isDemo);
                    }
                    else {
                        localStorage.removeItem('careloop_token');
                        localStorage.removeItem('careloop_is_demo');
                        setIsDemoSession(false);
                    }
                }
            }
            catch (err) {
                localStorage.removeItem('careloop_token');
                localStorage.removeItem('careloop_is_demo');
                setUser(null);
                setOrganization(null);
                setIsDemoSession(false);
            }
            finally {
                setIsLoading(false);
            }
        }
        initAuth();
    }, []);
    const login = async (email, password) => {
        setIsLoading(true);
        try {
            const res = await api.post('/auth/login', { email, password });
            if (res.success && res.data) {
                localStorage.setItem('careloop_token', res.data.token);
                localStorage.removeItem('careloop_is_demo');
                setIsDemoSession(false);
                setUser(res.data.user);
                setOrganization(res.data.organization);
            }
        }
        finally {
            setIsLoading(false);
        }
    };
    const demoLogin = async (role) => {
        setIsLoading(true);
        try {
            const res = await api.post('/auth/demo-login', { role });
            if (res.success && res.data) {
                localStorage.setItem('careloop_token', res.data.token);
                localStorage.setItem('careloop_is_demo', 'true');
                setIsDemoSession(true);
                setUser(res.data.user);
                setOrganization(res.data.organization);
            }
        }
        finally {
            setIsLoading(false);
        }
    };
    const startDemoSession = async (role = 'admin') => {
        await demoLogin(role);
    };
    const exitDemo = () => {
        localStorage.removeItem('careloop_token');
        localStorage.removeItem('careloop_is_demo');
        setIsDemoSession(false);
        setUser(null);
        setOrganization(null);
    };
    const register = async (data) => {
        setIsLoading(true);
        try {
            const res = await api.post('/auth/register', data);
            if (res.success && res.data) {
                localStorage.setItem('careloop_token', res.data.token);
                localStorage.removeItem('careloop_is_demo');
                setIsDemoSession(false);
                setUser(res.data.user);
                setOrganization(res.data.organization);
            }
        }
        finally {
            setIsLoading(false);
        }
    };
    const logout = () => {
        localStorage.removeItem('careloop_token');
        localStorage.removeItem('careloop_is_demo');
        setIsDemoSession(false);
        setUser(null);
        setOrganization(null);
    };
    const refreshUser = async () => {
        try {
            const res = await api.get('/auth/me');
            if (res.success && res.data) {
                setUser(res.data.user);
                setOrganization(res.data.organization);
            }
        }
        catch (err) {
            console.error('Failed to refresh user data:', err);
        }
    };
    return (<AuthContext.Provider value={{
            user,
            organization,
            isLoading,
            isAuthenticated: Boolean(user),
            isDemoMode,
            isDemoSession,
            login,
            demoLogin,
            startDemoSession,
            exitDemo,
            register,
            logout,
            refreshUser,
        }}>
      {children}
    </AuthContext.Provider>);
};
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
