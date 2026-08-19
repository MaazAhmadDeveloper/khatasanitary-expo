import { Customer } from '@/types';
import { transformCustomer, getDb, getCustomerBalance } from '@/services/db';
import { getTransactionsForCustomer } from '@/services/transactionService';
import { deleteBill, getBillItems } from '@/services/billService';
import { incrementStockQuantity } from '@/services/stockService';

export async function getAllCustomers(): Promise<Customer[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM customers ORDER BY name ASC'
  );
  return rows.map(transformCustomer).filter((c): c is Customer => c !== null);
}

export async function getCustomer(id: string): Promise<Customer | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<Record<string, unknown>>(
    'SELECT * FROM customers WHERE id = ?',
    id
  );
  return transformCustomer(row);
}

export async function createCustomer(customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>): Promise<Customer> {
  const db = await getDb();
  const now = Date.now();
  const id = `cust_${now}_${Math.random().toString(36).slice(2, 9)}`;
  await db.runAsync(
    'INSERT INTO customers (id, name, phone, email, address, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    id,
    customer.name,
    customer.phone ?? null,
    customer.email ?? null,
    customer.address ?? null,
    customer.notes ?? null,
    now,
    now
  );
  const created = await getCustomer(id);
  return created as Customer;
}

export async function updateCustomer(id: string, customer: Partial<Customer>): Promise<void> {
  const db = await getDb();
  const now = Date.now();
  const fields: Record<string, string> = {};
  const values: (string | number)[] = [];
  if (customer.name !== undefined) {
    fields.name = 'name = ?';
    values.push(customer.name);
  }
  if (customer.phone !== undefined) {
    fields.phone = 'phone = ?';
    values.push(customer.phone ?? '');
  }
  if (customer.email !== undefined) {
    fields.email = 'email = ?';
    values.push(customer.email ?? '');
  }
  if (customer.address !== undefined) {
    fields.address = 'address = ?';
    values.push(customer.address ?? '');
  }
  if (customer.notes !== undefined) {
    fields.notes = 'notes = ?';
    values.push(customer.notes ?? '');
  }
  if (Object.keys(fields).length === 0) {
    return;
  }
  values.push(now, now, id);
  const setClause = Object.values(fields).join(', ');
  await db.runAsync(
    `UPDATE customers SET ${setClause}, updated_at = ? WHERE id = ? AND updated_at = ?`,
    ...values
  );
}

export async function deleteCustomer(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM customers WHERE id = ?', id);
}

export async function deleteCustomerCascade(id: string): Promise<void> {
  const db = await getDb();
  const transactions = await getTransactionsForCustomer(id);
  for (const txn of transactions) {
    if (txn.relatedBillId) {
      const items = await getBillItems(txn.relatedBillId);
      for (const item of items) {
        if (item.stockId) {
          await incrementStockQuantity(item.stockId, item.quantity);
        }
      }
      await deleteBill(txn.relatedBillId);
    }
  }
  await db.runAsync('DELETE FROM transactions WHERE customer_id = ?', id);
  await db.runAsync('DELETE FROM customers WHERE id = ?', id);
}

export async function searchCustomers(query: string): Promise<Customer[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM customers WHERE name LIKE ? OR phone LIKE ? ORDER BY name ASC',
    `%${query}%`,
    `%${query}%`
  );
  return rows.map(transformCustomer).filter((c): c is Customer => c !== null);
}

export type CustomerWithBalance = Customer & { balance: number };

export async function getCustomersWithBalance(
  query?: string
): Promise<CustomerWithBalance[]> {
  const db = await getDb();
  const searchSql = query
    ? 'SELECT * FROM customers WHERE name LIKE ? OR phone LIKE ? ORDER BY name ASC'
    : 'SELECT * FROM customers ORDER BY name ASC';
  const params = query ? [`%${query}%`, `%${query}%`] : [];

  const rows = await db.getAllAsync<Record<string, unknown>>(searchSql, ...params);
  const customers = rows.map(transformCustomer).filter((c): c is Customer => c !== null);

  const result: CustomerWithBalance[] = [];
  for (const customer of customers) {
    const summary = await getCustomerBalance(customer.id);
    result.push({ ...customer, balance: summary.balance });
  }
  return result;
}
