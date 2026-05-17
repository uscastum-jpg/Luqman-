export interface InvoiceItem {
  id?: number;
  item_name: string;
  weight: number;
  rate: number;
  total: number;
}

export interface Invoice {
  id?: number;
  invoice_number: string;
  customer_name: string;
  customer_phone: string;
  total_weight: number;
  grand_total: number;
  advance: number;
  paid_cash: number;
  remaining: number;
  status: 'pending' | 'paid';
  createdAt: string;
  batch_id: number;
  items?: InvoiceItem[];
}

export interface InventoryItem {
  id: number;
  item_name: string;
  total_weight: number;
  avg_rate: number;
  stock_value: number;
  updatedAt: string;
}

export interface Batch {
  id: number;
  name: string;
  status: 'open' | 'closed';
  createdAt: string;
  closedAt: string | null;
}

export interface ReportsData {
  inventoryValue: number;
  pendingTotal: number;
  dailyTotal: number;
}
