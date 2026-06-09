import * as SQLite from 'expo-sqlite';

let _db: SQLite.SQLiteDatabase | null = null;

export function getDb(): SQLite.SQLiteDatabase {
  if (!_db) {
    _db = SQLite.openDatabaseSync('coleta_premiada.db');
  }
  return _db;
}

const SCHEMA = `
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS imoveis (
    id TEXT PRIMARY KEY,
    id_externo TEXT,
    iptu TEXT,
    logradouro TEXT NOT NULL,
    numero TEXT NOT NULL,
    complemento TEXT DEFAULT '',
    bairro TEXT NOT NULL,
    morador TEXT DEFAULT '',
    telefone TEXT DEFAULT '',
    elegivel INTEGER NOT NULL DEFAULT 1,
    motivo_inelegivel TEXT DEFAULT '',
    lat REAL,
    lng REAL,
    ativo INTEGER NOT NULL DEFAULT 1,
    sincronizado_em TEXT
  );

  CREATE TABLE IF NOT EXISTS coletas_offline (
    offline_id TEXT PRIMARY KEY,
    imovel_id TEXT NOT NULL,
    peso_total_kg REAL NOT NULL,
    data_hora TEXT NOT NULL,
    foto_url TEXT DEFAULT '',
    observacoes TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pendente',
    tentativas INTEGER NOT NULL DEFAULT 0,
    erro_ultima TEXT DEFAULT '',
    criado_em TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS mapas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL UNIQUE,
    lat REAL NOT NULL,
    lng REAL NOT NULL,
    raio REAL NOT NULL,
    ultima_atualizacao TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS map_imoveis (
    mapa_id INTEGER NOT NULL,
    imovel_id TEXT NOT NULL,
    PRIMARY KEY (mapa_id, imovel_id)
  );
`;

export async function initDatabase(): Promise<void> {
  const db = getDb();
  await db.execAsync(SCHEMA);
  try {
    await db.runAsync(`ALTER TABLE coletas_offline ADD COLUMN foto_base64 TEXT DEFAULT ''`);
  } catch {
    // column already exists
  }
}
