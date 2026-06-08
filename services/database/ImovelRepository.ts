import { getDb } from './db';

// Tipos compartilhados — re-exportados por ImovelService para retrocompatibilidade
export type GeoJSONPoint = {
  type: 'Point';
  coordinates: [number, number]; // [lng, lat]
};

export type ImovelProximo = {
  id: string;
  id_externo: string;
  logradouro: string;
  numero: string;
  bairro: string;
  complemento: string;
  elegivel: boolean;
  distancia: number;
  coletado_hoje: boolean;
  location: GeoJSONPoint | null;
};

export type ImovelParaSalvar = {
  id: string;
  id_externo?: string | null;
  iptu?: string | null;
  logradouro: string;
  numero: string;
  complemento?: string;
  bairro: string;
  morador?: string;
  telefone?: string;
  elegivel?: boolean;
  motivo_inelegivel?: string;
  location?: GeoJSONPoint | null;
  ativo?: boolean;
  sincronizado_em?: string;
};

type ImovelRow = {
  id: string;
  id_externo: string | null;
  logradouro: string;
  numero: string;
  bairro: string;
  complemento: string;
  elegivel: number;
  lat: number | null;
  lng: number | null;
};

function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6_371_000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export const ImovelRepository = {
  async upsertMany(imoveis: ImovelParaSalvar[]): Promise<void> {
    const db = getDb();
    await db.withExclusiveTransactionAsync(async tx => {
      for (const im of imoveis) {
        const lat = im.location?.coordinates[1] ?? null;
        const lng = im.location?.coordinates[0] ?? null;
        await tx.runAsync(
          `INSERT INTO imoveis
            (id, id_externo, iptu, logradouro, numero, complemento, bairro,
             morador, telefone, elegivel, motivo_inelegivel, lat, lng, ativo, sincronizado_em)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
           ON CONFLICT(id) DO UPDATE SET
             id_externo         = excluded.id_externo,
             iptu               = excluded.iptu,
             logradouro         = excluded.logradouro,
             numero             = excluded.numero,
             complemento        = excluded.complemento,
             bairro             = excluded.bairro,
             morador            = excluded.morador,
             telefone           = excluded.telefone,
             elegivel           = excluded.elegivel,
             motivo_inelegivel  = excluded.motivo_inelegivel,
             lat                = excluded.lat,
             lng                = excluded.lng,
             ativo              = excluded.ativo,
             sincronizado_em    = excluded.sincronizado_em`,
          [
            im.id,
            im.id_externo ?? null,
            im.iptu ?? null,
            im.logradouro,
            im.numero,
            im.complemento ?? '',
            im.bairro,
            im.morador ?? '',
            im.telefone ?? '',
            (im.elegivel ?? true) ? 1 : 0,
            im.motivo_inelegivel ?? '',
            lat,
            lng,
            (im.ativo ?? true) ? 1 : 0,
            im.sincronizado_em ?? new Date().toISOString(),
          ],
        );
      }
    });
  },

  async getProximos(
    lat: number,
    lng: number,
    raioMetros: number,
    coletadosHojeIds: Set<string> = new Set(),
  ): Promise<ImovelProximo[]> {
    const db = getDb();
    // Bounding box pre-filter (1° lat ≈ 111km)
    const deltaLat = raioMetros / 111_000;
    const deltaLng = raioMetros / (111_000 * Math.cos((lat * Math.PI) / 180));

    const rows = await db.getAllAsync<ImovelRow>(
      `SELECT id, id_externo, logradouro, numero, bairro, complemento, elegivel, lat, lng
       FROM imoveis
       WHERE ativo = 1
         AND lat IS NOT NULL AND lng IS NOT NULL
         AND lat BETWEEN ? AND ?
         AND lng BETWEEN ? AND ?`,
      [lat - deltaLat, lat + deltaLat, lng - deltaLng, lng + deltaLng],
    );

    return rows
      .map(row => {
        const distancia = haversine(lat, lng, row.lat!, row.lng!);
        return { row, distancia };
      })
      .filter(({ distancia }) => distancia <= raioMetros)
      .sort((a, b) => a.distancia - b.distancia)
      .map(({ row, distancia }) => ({
        id: row.id,
        id_externo: row.id_externo ?? '',
        logradouro: row.logradouro,
        numero: row.numero,
        bairro: row.bairro,
        complemento: row.complemento,
        elegivel: row.elegivel === 1,
        distancia: Math.round(distancia * 10) / 10,
        coletado_hoje: coletadosHojeIds.has(row.id),
        location: {
          type: 'Point' as const,
          coordinates: [row.lng!, row.lat!] as [number, number],
        },
      }));
  },

  async count(): Promise<number> {
    const db = getDb();
    const row = await db.getFirstAsync<{ n: number }>(
      'SELECT COUNT(*) AS n FROM imoveis WHERE ativo = 1',
    );
    return row?.n ?? 0;
  },
};
