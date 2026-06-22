import { getDb } from './db';

export type ColetaOfflineStatus = 'pendente' | 'enviada' | 'erro';

export type ColetaOfflineHistoricoItem = {
  offline_id: string;
  imovel_id: string;
  imovel_iptu: string | null;
  imovel_logradouro: string;
  imovel_numero: string;
  peso_total_kg: number;
  data_hora: string;
  status: ColetaOfflineStatus;
};

export type ColetaOfflineRow = {
  offline_id: string;
  imovel_id: string;
  peso_total_kg: number;
  data_hora: string;
  foto_url: string;
  foto_base64: string;
  observacoes: string;
  status: ColetaOfflineStatus;
  tentativas: number;
  erro_ultima: string;
  criado_em: string;
};

type ColetaInput = Pick<ColetaOfflineRow, 'imovel_id' | 'peso_total_kg' | 'data_hora'> & {
  offline_id?: string;
  foto_url?: string;
  foto_base64?: string;
  observacoes?: string;
};

function uuidV4(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export const ColetaRepository = {
  async save(data: ColetaInput): Promise<string> {
    const db = getDb();
    const offline_id = data.offline_id ?? uuidV4();
    await db.runAsync(
      `INSERT OR IGNORE INTO coletas_offline
         (offline_id, imovel_id, peso_total_kg, data_hora, foto_url, foto_base64, observacoes, criado_em)
       VALUES (?,?,?,?,?,?,?,?)`,
      [
        offline_id,
        data.imovel_id,
        data.peso_total_kg,
        data.data_hora,
        data.foto_url ?? '',
        data.foto_base64 ?? '',
        data.observacoes ?? '',
        new Date().toISOString(),
      ],
    );
    return offline_id;
  },

  async countPendentes(): Promise<number> {
    const db = getDb();
    const row = await db.getFirstAsync<{ n: number }>(
      `SELECT COUNT(*) AS n FROM coletas_offline WHERE status = 'pendente'`,
    );
    return row?.n ?? 0;
  },

  async getAllPendentes(): Promise<ColetaOfflineRow[]> {
    const db = getDb();
    return db.getAllAsync<ColetaOfflineRow>(
      `SELECT * FROM coletas_offline WHERE status = 'pendente' ORDER BY criado_em ASC`,
    );
  },

  async getColetadosHojeIds(): Promise<Set<string>> {
    const db = getDb();
    const hoje = new Date().toISOString().slice(0, 10);
    const rows = await db.getAllAsync<{ imovel_id: string }>(
      `SELECT imovel_id FROM coletas_offline WHERE substr(data_hora, 1, 10) = ?`,
      [hoje],
    );
    return new Set(rows.map(r => r.imovel_id));
  },

  async markEnviada(offline_id: string): Promise<void> {
    const db = getDb();
    await db.runAsync(
      `UPDATE coletas_offline SET status = 'enviada' WHERE offline_id = ?`,
      [offline_id],
    );
  },

  async markErro(offline_id: string, erro: string): Promise<void> {
    const db = getDb();
    await db.runAsync(
      `UPDATE coletas_offline
       SET status = 'erro', tentativas = tentativas + 1, erro_ultima = ?
       WHERE offline_id = ?`,
      [erro, offline_id],
    );
  },

  async resetParaPendente(offline_id: string): Promise<void> {
    const db = getDb();
    await db.runAsync(
      `UPDATE coletas_offline SET status = 'pendente', erro_ultima = '' WHERE offline_id = ?`,
      [offline_id],
    );
  },

  async deleteEnviadas(): Promise<void> {
    const db = getDb();
    await db.runAsync(`DELETE FROM coletas_offline WHERE status = 'enviada'`);
  },

  async getHistoricoLocal(filtro: 'hoje' | 'ontem' | 'semana'): Promise<ColetaOfflineHistoricoItem[]> {
    const db = getDb();
    const hoje = new Date().toISOString().slice(0, 10);
    const ontem = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
    const semanaAtras = new Date(Date.now() - 7 * 86_400_000).toISOString().slice(0, 10);

    const [dateFilter, dateParam] =
      filtro === 'hoje'  ? [`substr(c.data_hora,1,10) = ?`, hoje] :
      filtro === 'ontem' ? [`substr(c.data_hora,1,10) = ?`, ontem] :
                           [`substr(c.data_hora,1,10) >= ?`, semanaAtras];

    return db.getAllAsync<ColetaOfflineHistoricoItem>(
      `SELECT
         c.offline_id,
         c.imovel_id,
         c.peso_total_kg,
         c.data_hora,
         c.status,
         COALESCE(i.logradouro, '') AS imovel_logradouro,
         COALESCE(i.numero,    '') AS imovel_numero,
         i.iptu                   AS imovel_iptu
       FROM coletas_offline c
       LEFT JOIN imoveis i ON c.imovel_id = i.id
       WHERE c.status != 'enviada'
         AND ${dateFilter}
       ORDER BY c.data_hora DESC`,
      [dateParam],
    );
  },
};
