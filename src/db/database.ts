import * as SQLite from 'expo-sqlite';
import AsyncStorage from '@react-native-async-storage/async-storage';
import housesPayload from '../../assets/data/houses.json';
import type { House } from '../types/house';

const SEED_KEY = 'houses_seed_v5';
const DB_NAME = 'khanemoallem.db';
const DATA_VERSION = String((housesPayload as { updatedAt?: string; count?: number }).updatedAt || '') + ':' + String((housesPayload as { count?: number }).count || 0);

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDb() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync(DB_NAME);
  }
  return dbPromise;
}

async function createSchema(db: SQLite.SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS houses (
      id INTEGER PRIMARY KEY NOT NULL,
      province TEXT NOT NULL,
      name TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_houses_province ON houses(province);
    CREATE INDEX IF NOT EXISTS idx_houses_name ON houses(name);
  `);
}

async function seedIfNeeded(db: SQLite.SQLiteDatabase) {
  const seeded = await AsyncStorage.getItem(SEED_KEY);
  const countRow = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) as c FROM houses');
  if (seeded === DATA_VERSION && (countRow?.c ?? 0) > 0) {
    return;
  }

  await db.execAsync('DELETE FROM houses');
  await db.withTransactionAsync(async () => {
    for (const house of housesPayload.houses as House[]) {
      await db.runAsync(
        'INSERT INTO houses (id, province, name, address, phone) VALUES (?, ?, ?, ?, ?)',
        house.id,
        house.province,
        house.name,
        house.address,
        house.phone
      );
    }
  });
  await AsyncStorage.setItem(SEED_KEY, DATA_VERSION);
}

export async function initDatabase() {
  const db = await getDb();
  await createSchema(db);
  await seedIfNeeded(db);
  return db;
}

export async function getProvinces(): Promise<{ province: string; count: number }[]> {
  const db = await getDb();
  return db.getAllAsync<{ province: string; count: number }>(
    'SELECT province, COUNT(*) as count FROM houses GROUP BY province ORDER BY province COLLATE NOCASE'
  );
}

export async function getHousesByProvince(province: string): Promise<House[]> {
  const db = await getDb();
  return db.getAllAsync<House>(
    'SELECT id, province, name, address, phone FROM houses WHERE province = ? ORDER BY name COLLATE NOCASE',
    province
  );
}

export async function getHouseById(id: number): Promise<House | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<House>(
    'SELECT id, province, name, address, phone FROM houses WHERE id = ?',
    id
  );
  return row ?? null;
}

export async function searchHouses(query: string): Promise<House[]> {
  const db = await getDb();
  const q = `%${query.trim()}%`;
  return db.getAllAsync<House>(
    `SELECT id, province, name, address, phone FROM houses
     WHERE name LIKE ? OR address LIKE ? OR phone LIKE ? OR province LIKE ?
     ORDER BY province COLLATE NOCASE, name COLLATE NOCASE
     LIMIT 200`,
    q,
    q,
    q,
    q
  );
}
