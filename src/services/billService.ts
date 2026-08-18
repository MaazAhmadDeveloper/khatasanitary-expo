import { Bill } from '@/types';
import { transformBill, getDb } from '@/services/db';

export async function getAllBills(): Promise<Bill[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM bills ORDER BY date DESC'
  );
  return rows.map(transformBill).filter((b): b is Bill => b !== null);
}

export async function getBill(id: string): Promise<Bill | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<Record<string, unknown>>(
    'SELECT * FROM bills WHERE id = ?',
    id
  );
  return transformBill(row);
}

export async function createBill(bill: Omit<Bill, 'id' | 'createdAt' | 'updatedAt'>): Promise<Bill> {
  const db = await getDb();
  const now = Date.now();
  const id = `bill_${now}_${Math.random().toString(36).slice(2, 9)}`;
  await db.runAsync(
    'INSERT INTO bills (id, bill_number, customer_id, supplier_name, total_amount, amount_paid, status, date, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    id,
    bill.billNumber,
    bill.customerId ?? null,
    bill.supplierName ?? null,
    bill.totalAmount,
    bill.amountPaid,
    bill.status,
    bill.date,
    bill.notes ?? null,
    now,
    now
  );
  const created = await getBill(id);
  return created as Bill;
}

export async function updateBillPayment(id: string, amountPaid: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE bills SET amount_paid = ? WHERE id = ?', amountPaid, id);
}

export async function deleteBill(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM bills WHERE id = ?', id);
}
