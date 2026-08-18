import { AppSettings, Bill, BillItem, Customer, CustomerSummary, Stock, Transaction } from '@/types';
import type { SQLiteDatabase } from 'expo-sqlite';
import * as SQLite from 'expo-sqlite';

const DATABASE_NAME = 'khata_sanitary.db';
const DATABASE_VERSION = 1;

let db: SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLiteDatabase> {
  if (db) {
    return db;
  }
  db = await SQLite.openDatabaseAsync(DATABASE_NAME);
  await initDb(db);
  return db;
}

export function resetDb(): void {
  db = null;
}

async function initDb(database: SQLiteDatabase): Promise<void> {
  const result = await database.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version'
  );
  const currentVersion = result?.user_version ?? 0;

  if (currentVersion >= DATABASE_VERSION) {
    return;
  }

  await database.execAsync(`
    PRAGMA journal_mode = 'wal';

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      phone TEXT,
      email TEXT,
      address TEXT,
      notes TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS stock (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      category TEXT,
      unit TEXT,
      quantity REAL NOT NULL DEFAULT 0,
      cost_price REAL,
      selling_price REAL,
      notes TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY NOT NULL,
      customer_id TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('gave', 'got')),
      amount REAL NOT NULL,
      note TEXT,
      date INTEGER NOT NULL,
      related_bill_id TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
      FOREIGN KEY (related_bill_id) REFERENCES bills(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS bills (
      id TEXT PRIMARY KEY NOT NULL,
      bill_number TEXT NOT NULL,
      customer_id TEXT,
      supplier_name TEXT,
      total_amount REAL NOT NULL,
      amount_paid REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL CHECK (status IN ('pending', 'partial', 'paid')),
      date INTEGER NOT NULL,
      notes TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS bill_items (
      id TEXT PRIMARY KEY NOT NULL,
      bill_id TEXT NOT NULL,
      stock_id TEXT,
      name TEXT NOT NULL,
      quantity REAL NOT NULL,
      price REAL NOT NULL,
      total REAL NOT NULL,
      FOREIGN KEY (bill_id) REFERENCES bills(id) ON DELETE CASCADE,
      FOREIGN KEY (stock_id) REFERENCES stock(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_transactions_customer ON transactions(customer_id);
    CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
    CREATE INDEX IF NOT EXISTS idx_bills_customer ON bills(customer_id);
    CREATE INDEX IF NOT EXISTS idx_bill_items_bill ON bill_items(bill_id);
  `);

  await database.runAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}

export async function openDb(): Promise<SQLiteDatabase> {
  return getDb();
}

export function transformCustomer(row: Record<string, unknown> | null): Customer | null {
  if (!row) {
    return null;
  }
  return {
    id: row.id as string,
    name: (row.name as string) || '',
    phone: (row.phone as string) ?? null,
    email: (row.email as string) ?? null,
    address: (row.address as string) ?? null,
    notes: (row.notes as string) ?? null,
    createdAt: (row.created_at as number) ?? 0,
    updatedAt: (row.updated_at as number) ?? 0,
  };
}

export function transformStock(row: Record<string, unknown> | null): Stock | null {
  if (!row) {
    return null;
  }
  return {
    id: row.id as string,
    name: (row.name as string) || '',
    category: (row.category as string) ?? null,
    unit: (row.unit as string) ?? null,
    quantity: (row.quantity as number) ?? 0,
    costPrice: (row.cost_price as number) ?? null,
    sellingPrice: (row.selling_price as number) ?? null,
    notes: (row.notes as string) ?? null,
    createdAt: (row.created_at as number) ?? 0,
    updatedAt: (row.updated_at as number) ?? 0,
  };
}

export function transformTransaction(row: Record<string, unknown> | null): Transaction | null {
  if (!row) {
    return null;
  }
  return {
    id: row.id as string,
    customerId: (row.customer_id as string) ?? '',
    type: (row.type as 'gave' | 'got') ?? 'gave',
    amount: (row.amount as number) ?? 0,
    note: (row.note as string) ?? null,
    date: (row.date as number) ?? 0,
    relatedBillId: (row.related_bill_id as string) ?? null,
    createdAt: (row.created_at as number) ?? 0,
    updatedAt: (row.updated_at as number) ?? 0,
  };
}

export function transformBill(row: Record<string, unknown> | null): Bill | null {
  if (!row) {
    return null;
  }
  return {
    id: row.id as string,
    billNumber: (row.bill_number as string) ?? '',
    customerId: (row.customer_id as string) ?? null,
    supplierName: (row.supplier_name as string) ?? null,
    totalAmount: (row.total_amount as number) ?? 0,
    amountPaid: (row.amount_paid as number) ?? 0,
    status: (row.status as 'pending' | 'partial' | 'paid') ?? 'pending',
    date: (row.date as number) ?? 0,
    notes: (row.notes as string) ?? null,
    createdAt: (row.created_at as number) ?? 0,
    updatedAt: (row.updated_at as number) ?? 0,
  };
}

export function transformBillItem(row: Record<string, unknown> | null): BillItem | null {
  if (!row) {
    return null;
  }
  return {
    id: row.id as string,
    billId: (row.bill_id as string) ?? '',
    stockId: (row.stock_id as string) ?? null,
    name: (row.name as string) ?? '',
    quantity: (row.quantity as number) ?? 0,
    price: (row.price as number) ?? 0,
    total: (row.total as number) ?? 0,
  };
}

export async function getSettings(): Promise<Record<string, string> | null> {
  const database = await getDb();
  const rows = await database.getAllAsync<{ key: string; value: string }>(
    'SELECT key, value FROM settings'
  );
  if (!rows.length) {
    return null;
  }
  const settings: Record<string, string> = {};
  rows.forEach((row) => {
    settings[row.key] = row.value;
  });
  return settings;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
    key,
    value
  );
}

export async function getDefaultSettings(): Promise<AppSettings> {
  const existing = await getSettings();
  return {
    shopName: existing?.shopName ?? 'Khata Sanitary',
    ownerName: existing?.ownerName ?? '',
    address: existing?.address ?? null,
    phone: existing?.phone ?? null,
    currencySymbol: existing?.currencySymbol ?? 'Rs',
    createdAt: 0,
    updatedAt: 0,
  };
}

export async function getCustomerBalance(customerId: string): Promise<CustomerSummary> {
  const database = await getDb();
  const gaveRow = await database.getFirstAsync<{ total: number }>(
    'SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE customer_id = ? AND type = ?',
    customerId,
    'gave'
  );
  const gotRow = await database.getFirstAsync<{ total: number }>(
    'SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE customer_id = ? AND type = ?',
    customerId,
    'got'
  );
  const totalGave = gaveRow?.total ?? 0;
  const totalGot = gotRow?.total ?? 0;
  return {
    customerId,
    totalGave,
    totalGot,
    balance: totalGave - totalGot,
  };
}
