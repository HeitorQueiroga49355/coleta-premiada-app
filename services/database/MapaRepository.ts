import { getDb } from './db';

export type MapaRow = {
  id: number;
  nome: string;
  lat: number;
  lng: number;
  raio: number;
  ultima_atualizacao: string;
};

export type MapaInput = Omit<MapaRow, 'id'>;

export const MapaRepository = {
  async getAll(): Promise<MapaRow[]> {
    const db = getDb();
    return db.getAllAsync<MapaRow>(
      `SELECT id, nome, lat, lng, raio, ultima_atualizacao FROM mapas ORDER BY nome ASC`,
    );
  },

  async count(): Promise<number> {
    const db = getDb();
    const row = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM mapas');
    return row?.n ?? 0;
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

  async delete(id: number): Promise<void> {
    const db = getDb();
    await db.runAsync('DELETE FROM mapas WHERE id = ?', [id]);
  },
};
