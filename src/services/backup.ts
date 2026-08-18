import { Bill, Customer, Stock, Transaction } from '@/types';

export type SyncResult = {
  success: boolean;
  message: string;
  syncedCount?: number;
};

export type BackupPayload = {
  customers: Customer[];
  stock: Stock[];
  transactions: Transaction[];
  bills: Bill[];
  exportedAt: number;
};

export async function exportData(): Promise<BackupPayload> {
  const { getAllCustomers } = await import('@/services/customerService');
  const { getAllStock } = await import('@/services/stockService');
  const { getAllTransactions } = await import('@/services/transactionService');
  const { getAllBills } = await import('@/services/billService');

  const [customers, stock, transactions, bills] = await Promise.all([
    getAllCustomers(),
    getAllStock(),
    getAllTransactions(),
    getAllBills(),
  ]);

  return {
    customers,
    stock,
    transactions,
    bills,
    exportedAt: Date.now(),
  };
}

export async function importData(payload: BackupPayload): Promise<SyncResult> {
  return {
    success: true,
    message: 'Import not yet implemented',
    syncedCount: 0,
  };
}

export async function syncToBackend(): Promise<SyncResult> {
  return {
    success: true,
    message: 'Backend sync not configured',
    syncedCount: 0,
  };
}
