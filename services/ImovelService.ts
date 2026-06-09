import NetInfo from '@react-native-community/netinfo';
import { ApiService } from './ApiService';
import { ImovelRepository } from './database/ImovelRepository';
import { ColetaRepository } from './database/ColetaRepository';

// Re-exportados para retrocompatibilidade com imports existentes
export type { GeoJSONPoint, ImovelProximo } from './database/ImovelRepository';
export type { ImovelParaSalvar } from './database/ImovelRepository';

import type { ImovelProximo, GeoJSONPoint } from './database/ImovelRepository';

export type ImovelProximosResponse = {
  imoveis: ImovelProximo[];
  total: number;
};

export type ImovelBuscarItem = {
  id: string;
  numero_iptu: string;
  endereco: string;
  numero_endereco: string;
  bairro: string;
  morador: string;
  elegivel: boolean;
  location: GeoJSONPoint | null;
  ultimo_coleta: { data: string; peso_kg: number } | null;
};

export type ImovelBuscarResponse = {
  imoveis: ImovelBuscarItem[];
  total: number;
};

export type ImovelDetail = {
  id: string;
  numero_iptu: string;
  endereco: string;
  numero_endereco: string;
  bairro: string;
  complemento: string;
  morador: string;
  telefone: string;
  elegivel: boolean;
  motivo_inelegivel: string | null;
  location: GeoJSONPoint | null;
  historico_coletas: { data: string; peso_kg: number }[];
  total_coletas: number;
};

async function isConnected(): Promise<boolean> {
  const state = await NetInfo.fetch();
  return state.isConnected === true && state.isInternetReachable !== false;
}

export class ImovelService extends ApiService {
  constructor() {
    super('imoveis/');
  }

  async getProximos(lat: number, lng: number, raio = 500): Promise<ImovelProximosResponse> {
    const online = await isConnected();

    if (!online) {
      const coletadosHoje = await ColetaRepository.getColetadosHojeIds();
      const imoveis = await ImovelRepository.getProximos(lat, lng, raio, coletadosHoje);
      return { imoveis, total: imoveis.length };
    }

    const res = await this.get<ImovelProximosResponse>(
      `proximos?lat=${lat}&lng=${lng}&raio=${raio}`,
    );
    return res.data;
  }

  async buscarPorEndereco(rua: string): Promise<ImovelBuscarResponse> {
    const res = await this.get<ImovelBuscarResponse>(
      `buscar?tipo=endereco&valor=${encodeURIComponent(rua)}`,
    );
    return res.data;
  }

  async buscarPorNumero(iptu: string): Promise<ImovelBuscarItem> {
    const res = await this.get<ImovelBuscarItem>(
      `buscar?tipo=numero&valor=${encodeURIComponent(iptu)}`,
    );
    return res.data;
  }

  async buscarPorQrCode(valor: string): Promise<ImovelBuscarItem> {
    const res = await this.get<ImovelBuscarItem>(
      `buscar?tipo=qrcode&valor=${encodeURIComponent(valor)}`,
    );
    return res.data;
  }

  async getById(id: string): Promise<ImovelDetail> {
    const res = await this.get<ImovelDetail>(id);
    return res.data;
  }
}
