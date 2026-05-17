import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { Batch } from "../types";
import { Layers, Lock, Unlock, ArrowRight, CheckCircle2 } from "lucide-react";

export default function BatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);

  const loadBatches = () => api.getBatches().then(setBatches);

  useEffect(() => {
    loadBatches();
  }, []);

  const handleCloseBatch = async () => {
    if (!confirm("Close current batch? All current inventory and invoices will be locked into this batch.")) return;
    try {
      await api.closeBatch();
      loadBatches();
      alert("Batch closed. New empty batch created.");
    } catch (err) {
      alert("Failed to close batch");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Layers className="text-orange-500" size={24} />
          <h2 className="text-xl font-bold tracking-tight">Batches</h2>
        </div>
        <button
          onClick={handleCloseBatch}
          className="bg-red-500 hover:bg-red-600 text-white text-[10px] uppercase font-bold px-4 py-2 rounded-lg"
        >
          Close Current Batch
        </button>
      </div>

      <div className="space-y-3">
        {batches.map((batch) => (
          <div key={batch.id} className="bg-[#151619] border border-white/10 rounded-xl p-4 flex items-center justify-between group hover:border-white/20 transition-all shadow-sm">
            <div className="flex items-center gap-4">
               <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${batch.status === 'open' ? 'bg-green-500/10 text-green-500' : 'bg-zinc-500/10 text-zinc-500'}`}>
                 {batch.status === 'open' ? <Unlock size={24} /> : <Lock size={24} />}
               </div>
               <div>
                 <h3 className="font-bold text-lg leading-tight flex items-center gap-2">
                   {batch.name}
                   {batch.status === 'open' && (
                     <span className="text-[8px] bg-green-500 text-white px-1.5 py-0.5 rounded uppercase font-black">ACTIVE</span>
                   )}
                 </h3>
                 <p className="text-[10px] text-zinc-500 uppercase tracking-tighter mt-0.5">
                   {batch.status === 'open' ? `Started: ${new Date(batch.createdAt).toLocaleString()}` : `Closed: ${new Date(batch.closedAt!).toLocaleString()}`}
                 </p>
               </div>
            </div>
            
            <div className="flex items-center gap-3">
               {batch.status === 'closed' && (
                 <div className="text-right pr-2">
                    <span className="text-[10px] text-zinc-500 uppercase block font-bold mb-0.5">Status</span>
                    <div className="flex items-center gap-1 text-zinc-400 text-xs font-bold">
                       <CheckCircle2 size={12} />
                       Finalized
                    </div>
                 </div>
               )}
               <button className="w-10 h-10 rounded-full border border-white/5 flex items-center justify-center text-zinc-500 hover:bg-white/5 hover:text-white transition-all">
                 <ArrowRight size={18} />
               </button>
            </div>
          </div>
        ))}
      </div>

      <div className="p-6 border border-dashed border-white/10 rounded-2xl text-center space-y-1">
        <p className="text-xs text-zinc-500 font-medium">Auto-generating next batch on closure.</p>
        <p className="text-[10px] text-zinc-600 uppercase tracking-widest leading-relaxed">System supports unlimited batch history</p>
      </div>
    </div>
  );
}
