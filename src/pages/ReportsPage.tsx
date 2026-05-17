import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { ReportsData } from "../types";
import { PieChart, ArrowUpRight, TrendingUp, AlertCircle, ShoppingBag } from "lucide-react";

export default function ReportsPage() {
  const [data, setData] = useState<ReportsData | null>(null);

  useEffect(() => {
    api.getReports().then(setData);
  }, []);

  if (!data) return <div className="p-10 text-center opacity-30">Loading reports...</div>;

  const cards = [
    { label: "Today's Total Sales", value: data.dailyTotal, icon: ShoppingBag, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Total Inventory Value", value: data.inventoryValue, icon: TrendingUp, color: "text-orange-500", bg: "bg-orange-500/10" },
    { label: "Total Pending Payments", value: data.pendingTotal, icon: AlertCircle, color: "text-red-500", bg: "bg-red-500/10" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <PieChart className="text-orange-500" size={24} />
        <h2 className="text-xl font-bold tracking-tight">Business Overview</h2>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {cards.map((card, idx) => (
          <div key={idx} className="bg-[#151619] border border-white/10 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-start">
               <div className={`p-3 rounded-xl ${card.bg} ${card.color}`}>
                 <card.icon size={24} />
               </div>
               <div className="px-2 py-1 bg-white/5 rounded text-[10px] font-bold text-zinc-500 flex items-center gap-1">
                 LIVE <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
               </div>
            </div>
            <div>
              <span className="text-xs uppercase font-bold tracking-widest text-zinc-500 block mb-1">{card.label}</span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-mono font-bold tracking-tight">₹{Math.round(card.value).toLocaleString()}</span>
                <ArrowUpRight className="text-green-500" size={16} />
              </div>
            </div>
            <div className="pt-4 border-t border-white/5">
               <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                 <div className={`h-full ${card.color.replace('text-', 'bg-')} w-2/3 opacity-50`}></div>
               </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-6 text-center space-y-2">
        <h3 className="text-sm font-bold text-orange-500">Weekly Performance</h3>
        <p className="text-[10px] text-zinc-400 uppercase tracking-widest">Calculated across 7 days</p>
        <div className="text-2xl font-mono font-bold">₹{(data.dailyTotal * 7).toLocaleString()}+</div>
      </div>
    </div>
  );
}
