import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import { setUnauthorizedHandler } from '@/services/api';
import { updateAuthorizationHeader, removeAuthorizationHeader } from '@/services/ApiClient';
import { AuthService, User } from '@/services/AuthService';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (matricula: string, senha: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const authService = new AuthService();

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true,
  });

  // Registra o handler chamado pelo interceptor de resposta quando o backend retorna 401
  useEffect(() => {
    setUnauthorizedHandler(async () => {
      await SecureStore.deleteItemAsync('auth_token').catch(() => {});
      await SecureStore.deleteItemAsync('auth_user').catch(() => {});
      removeAuthorizationHeader();
      setState({ token: null, user: null, isLoading: false });
    });
  }, []);

  // Restaura a sessão persistida ao abrir o app
  useEffect(() => {
    (async () => {
      try {
        const token = await SecureStore.getItemAsync('auth_token');
        const userJson = await SecureStore.getItemAsync('auth_user');
        if (token && userJson) {
          updateAuthorizationHeader(token);
          setState({ token, user: JSON.parse(userJson), isLoading: false });
          return;
        }
      } catch {}
      setState(s => ({ ...s, isLoading: false }));
    })();
  }, []);

  const login = async (matricula: string, senha: string) => {
    const { token, user } = await authService.login({ matricula, senha });
    await SecureStore.setItemAsync('auth_token', token);
    await SecureStore.setItemAsync('auth_user', JSON.stringify(user));
    updateAuthorizationHeader(token);
    setState({ token, user, isLoading: false });
  };

  const logout = async () => {
    try { await authService.logout(); } catch {}
    await SecureStore.deleteItemAsync('auth_token');
    await SecureStore.deleteItemAsync('auth_user');
    removeAuthorizationHeader();
    setState({ token: null, user: null, isLoading: false });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
