import { ApiService } from './ApiService';

export type HistoricoFiltro = 'hoje' | 'ontem' | 'semana';

export type HistoricoImovelResumo = {
  id: string;
  numero_iptu: string;
  endereco: string;
};

export type HistoricoItem = {
  id: string;
  codigo: string;
  imovel: HistoricoImovelResumo;
  peso_kg: string;
  data_hora: string;
  hora: string;
  sincronizado: boolean;
};

export type HistoricoResumo = {
  total_coletas: number;
  total_kg: number;
};

export type HistoricoResponse = {
  coletas: HistoricoItem[];
  resumo: HistoricoResumo;
  page: number;
  total_pages: number;
};

export type ColetaImovelDetalhe = {
  id: string;
  numero_iptu: string;
  endereco: string;
  bairro: string;
  morador: string;
};

export type ColetaColetorDetalhe = {
  id: string;
  nome: string;
  matricula: string;
};

export type ColetaDetalhe = {
  id: string;
  codigo: string;
  imovel: ColetaImovelDetalhe;
  coletor: ColetaColetorDetalhe;
  peso_total_kg: string;
  data_hora: string;
  foto_url: string | null;
  sincronizado: boolean;
  status: string;
  observacoes: string;
};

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
  foto_base64?: string;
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

  async criarColeta(data: ColetaPayload | FormData): Promise<ColetaOutput> {
    const config = data instanceof FormData
      ? { headers: { 'Content-Type': 'multipart/form-data' } }
      : {};
    const res = await this.post<ColetaOutput>('coletas', data, config);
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

  async getHistorico(tipoPeriodo: HistoricoFiltro | 'mes' = 'hoje', page = 1, limit = 30): Promise<HistoricoResponse> {
    const res = await this.get<HistoricoResponse>('coletas/historico', {
      params: { tipo_periodo: tipoPeriodo, page, limit },
    });
    return res.data;
  }

  async getColeta(id: string): Promise<ColetaDetalhe> {
    const res = await this.get<ColetaDetalhe>(`coletas/${id}`);
    return res.data;
  }
}
