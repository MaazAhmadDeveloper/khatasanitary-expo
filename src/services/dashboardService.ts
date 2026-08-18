import { getDb, getCustomerBalance, transformTransaction } from '@/services/db';
import { getAllCustomers } from '@/services/customerService';
import { getAllStock } from '@/services/stockService';
import type { Transaction } from '@/types';

export interface RecentTransaction extends Transaction {
  customerName: string | null;
}

export interface DashboardSummary {
  totalBalance: number;
  totalGave: number;
  totalGot: number;
  recentTransactions: RecentTransaction[];
  customerCount: number;
  stockCount: number;
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const [customers, recentTxns] = await Promise.all([
    getAllCustomers(),
    getRecentTransactions(10),
  ]);

  // Aggregate per-customer balances:
  //   balance > 0 => customer owes the business => "You will get"
  //   balance < 0 => business owes the customer  => "You will give"
  let youWillGet = 0;
  let youWillGive = 0;

  for (const customer of customers) {
    const summary = await getCustomerBalance(customer.id);
    if (summary.balance > 0) {
      youWillGet += summary.balance;
    } else if (summary.balance < 0) {
      youWillGive += Math.abs(summary.balance);
    }
  }

  const totalBalance = youWillGet - youWillGive;

  return {
    totalBalance,
    totalGave: youWillGive,
    totalGot: youWillGet,
    recentTransactions: recentTxns,
    customerCount: customers.length,
    stockCount: await getStockCount(),
  };
}

export async function getRecentTransactions(limit: number): Promise<RecentTransaction[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    'SELECT t.*, c.name as customer_name FROM transactions t LEFT JOIN customers c ON t.customer_id = c.id ORDER BY t.date DESC LIMIT ?',
    limit
  );

  const result: RecentTransaction[] = [];
  for (const row of rows) {
    const txn = transformTransaction(row);
    if (txn) {
      result.push({
        ...txn,
        customerName: (row.customer_name as string) ?? null,
      });
    }
  }
  return result;
}

export async function getStockCount(): Promise<number> {
  const stock = await getAllStock();
  return stock.length;
}
