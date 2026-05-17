import { Invoice, InventoryItem, Batch, ReportsData } from "../types";

const API_URL = ""; // Relative to host

export const api = {
  async getInvoices(batchId?: number): Promise<Invoice[]> {
    const url = batchId ? `/api/invoices?batchId=${batchId}` : "/api/invoices";
    const res = await fetch(url);
    return res.json();
  },
  async getInvoice(id: number): Promise<Invoice> {
    const res = await fetch(`/api/invoices/${id}`);
    return res.json();
  },
  async saveInvoice(invoice: Partial<Invoice>): Promise<{ id: number; invoice_number: string }> {
    const res = await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(invoice),
    });
    return res.json();
  },
  async deleteInvoice(id: number): Promise<void> {
    await fetch(`/api/invoices/${id}`, { method: "DELETE" });
  },
  async getPendingPayments(): Promise<Invoice[]> {
    const res = await fetch("/api/pending-payments");
    return res.json();
  },
  async addPayment(invoice_id: number, amount: number): Promise<void> {
    await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ invoice_id, amount }),
    });
  },
  async getInventory(): Promise<InventoryItem[]> {
    const res = await fetch("/api/inventory");
    return res.json();
  },
  async getBatches(): Promise<Batch[]> {
    const res = await fetch("/api/batches");
    return res.json();
  },
  async closeBatch(): Promise<void> {
    await fetch("/api/batches/close", { method: "POST" });
  },
  async getSuggestions(): Promise<string[]> {
    const res = await fetch("/api/suggestions");
    return res.json();
  },
  async getReports(): Promise<ReportsData> {
    const res = await fetch("/api/reports");
    return res.json();
  },
};
