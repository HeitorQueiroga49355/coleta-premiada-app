import { ApiService } from './ApiService';

export type ColetaPayload = {
  offline_id: string;
  imovel_id: string;
  peso_total_kg: number;
  data_hora: string;
  foto_url?: string;
  foto_base64?: string;
  observacoes?: string;
};

export type ColetaOutput = {
  id: string;
  codigo: string;
  imovel_id: string;
  coletor_id: string;
  status: string;
  data_hora: string;
  peso_total_kg: string;
  foto_url: string | null;
  offline_id: string;
  sincronizado: boolean;
};

export type SincronizacaoStatus = {
  pendentes: number;
  sincronizadas_hoje: number;
  ultima_sincronizacao: string | null;
  conectado: boolean;
  proxima_tentativa_automatica: string | null;
  detalhes: {
    offline_id: string | null;
    imovel: string;
    status: string;
    tentativas: number;
    erro: string | null;
  }[];
};

export type SincronizarPayloadItem = {
  offline_id: string;
  imovel_id: string;
  peso_total_kg: number;
  data_hora: string;
  foto_url: string;
  observacoes: string;
};

export type SincronizarResultado = {
  sincronizadas: number;
  erros: number;
  resultados: {
    offline_id: string | null;
    sucesso: boolean;
    coleta_id: string | null;
    erro: string | null;
  }[];
};

export class ColetaService extends ApiService {
  constructor() {
    super('');
  }

  async criarColeta(data: ColetaPayload): Promise<ColetaOutput> {
    const res = await this.post<ColetaOutput>('coletas', data);
    return res.data;
  }

  async getSincronizacaoStatus(): Promise<SincronizacaoStatus> {
    const res = await this.get<SincronizacaoStatus>('sincronizacao/status');
    return res.data;
  }

  async sincronizar(coletas: SincronizarPayloadItem[]): Promise<SincronizarResultado> {
    const res = await this.post<SincronizarResultado>('sincronizar', { coletas });
    return res.data;
  }
}
