import { getDb } from './db';

export type MapaRow = {
  id: number;
  nome: string;
  lat: number;
  lng: number;
  raio: number; // km
  ultima_atualizacao: string;
};

export type MapaComContagem = MapaRow & { imovel_count: number };

export type MapaInput = Omit<MapaRow, 'id'>;

export const MapaRepository = {
  async getAll(): Promise<MapaComContagem[]> {
    const db = getDb();
    return db.getAllAsync<MapaComContagem>(
      `SELECT m.id, m.nome, m.lat, m.lng, m.raio, m.ultima_atualizacao,
              COUNT(mi.imovel_id) AS imovel_count
       FROM mapas m
       LEFT JOIN map_imoveis mi ON m.id = mi.mapa_id
       GROUP BY m.id
       ORDER BY m.ultima_atualizacao DESC`,
    );
  },

  async getById(id: number): Promise<MapaRow | null> {
    const db = getDb();
    return db.getFirstAsync<MapaRow>(
      `SELECT id, nome, lat, lng, raio, ultima_atualizacao FROM mapas WHERE id = ?`,
      [id],
    );
  },

  async count(): Promise<number> {
    const db = getDb();
    const row = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM mapas');
    return row?.n ?? 0;
  },

  async insert(mapa: MapaInput): Promise<number> {
    const db = getDb();
    const result = await db.runAsync(
      `INSERT INTO mapas (nome, lat, lng, raio, ultima_atualizacao) VALUES (?,?,?,?,?)`,
      [mapa.nome, mapa.lat, mapa.lng, mapa.raio, mapa.ultima_atualizacao],
    );
    return result.lastInsertRowId;
  },

  async upsertByNome(mapa: MapaInput): Promise<void> {
    const db = getDb();
    await db.runAsync(
      `INSERT INTO mapas (nome, lat, lng, raio, ultima_atualizacao)
       VALUES (?,?,?,?,?)
       ON CONFLICT(nome) DO UPDATE SET
         lat               = excluded.lat,
         lng               = excluded.lng,
         raio              = excluded.raio,
         ultima_atualizacao = excluded.ultima_atualizacao`,
      [mapa.nome, mapa.lat, mapa.lng, mapa.raio, mapa.ultima_atualizacao],
    );
  },

  async updateUltimaAtualizacao(id: number, dt: string): Promise<void> {
    const db = getDb();
    await db.runAsync(`UPDATE mapas SET ultima_atualizacao = ? WHERE id = ?`, [dt, id]);
  },

  async delete(id: number): Promise<void> {
    return MapaRepository.deleteById(id);
  },

  async deleteById(id: number): Promise<void> {
    const db = getDb();
    await db.runAsync('DELETE FROM map_imoveis WHERE mapa_id = ?', [id]);
    await db.runAsync('DELETE FROM mapas WHERE id = ?', [id]);
  },

  async saveImovelLinks(mapaId: number, imovelIds: string[]): Promise<void> {
    if (imovelIds.length === 0) return;
    const db = getDb();
    await db.withExclusiveTransactionAsync(async tx => {
      for (const imovelId of imovelIds) {
        await tx.runAsync(
          `INSERT OR IGNORE INTO map_imoveis (mapa_id, imovel_id) VALUES (?,?)`,
          [mapaId, imovelId],
        );
      }
    });
  },

  async deleteImovelLinks(mapaId: number): Promise<void> {
    const db = getDb();
    await db.runAsync('DELETE FROM map_imoveis WHERE mapa_id = ?', [mapaId]);
  },
};
