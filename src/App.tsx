/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * ScrapTrack Pro
 * Mobile-First Scrap Management App
 */
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import Navigation from "./components/Navigation";
import InvoicePage from "./pages/InvoicePage";
import InventoryPage from "./pages/InventoryPage";
import PendingPaymentsPage from "./pages/PendingPaymentsPage";
import RecordsPage from "./pages/RecordsPage";
import ReportsPage from "./pages/ReportsPage";
import BatchesPage from "./pages/BatchesPage";

export default function App() {
  const [currentTab, setCurrentTab] = useState("invoice");

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-zinc-100 font-sans selection:bg-orange-500/30 overflow-x-hidden pb-16">
      {/* App Header */}
      <header className="sticky top-0 h-14 bg-[#151619] border-b border-white/10 flex items-center px-4 z-40">
        <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
          ScrapTrack <span className="text-orange-500">Pro</span>
        </h1>
      </header>

      {/* Main Content Area */}
      <main className="relative h-[calc(100vh-3.5rem-4rem)] overflow-y-auto overflow-x-hidden custom-scrollbar">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="p-4"
          >
            {currentTab === "invoice" && <InvoicePage />}
            {currentTab === "inventory" && <InventoryPage />}
            {currentTab === "pending" && <PendingPaymentsPage />}
            {currentTab === "records" && <RecordsPage />}
            {currentTab === "reports" && <ReportsPage />}
            {currentTab === "batches" && <BatchesPage />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <Navigation currentTab={currentTab} setTab={setCurrentTab} />

      {/* Global CSS Overrides for Mobile Feel */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
        }
        input::placeholder {
          color: rgba(255, 255, 255, 0.2);
        }
        input:focus {
          outline: none;
          border-color: #f97316 !important;
        }
      `}</style>
    </div>
  );
}

