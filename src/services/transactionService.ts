import { Transaction } from '@/types';
import { transformTransaction, getDb } from '@/services/db';

export async function getAllTransactions(): Promise<Transaction[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM transactions ORDER BY date DESC'
  );
  return rows.map(transformTransaction).filter((t): t is Transaction => t !== null);
}

export async function getTransactionsForCustomer(customerId: string): Promise<Transaction[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM transactions WHERE customer_id = ? ORDER BY date DESC',
    customerId
  );
  return rows.map(transformTransaction).filter((t): t is Transaction => t !== null);
}

export async function getTransaction(id: string): Promise<Transaction | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<Record<string, unknown>>(
    'SELECT * FROM transactions WHERE id = ?',
    id
  );
  return transformTransaction(row);
}

export async function createTransaction(
  transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Transaction> {
  const db = await getDb();
  const now = Date.now();
  const id = `txn_${now}_${Math.random().toString(36).slice(2, 9)}`;
  await db.runAsync(
    'INSERT INTO transactions (id, customer_id, type, amount, note, date, related_bill_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    id,
    transaction.customerId,
    transaction.type,
    transaction.amount,
    transaction.note ?? null,
    transaction.date,
    transaction.relatedBillId ?? null,
    now,
    now
  );
  const created = await getTransaction(id);
  return created as Transaction;
}

export async function deleteTransaction(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM transactions WHERE id = ?', id);
}
