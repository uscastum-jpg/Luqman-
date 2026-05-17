import { Receipt, Boxes, CreditCard, History, BarChart3, Layers } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface NavProps {
  currentTab: string;
  setTab: (tab: string) => void;
}

const tabs = [
  { id: "invoice", label: "Invoice", icon: Receipt },
  { id: "inventory", label: "Inventory", icon: Boxes },
  { id: "pending", label: "Pending", icon: CreditCard },
  { id: "records", label: "Records", icon: History },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "batches", label: "Batches", icon: Layers },
];

export default function Navigation({ currentTab, setTab }: NavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 bg-[#151619] border-t border-white/10 flex items-center justify-around px-2 z-50">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = currentTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setTab(tab.id)}
            className={cn(
              "flex flex-col items-center justify-center gap-1 w-full h-full transition-colors",
              isActive ? "text-orange-500" : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            <Icon size={20} />
            <span className="text-[10px] font-medium tracking-tight uppercase">
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
