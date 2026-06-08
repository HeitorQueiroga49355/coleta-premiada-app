import { apiClient, apiClientOpen } from './ApiClient';

export interface LoginPayload {
  matricula: string;
  senha: string;
}

export interface User {
  id: string;
  nome: string;
  matricula: string;
  email: string;
  avatar_url: string | null;
  zona: string;
  cargo?: string;
  role?: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export class AuthService {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const res = await apiClientOpen.post<LoginResponse>('auth/login', payload);
    return res.data;
  }

  async logout(): Promise<void> {
    await apiClient.post('auth/logout');
  }

  async me(): Promise<User> {
    const res = await apiClient.get<User>('me');
    return res.data;
  }
}
