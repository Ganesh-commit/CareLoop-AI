import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Organization, UserRole } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  organization: Organization | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isDemoMode: boolean;
  login: (email: string, password: string) => Promise<void>;
  demoLogin: (role: UserRole) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);

  // Check initial authentication and backend health
  useEffect(() => {
    async function initAuth() {
      try {
        // Query backend health to check demo mode status
        try {
          const healthRes: any = await api.get('/health');
          if (healthRes.diagnostics?.demoMode !== undefined) {
            setIsDemoMode(healthRes.diagnostics.demoMode);
          }
        } catch (e) {
          console.warn('Backend health check failed:', e);
        }

        const token = localStorage.getItem('careloop_token');
        if (token) {
          const res: any = await api.get('/auth/me');
          if (res.success && res.data) {
            setUser(res.data.user);
            setOrganization(res.data.organization);
          } else {
            localStorage.removeItem('careloop_token');
          }
        }
      } catch (err) {
        localStorage.removeItem('careloop_token');
        setUser(null);
        setOrganization(null);
      } finally {
        setIsLoading(false);
      }
    }

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res: any = await api.post('/auth/login', { email, password });
      if (res.success && res.data) {
        localStorage.setItem('careloop_token', res.data.token);
        setUser(res.data.user);
        setOrganization(res.data.organization);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const demoLogin = async (role: UserRole) => {
    setIsLoading(true);
    try {
      const res: any = await api.post('/auth/demo-login', { role });
      if (res.success && res.data) {
        localStorage.setItem('careloop_token', res.data.token);
        setUser(res.data.user);
        setOrganization(res.data.organization);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: any) => {
    setIsLoading(true);
    try {
      const res: any = await api.post('/auth/register', data);
      if (res.success && res.data) {
        localStorage.setItem('careloop_token', res.data.token);
        setUser(res.data.user);
        setOrganization(res.data.organization);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('careloop_token');
    setUser(null);
    setOrganization(null);
  };

  const refreshUser = async () => {
    try {
      const res: any = await api.get('/auth/me');
      if (res.success && res.data) {
        setUser(res.data.user);
        setOrganization(res.data.organization);
      }
    } catch (err) {
      console.error('Failed to refresh user data:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        organization,
        isLoading,
        isAuthenticated: Boolean(user),
        isDemoMode,
        login,
        demoLogin,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
