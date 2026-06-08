import axios, { AxiosError } from 'axios';
import * as SecureStore from 'expo-secure-store';

// Em dispositivo físico substitua pelo IP da máquina: 'http://192.168.X.X:8002/api/'
export const API_BASE_URL = 'http://localhost:8002/api/';

type ErrorResponseType = {
  error?: string;
  code?: string;
};

let _onUnauthorized: (() => void | Promise<void>) | null = null;

export function setUnauthorizedHandler(fn: () => void | Promise<void>) {
  _onUnauthorized = fn;
}

export function setupAPIClient() {
  const instance = axios.create({ baseURL: API_BASE_URL });

  // Interceptor de requisição: injeta o Bearer token do SecureStore
  instance.interceptors.request.use(async config => {
    const token = await SecureStore.getItemAsync('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // Interceptor de resposta: trata 401 (sessão expirada / token inválido)
  instance.interceptors.response.use(
    response => response,
    (error: AxiosError) => {
      if (error.response?.status === 401) {
        _onUnauthorized?.();
      }
      const data = error.response?.data as ErrorResponseType;
      return Promise.reject(
        new Error(data?.error ?? `Erro ${error.response?.status ?? 'desconhecido'}`),
      );
    },
  );

  return instance;
}
