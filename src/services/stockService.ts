import { Stock } from '@/types';
import { transformStock, getDb } from '@/services/db';

export async function getAllStock(): Promise<Stock[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM stock ORDER BY name ASC'
  );
  return rows.map(transformStock).filter((s): s is Stock => s !== null);
}

export async function getStock(id: string): Promise<Stock | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<Record<string, unknown>>(
    'SELECT * FROM stock WHERE id = ?',
    id
  );
  return transformStock(row);
}

export async function createStock(stock: Omit<Stock, 'id' | 'createdAt' | 'updatedAt'>): Promise<Stock> {
  const db = await getDb();
  const now = Date.now();
  const id = `stock_${now}_${Math.random().toString(36).slice(2, 9)}`;
  await db.runAsync(
    'INSERT INTO stock (id, name, category, unit, quantity, cost_price, selling_price, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    id,
    stock.name,
    stock.category ?? null,
    stock.unit ?? null,
    stock.quantity,
    stock.costPrice ?? null,
    stock.sellingPrice ?? null,
    stock.notes ?? null,
    now,
    now
  );
  const created = await getStock(id);
  return created as Stock;
}

export async function updateStock(id: string, stock: Partial<Stock>): Promise<void> {
  const db = await getDb();
  const now = Date.now();
  const fields: string[] = [];
  const values: (string | number)[] = [];
  if (stock.name !== undefined) {
    fields.push('name = ?');
    values.push(stock.name);
  }
  if (stock.category !== undefined) {
    fields.push('category = ?');
    values.push(stock.category ?? '');
  }
  if (stock.unit !== undefined) {
    fields.push('unit = ?');
    values.push(stock.unit ?? '');
  }
  if (stock.quantity !== undefined) {
    fields.push('quantity = ?');
    values.push(stock.quantity);
  }
  if (stock.costPrice !== undefined) {
    fields.push('cost_price = ?');
    values.push(stock.costPrice ?? 0);
  }
  if (stock.sellingPrice !== undefined) {
    fields.push('selling_price = ?');
    values.push(stock.sellingPrice ?? 0);
  }
  if (stock.notes !== undefined) {
    fields.push('notes = ?');
    values.push(stock.notes ?? '');
  }
  if (fields.length === 0) {
    return;
  }
  const setClause = fields.join(', ');
  values.push(now, id);
  await db.runAsync(
    `UPDATE stock SET ${setClause}, updated_at = ? WHERE id = ?`,
    ...values
  );
}

export async function deleteStock(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM stock WHERE id = ?', id);
}

export async function searchStock(query: string): Promise<Stock[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM stock WHERE name LIKE ? OR category LIKE ? ORDER BY name ASC',
    `%${query}%`,
    `%${query}%`
  );
  return rows.map(transformStock).filter((s): s is Stock => s !== null);
}

export async function getStockCategories(): Promise<string[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ category: string | null }>(
    "SELECT DISTINCT category FROM stock WHERE category IS NOT NULL AND TRIM(category) != '' ORDER BY category ASC"
  );
  return rows.map((r) => r.category as string).filter(Boolean);
}

export async function decrementStockQuantity(stockId: string, quantity: number): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'UPDATE stock SET quantity = MAX(quantity - ?, 0), updated_at = ? WHERE id = ?',
    quantity,
    Date.now(),
    stockId
  );
}

export async function incrementStockQuantity(stockId: string, quantity: number): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'UPDATE stock SET quantity = quantity + ?, updated_at = ? WHERE id = ?',
    quantity,
    Date.now(),
    stockId
  );
}
