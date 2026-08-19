import { Bill, BillItem } from '@/types';
import { transformBill, transformBillItem, getDb } from '@/services/db';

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

export async function getBillItems(billId: string): Promise<BillItem[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM bill_items WHERE bill_id = ?',
    billId
  );
  return rows.map(transformBillItem).filter((item): item is BillItem => item !== null);
}

export async function createBillItem(item: Omit<BillItem, 'id'>): Promise<BillItem> {
  const db = await getDb();
  const now = Date.now();
  const id = `bi_${now}_${Math.random().toString(36).slice(2, 9)}`;
  await db.runAsync(
    'INSERT INTO bill_items (id, bill_id, stock_id, name, quantity, price, total) VALUES (?, ?, ?, ?, ?, ?, ?)',
    id,
    item.billId,
    item.stockId ?? null,
    item.name,
    item.quantity,
    item.price,
    item.total
  );
  const row = await db.getFirstAsync<Record<string, unknown>>(
    'SELECT * FROM bill_items WHERE id = ?',
    id
  );
  return transformBillItem(row) as BillItem;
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

export async function updateBill(
  id: string,
  updates: Partial<Pick<Bill, 'totalAmount' | 'notes'>>
): Promise<void> {
  const db = await getDb();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];
  if (updates.totalAmount !== undefined) {
    fields.push('total_amount = ?');
    values.push(updates.totalAmount);
  }
  if (updates.notes !== undefined) {
    fields.push('notes = ?');
    values.push(updates.notes);
  }
  if (fields.length === 0) {
    return;
  }
  values.push(Date.now(), id);
  await db.runAsync(
    `UPDATE bills SET ${fields.join(', ')}, updated_at = ? WHERE id = ?`,
    ...values
  );
}

export async function deleteBill(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM bills WHERE id = ?', id);
}

export async function deleteBillItems(billId: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM bill_items WHERE bill_id = ?', billId);
}
