export interface Customer {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  createdAt: number;
  updatedAt: number;
}

export type TransactionType = 'gave' | 'got';

export interface Transaction {
  id: string;
  customerId: string;
  type: TransactionType;
  amount: number;
  note: string | null;
  date: number;
  relatedBillId: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface Stock {
  id: string;
  name: string;
  category: string | null;
  unit: string | null;
  quantity: number;
  costPrice: number | null;
  sellingPrice: number | null;
  notes: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface BillItem {
  id: string;
  billId: string;
  stockId: string | null;
  name: string;
  quantity: number;
  price: number;
  total: number;
}

export type BillStatus = 'pending' | 'partial' | 'paid';

export interface Bill {
  id: string;
  billNumber: string;
  customerId: string | null;
  supplierName: string | null;
  totalAmount: number;
  amountPaid: number;
  status: BillStatus;
  date: number;
  notes: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface CustomerSummary {
  customerId: string;
  totalGave: number;
  totalGot: number;
  balance: number;
}

export interface AppSettings {
  shopName: string;
  ownerName: string;
  address: string | null;
  phone: string | null;
  currencySymbol: string;
  createdAt: number;
  updatedAt: number;
}

export interface ImportedContact {
  id: string;
  name: string;
  phone: string;
}

export const TRANSACTION_TYPES: TransactionType[] = ['gave', 'got'];

export const BILL_STATUS: BillStatus[] = ['pending', 'partial', 'paid'];
