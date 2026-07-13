import axios, { AxiosError } from 'axios';
import * as SecureStore from 'expo-secure-store';
import NetInfo from '@react-native-community/netinfo';
import { ColetaRepository } from './database/ColetaRepository';

// Em dispositivo físico substitua pelo IP da máquina: 'http://192.168.X.X:8002/api/'
export const API_BASE_URL = 'http://192.168.0.13:8002/api/';

type ErrorResponseType = {
  error?: string;
  code?: string;
};

export class OfflineSavedError extends Error {
  readonly isOfflineSaved = true;
  readonly offlineId: string;

  constructor(offlineId: string) {
    super('Salvo offline');
    this.offlineId = offlineId;
    this.name = 'OfflineSavedError';
  }
}

let _onUnauthorized: (() => void | Promise<void>) | null = null;

export function setUnauthorizedHandler(fn: () => void | Promise<void>) {
  _onUnauthorized = fn;
}

async function isConnected(): Promise<boolean> {
  const state = await NetInfo.fetch();
  return state.isConnected === true && state.isInternetReachable !== false;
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

  // Interceptor de resposta: trata 401 e salva coletas offline quando sem internet
  instance.interceptors.response.use(
    response => response,
    async (error: AxiosError) => {
      if (error.response?.status === 401) {
        _onUnauthorized?.();
      }

      // Erro de rede (sem internet) + POST para coletas → salva localmente
      const isNetworkError = !error.response;
      const config = error.config;
      if (
        isNetworkError &&
        config?.method === 'post' &&
        typeof config.data === 'string' &&
        config.url?.includes('coletas/')
      ) {
        try {
          const online = await isConnected();
          if (!online) {
            const body = JSON.parse(config.data) as {
              imovel_id?: string;
              peso_total_kg?: number;
              data_hora?: string;
              observacoes?: string;
              offline_id?: string;
              foto_url?: string;
            };

            if (body.imovel_id && body.peso_total_kg != null && body.data_hora) {
              const offlineId = await ColetaRepository.save({
                imovel_id: body.imovel_id,
                peso_total_kg: body.peso_total_kg,
                data_hora: body.data_hora,
                observacoes: body.observacoes,
                foto_url: body.foto_url,
                offline_id: body.offline_id,
              });
              throw new OfflineSavedError(offlineId);
            }
          }
        } catch (innerError) {
          if (innerError instanceof OfflineSavedError) throw innerError;
          // falha ao salvar offline: deixa o erro original prosseguir
        }
      }

      const data = error.response?.data as ErrorResponseType;
      return Promise.reject(
        new Error(data?.error ?? `Erro ${error.response?.status ?? 'desconhecido'}`),
      );
    },
  );

  return instance;
}
