import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { InventoryItem } from "../types";
import { Search, Package, TrendingUp, DollarSign } from "lucide-react";

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.getInventory().then(setItems);
  }, []);

  const filtered = items.filter(i => i.item_name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      {/* Search & Header */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
        <input
          type="text"
          placeholder="Search items..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-[#151619] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-orange-500/50"
        />
      </div>

      {/* Inventory List */}
      <div className="grid grid-cols-1 gap-3">
        {filtered.map((item) => (
          <div key={item.id} className="bg-[#151619] border border-white/10 rounded-xl p-4 shadow-sm">
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500">
                  <Package size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-lg leading-tight">{item.item_name}</h3>
                  <span className="text-[10px] text-zinc-500 uppercase tracking-tighter">Updated: {new Date(item.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-zinc-500 uppercase block mb-1">Stock Value</span>
                <span className="text-lg font-mono font-bold text-orange-500 tracking-tight">₹{Math.round(item.stock_value).toLocaleString()}</span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/5">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-blue-500/10 flex items-center justify-center text-blue-500">
                  <TrendingUp size={12} />
                </div>
                <div>
                  <span className="text-[9px] text-zinc-500 block uppercase font-bold">Qty</span>
                  <span className="text-xs font-mono font-bold">{item.total_weight} kg</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-green-500/10 flex items-center justify-center text-green-500">
                  <DollarSign size={12} />
                </div>
                <div>
                  <span className="text-[9px] text-zinc-500 block uppercase font-bold">Avg Rate</span>
                  <span className="text-xs font-mono font-bold">₹{item.avg_rate.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="py-20 text-center space-y-2 opacity-30">
            <Package size={48} className="mx-auto" />
            <p className="text-sm font-medium">No items in stock</p>
          </div>
        )}
      </div>
    </div>
  );
}
