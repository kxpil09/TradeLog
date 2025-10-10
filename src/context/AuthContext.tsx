// src/context/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../config/api';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isKiteLinked: boolean;
  linkKiteAccount: () => Promise<void>;
  checkKiteStatus: () => Promise<void>;
  handleKiteCallback: (requestToken: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isKiteLinked, setIsKiteLinked] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (token && storedUser) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(JSON.parse(storedUser));
      checkKiteStatus();
      
      // Check if there's a pending Kite token from a previous redirect
      const pendingToken = sessionStorage.getItem('pending_kite_token');
      if (pendingToken) {
        console.log('Found pending Kite token, processing...');
        sessionStorage.removeItem('pending_kite_token');
        // Redirect to callback page with the token
        window.location.href = `/kite-callback?request_token=${pendingToken}`;
      }
    }
  }, []);

  const login = async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    const { token, user: userData } = response.data.data;

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    setUser({
      id: userData.id,
      email: userData.email,
      name: userData.name,
      createdAt: new Date(userData.createdAt || Date.now()),
    });

    await checkKiteStatus();
  };

  const register = async (name: string, email: string, password: string) => {
    const response = await api.post('/auth/register', { name, email, password });
    const { token, user: userData } = response.data.data;

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    setUser({
      id: userData.id,
      email: userData.email,
      name: userData.name,
      createdAt: new Date(userData.createdAt || Date.now()),
    });
  };

  const logout = () => {
    setUser(null);
    setIsKiteLinked(false);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete api.defaults.headers.common['Authorization'];
  };

  const checkKiteStatus = async () => {
    try {
      const response = await api.get('/kite/status');
      setIsKiteLinked(response.data.data.isLinked);
    } catch (error) {
      console.error('Failed to check Kite status:', error);
      setIsKiteLinked(false);
    }
  };

  const linkKiteAccount = async () => {
    try {
      const response = await api.post('/kite/link');
      const { loginUrl } = response.data.data;
      
      // Redirect to Kite login in the same window
      // Kite will redirect back to your callback URL
      window.location.href = loginUrl;
    } catch (error) {
      throw new Error('Failed to link Kite account');
    }
  };

  const handleKiteCallback = async (requestToken: string): Promise<{ success: boolean; error?: string }> => {
    try {
      // FIXED: Changed from /kite/callback to /kite/connect
      const response = await api.post('/kite/connect', {
        request_token: requestToken
      });

      if (response.data.success) {
        // Update Kite linked status
        setIsKiteLinked(true);
        await checkKiteStatus();
        
        return { success: true };
      } else {
        return { 
          success: false, 
          error: response.data.error || 'Failed to link account' 
        };
      }
    } catch (error: any) {
      console.error('Kite callback error:', error);
      return { 
        success: false, 
        error: error.response?.data?.error || error.message || 'Network error occurred' 
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        isKiteLinked,
        linkKiteAccount,
        checkKiteStatus,
        handleKiteCallback,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};