import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { Invoice } from "../types";
import { Search, Receipt, Trash2, ChevronRight, Filter } from "lucide-react";

export default function RecordsPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [search, setSearch] = useState("");

  const loadInvoices = () => api.getInvoices().then(setInvoices);

  useEffect(() => {
    loadInvoices();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this invoice? Inventory stock will be reversed.")) return;
    try {
      await api.deleteInvoice(id);
      loadInvoices();
    } catch (err) {
      alert("Failed to delete");
    }
  };

  const filtered = invoices.filter(inv => 
    (inv.customer_name || "").toLowerCase().includes(search.toLowerCase()) ||
    inv.invoice_number.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
        <input
          type="text"
          placeholder="Search records..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-[#151619] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-orange-500/50"
        />
      </div>

      <div className="space-y-2">
        {filtered.map((inv) => (
          <div key={inv.id} className="bg-[#151619] border border-white/10 rounded-xl px-4 py-3 shadow-sm flex items-center justify-between group">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500">
                <Receipt size={20} />
              </div>
              <div>
                <h3 className="font-bold text-sm leading-tight">{inv.customer_name || "Cash Sale"}</h3>
                <div className="flex items-center gap-2 text-[10px] text-zinc-500 uppercase font-mono mt-0.5">
                  <span>{inv.invoice_number}</span>
                  <span>•</span>
                  <span>{new Date(inv.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-sm font-mono font-bold block">₹{Math.round(inv.grand_total).toLocaleString()}</span>
                <span className={`text-[9px] uppercase font-bold ${inv.status === 'paid' ? 'text-green-500' : 'text-red-500'}`}>
                   {inv.status}
                </span>
              </div>
              <button
                onClick={() => handleDelete(inv.id!)}
                className="w-8 h-8 rounded bg-red-500/10 text-red-500 flex items-center justify-center hover:bg-red-500/20 active:scale-90 transition-all opacity-0 group-hover:opacity-100"
              >
                <Trash2 size={14} />
              </button>
              <ChevronRight size={16} className="text-zinc-700" />
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="py-20 text-center opacity-30">
            <p className="text-sm">No records found</p>
          </div>
        )}
      </div>
    </div>
  );
}
