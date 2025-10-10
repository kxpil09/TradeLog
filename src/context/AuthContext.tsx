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
      window.open(loginUrl, '_blank', 'width=600,height=700');
      setTimeout(() => checkKiteStatus(), 3000);
    } catch (error) {
      throw new Error('Failed to link Kite account');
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