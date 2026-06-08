import axios from 'axios';
import { API_BASE_URL, setupAPIClient } from './api';

// Instância autenticada — usada por todos os endpoints protegidos
export const apiClient = setupAPIClient();

// Instância aberta — usada em endpoints públicos (login, register)
export const apiClientOpen = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

export function updateAuthorizationHeader(token: string) {
  apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

export function removeAuthorizationHeader() {
  delete apiClient.defaults.headers.common['Authorization'];
}
