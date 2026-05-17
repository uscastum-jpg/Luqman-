import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { Invoice } from "../types";
import { User, Phone, ArrowUpRight, DollarSign, Wallet, Plus } from "lucide-react";

export default function PendingPaymentsPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [paymentModal, setPaymentModal] = useState<{ id: number; remaining: number } | null>(null);
  const [payAmount, setPayAmount] = useState(0);

  const loadPending = () => api.getPendingPayments().then(setInvoices);

  useEffect(() => {
    loadPending();
  }, []);

  const handleAddPayment = async () => {
    if (!paymentModal || payAmount <= 0) return;
    try {
      await api.addPayment(paymentModal.id, payAmount);
      setPaymentModal(null);
      setPayAmount(0);
      loadPending();
      alert("Payment recorded successfully");
    } catch (err) {
      alert("Failed to add payment");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-500">Pending Receivables</h2>
        <div className="bg-red-500/10 text-red-500 px-2 py-0.5 rounded-full text-[10px] font-bold">
          {invoices.length} Pending
        </div>
      </div>

      <div className="space-y-3">
        {invoices.map((inv) => (
          <div key={inv.id} className="bg-[#151619] border border-white/10 rounded-xl p-4 space-y-4 shadow-sm relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-lg leading-none mb-1 flex items-center gap-2">
                  {inv.customer_name || "Unnamed Customer"}
                </h3>
                <span className="text-[10px] text-zinc-500 uppercase font-mono">{inv.invoice_number} • {new Date(inv.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-zinc-500 uppercase block mb-1">Remaining</span>
                <span className="text-xl font-mono font-bold text-red-500">₹{Math.round(inv.remaining).toLocaleString()}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/5">
              <div className="flex items-center gap-3">
                {inv.customer_phone && (
                  <a href={`tel:${inv.customer_phone}`} className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-500 hover:bg-green-500/20">
                    <Phone size={14} />
                  </a>
                )}
                <div className="flex flex-col">
                   <span className="text-[8px] text-zinc-500 uppercase font-bold tracking-tighter">Bill Amount</span>
                   <span className="text-xs font-mono font-bold">₹{Math.round(inv.grand_total).toLocaleString()}</span>
                </div>
              </div>
              <button
                onClick={() => {
                  setPaymentModal({ id: inv.id!, remaining: inv.remaining });
                  setPayAmount(Math.round(inv.remaining));
                }}
                className="bg-orange-500 hover:bg-orange-400 text-white text-[10px] uppercase font-bold px-4 py-2 rounded-lg flex items-center gap-2"
              >
                <Plus size={12} />
                Add Payment
              </button>
            </div>
          </div>
        ))}
        {invoices.length === 0 && (
          <div className="py-20 text-center space-y-2 opacity-30">
            <Wallet size={48} className="mx-auto" />
            <p className="text-sm font-medium">All bills are paid!</p>
          </div>
        )}
      </div>

      {/* Payment Modal Overlay */}
      {paymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#151619] border border-white/10 w-full max-w-xs rounded-2xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-center font-bold">Record Payment</h3>
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-zinc-500">Amount to Pay</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 font-mono">₹</span>
                <input
                  type="number"
                  value={payAmount}
                  onChange={(e) => setPayAmount(Number(e.target.value))}
                  className="w-full bg-[#1A1B1E] border border-white/5 rounded-xl pl-8 pr-4 py-3 text-lg font-mono outline-none focus:border-orange-500/50"
                  autoFocus
                />
              </div>
              <p className="text-[10px] text-zinc-500 text-right">Max: ₹{Math.round(paymentModal.remaining).toLocaleString()}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
               <button
                onClick={() => setPaymentModal(null)}
                className="py-3 rounded-xl border border-white/10 font-bold uppercase text-[10px] hover:bg-white/5"
               >
                 Cancel
               </button>
               <button
                onClick={handleAddPayment}
                className="py-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold uppercase text-[10px]"
               >
                 Pay Now
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
