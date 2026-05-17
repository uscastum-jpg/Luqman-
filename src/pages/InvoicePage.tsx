import { useState, useEffect, useRef } from "react";
import { api } from "../lib/api";
import { sharing } from "../lib/sharing";
import { InvoiceItem, Invoice } from "../types";
import AutocompleteInput from "../components/AutocompleteInput";
import { Save, Share2, Printer, Plus, Trash2 } from "lucide-react";
import { motion } from "motion/react";

const INITIAL_ROW_COUNT = 18;

export default function InvoicePage() {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [items, setItems] = useState<InvoiceItem[]>(
    Array(INITIAL_ROW_COUNT).fill(null).map(() => ({ item_name: "", weight: 0, rate: 0, total: 0 }))
  );
  const [advance, setAdvance] = useState(0);
  const [paidCash, setPaidCash] = useState(0);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const receiptRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.getSuggestions().then(setSuggestions);
  }, []);

  const handleRowChange = (index: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...items];
    const item = { ...newItems[index], [field]: value };
    
    if (field === "weight" || field === "rate") {
      item.total = Number(item.weight || 0) * Number(item.rate || 0);
    }
    
    newItems[index] = item;
    setItems(newItems);
  };

  const totalWeight = items.reduce((acc, item) => acc + (Number(item.weight) || 0), 0);
  const grandTotal = items.reduce((acc, item) => acc + (Number(item.total) || 0), 0);
  const remaining = grandTotal - advance - paidCash;

  const currentInvoiceData: Invoice = {
    invoice_number: "DRAFT",
    customer_name: customerName,
    customer_phone: customerPhone,
    total_weight: totalWeight,
    grand_total: grandTotal,
    advance: advance,
    paid_cash: paidCash,
    remaining: remaining,
    status: 'pending',
    createdAt: new Date().toISOString(),
    batch_id: 0,
    items: items.filter(i => i.item_name && i.weight > 0)
  };

  const handleSave = async () => {
    const validItems = items.filter(i => i.item_name && i.weight > 0);
    if (validItems.length === 0) return alert("Please add at least one item.");

    setIsLoading(true);
    try {
      await api.saveInvoice({
        customer_name: customerName,
        customer_phone: customerPhone,
        items: validItems,
        advance,
        paid_cash: paidCash,
        grand_total: grandTotal,
        total_weight: totalWeight
      });
      alert("Invoice saved successfully!");
      // Reset
      setCustomerName("");
      setCustomerPhone("");
      setAdvance(0);
      setPaidCash(0);
      setItems(Array(INITIAL_ROW_COUNT).fill(null).map(() => ({ item_name: "", weight: 0, rate: 0, total: 0 })));
    } catch (err) {
      alert("Error saving invoice.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    if (receiptRef.current) {
      await sharing.shareAsImage("receipt-printable", `Invoice_${new Date().getTime()}`);
    }
  };

  return (
    <div className="space-y-4">
      {/* Hidden Printable Receipt for Export */}
      <div className="hidden">
        <div id="receipt-printable" ref={receiptRef} className="bg-white text-black p-8 w-[80mm] font-mono text-[10px] space-y-4">
          <div className="text-center border-b border-black pb-2">
            <h1 className="text-xl font-bold uppercase">ScrapTrack Pro</h1>
            <p>Invoice Receipt</p>
          </div>
          <div className="flex justify-between">
            <span>Customer: {customerName || 'Cash'}</span>
            <span>{new Date().toLocaleDateString()}</span>
          </div>
          <table className="w-full text-left">
            <thead className="border-b border-black">
              <tr>
                <th>Item</th>
                <th className="text-right">Wt</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {currentInvoiceData.items?.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.item_name}</td>
                  <td className="text-right">{item.weight}</td>
                  <td className="text-right">{item.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="border-t border-black pt-2 space-y-1">
            <div className="flex justify-between font-bold">
              <span>Grand Total</span>
              <span>₹{grandTotal}</span>
            </div>
            <div className="flex justify-between">
              <span>Advance/Paid</span>
              <span>₹{advance + paidCash}</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t border-black pt-1">
              <span>Remaining</span>
              <span>₹{remaining}</span>
            </div>
          </div>
          <div className="text-center text-[8px] pt-4">
            Thank you for your business!
          </div>
        </div>
      </div>

      {/* Customer Info */}
      <div className="bg-[#151619] border border-white/10 rounded-xl p-4 space-y-3 shadow-sm">
        <h2 className="text-xs uppercase font-bold tracking-widest text-zinc-500 mb-1">Customer Details</h2>
        <div className="grid grid-cols-1 gap-3">
          <input
            type="text"
            placeholder="Customer Name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full bg-[#1A1B1E] border border-white/5 rounded-lg px-3 py-2 text-sm focus:border-orange-500/50 outline-none"
          />
          <input
            type="tel"
            placeholder="Phone Number"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            className="w-full bg-[#1A1B1E] border border-white/5 rounded-lg px-3 py-2 text-sm focus:border-orange-500/50 outline-none"
          />
        </div>
        <div className="flex justify-between text-[10px] text-zinc-500 font-mono mt-1">
          <span>{new Date().toLocaleDateString()}</span>
          <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>

      {/* Invoice Rows */}
      <div className="bg-[#151619] border border-white/10 rounded-xl overflow-hidden shadow-sm">
        <div className="grid grid-cols-[1.5fr_1fr_1fr_1.2fr] bg-[#1A1B1E] border-b border-white/10 px-3 py-2 text-[10px] uppercase font-bold tracking-widest text-zinc-500">
          <div>Item Name</div>
          <div className="text-right">Weight</div>
          <div className="text-right">Rate</div>
          <div className="text-right">Total</div>
        </div>
        <div className="max-h-[300px] overflow-y-auto divide-y divide-white/5 custom-scrollbar">
          {items.map((item, idx) => (
            <div key={idx} className="grid grid-cols-[1.5fr_1fr_1fr_1.2fr] gap-1 px-2 py-1 items-center hover:bg-white/[0.02] transition-colors">
              <AutocompleteInput
                value={item.item_name}
                suggestions={suggestions}
                onChange={(val) => handleRowChange(idx, "item_name", val)}
                placeholder="Item..."
              />
              <input
                type="number"
                value={item.weight || ""}
                onChange={(e) => handleRowChange(idx, "weight", e.target.value)}
                className="w-full bg-transparent text-right text-sm outline-none px-1 py-1"
                placeholder="0"
              />
              <input
                type="number"
                value={item.rate || ""}
                onChange={(e) => handleRowChange(idx, "rate", e.target.value)}
                className="w-full bg-transparent text-right text-sm outline-none px-1 py-1"
                placeholder="0"
              />
              <div className="text-right text-sm font-mono text-orange-500/80 pr-1">
                {item.total > 0 ? Math.round(item.total).toLocaleString() : ""}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Totals & Payment */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#151619] border border-white/10 rounded-xl p-4 space-y-3">
           <h2 className="text-[10px] uppercase font-bold tracking-widest text-zinc-500">Calculations</h2>
           <div className="space-y-2">
             <div className="flex justify-between items-end">
               <span className="text-[10px] text-zinc-400">Total Wt</span>
               <span className="text-lg font-mono font-bold leading-none">{totalWeight} kg</span>
             </div>
             <div className="flex justify-between items-end">
               <span className="text-[10px] text-zinc-400">Grand Total</span>
               <span className="text-2xl font-mono font-bold text-orange-500 leading-none">₹{Math.round(grandTotal).toLocaleString()}</span>
             </div>
           </div>
        </div>

        <div className="bg-[#151619] border border-white/10 rounded-xl p-4 space-y-2">
           <h2 className="text-[10px] uppercase font-bold tracking-widest text-zinc-500">Payment</h2>
           <div className="space-y-2">
             <div className="flex flex-col gap-1">
               <span className="text-[10px] text-zinc-500 uppercase tracking-tighter">Advance</span>
               <input
                type="number"
                value={advance || ""}
                onChange={(e) => setAdvance(Number(e.target.value))}
                className="w-full bg-[#1A1B1E] border border-white/5 rounded px-2 py-1 text-sm outline-none"
              />
             </div>
             <div className="flex flex-col gap-1">
               <span className="text-[10px] text-zinc-500 uppercase tracking-tighter">Paid Cash</span>
               <input
                type="number"
                value={paidCash || ""}
                onChange={(e) => setPaidCash(Number(e.target.value))}
                className="w-full bg-[#1A1B1E] border border-white/5 rounded px-2 py-1 text-sm outline-none"
              />
             </div>
             <div className="pt-1 border-t border-white/5 flex justify-between">
               <span className="text-[10px] text-zinc-400">Remaining</span>
               <span className={remaining > 0 ? "text-sm font-bold text-red-500" : "text-sm font-bold text-green-500"}>
                 ₹{Math.round(remaining).toLocaleString()}
               </span>
             </div>
           </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3 pb-4 print:hidden">
        <button
          onClick={handleSave}
          disabled={isLoading}
          className="flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl shadow-lg transition-all active:scale-95"
        >
          <Save size={18} />
          <span>Save Invoice</span>
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button 
            onClick={handleShare}
            className="flex flex-col items-center justify-center gap-1 bg-[#151619] border border-white/10 rounded-xl hover:bg-white/5 transition-colors"
          >
            <Share2 size={16} />
            <span className="text-[9px] uppercase font-bold">Image</span>
          </button>
          <button 
            onClick={handlePrint}
            className="flex flex-col items-center justify-center gap-1 bg-[#151619] border border-white/10 rounded-xl hover:bg-white/5 transition-colors"
          >
            <Printer size={16} />
            <span className="text-[9px] uppercase font-bold">Print</span>
          </button>
        </div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #receipt-printable, #receipt-printable * {
            visibility: visible;
          }
          #receipt-printable {
            position: absolute;
            left: 0;
            top: 0;
            width: 80mm;
            display: block !important;
          }
        }
      `}</style>
    </div>
  );
}

