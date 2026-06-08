import { AxiosRequestConfig } from 'axios';
import { apiClient } from './ApiClient';

export class ApiService {
  private endpoint: string;
  protected httpClient = apiClient;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
  }

  buildUrl(url: string) {
    return `${this.endpoint}${url}`;
  }

  get<T = unknown>(url: string, config?: AxiosRequestConfig) {
    return this.httpClient.get<T>(this.buildUrl(url), config);
  }

  post<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) {
    return this.httpClient.post<T>(this.buildUrl(url), data, config);
  }

  put<T = unknown>(url: string, data?: unknown) {
    return this.httpClient.put<T>(this.buildUrl(url), data);
  }

  patch<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) {
    return this.httpClient.patch<T>(this.buildUrl(url), data, config);
  }

  delete<T = unknown>(url: string) {
    return this.httpClient.delete<T>(this.buildUrl(url));
  }
}
