"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Filter, ArrowUpDown, ExternalLink, ShieldCheck, ShieldAlert, Loader2 } from "lucide-react";
import { fetchMarketplaceListings, fetchMarketplaceListingDetails } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";

export default function MarketplacePage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMarketplaceListings()
      .then(async (data) => {
        const detailedAssets = await Promise.all(
          data.map(async (listing: any) => {
            return await fetchMarketplaceListingDetails(listing.battery_id);
          })
        );
        setAssets(detailedAssets);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const filteredAssets = assets.filter(a => 
    a.battery.battery_id.toLowerCase().includes(searchTerm.toLowerCase()) || 
    a.battery.manufacturer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: "easeOut" }}
      className="max-w-6xl mx-auto space-y-6 relative"
    >
      <div className="flex items-end justify-between pb-4 border-b border-[rgba(255,255,255,0.08)]">
        <div>
          <h1 className="text-3xl font-bold font-outfit text-white tracking-tight">Marketplace</h1>
          <p className="text-sm text-[#8a8d9e] mt-1">Browse and acquire AI-certified second-life battery assets.</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="relative w-96 group">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a8d9e] group-focus-within:text-[#338ef7] transition-colors" />
          <input 
            type="text" 
            placeholder="Search by ID or Manufacturer..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-[#0e0f1a]/80 backdrop-blur-md border border-[rgba(255,255,255,0.08)] rounded-md pl-10 pr-4 py-2 text-sm text-white placeholder:text-[#555] focus:outline-none focus:border-[#338ef7] focus:ring-1 focus:ring-[#338ef7]/50 transition-all"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-[#0e0f1a]/80 backdrop-blur-md border border-[rgba(255,255,255,0.08)] text-white text-sm font-medium rounded-md hover:bg-[#161826] hover:border-[#338ef7]/50 transition-all">
          <Filter size={16} /> Filters
        </button>
      </div>

      <div className="sharp-panel min-h-[400px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-[400px] text-[#555]">
            <Loader2 size={32} className="animate-spin mb-4 text-[#338ef7]" />
            <p className="text-sm">Syncing with ReVolt Ledger...</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[rgba(255,255,255,0.08)] bg-[#05050f]/40">
                <th className="px-6 py-4 text-xs font-semibold text-[#8a8d9e] uppercase tracking-wider">Asset ID</th>
                <th className="px-6 py-4 text-xs font-semibold text-[#8a8d9e] uppercase tracking-wider">Manufacturer / Model</th>
                <th className="px-6 py-4 text-xs font-semibold text-[#8a8d9e] uppercase tracking-wider flex items-center gap-1 cursor-pointer hover:text-white transition-colors">SOH <ArrowUpDown size={12}/></th>
                <th className="px-6 py-4 text-xs font-semibold text-[#8a8d9e] uppercase tracking-wider">Est. RUL</th>
                <th className="px-6 py-4 text-xs font-semibold text-[#8a8d9e] uppercase tracking-wider">Risk Level</th>
                <th className="px-6 py-4 text-xs font-semibold text-[#8a8d9e] uppercase tracking-wider">Valuation</th>
                <th className="px-6 py-4 text-xs font-semibold text-[#8a8d9e] uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(255,255,255,0.05)]">
              <AnimatePresence>
                {filteredAssets.map((asset, i) => (
                  <motion.tr 
                    key={asset.battery.battery_id} 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.3, delay: i * 0.05 }}
                    className="hover:bg-[#161826]/80 transition-colors group cursor-pointer"
                    onClick={() => window.location.href = `/passport/${asset.battery.battery_id}`}
                  >
                    <td className="px-6 py-4">
                      <div className="font-outfit font-medium text-white group-hover:text-[#338ef7] transition-colors flex items-center gap-1">
                        {asset.battery.battery_id.substring(0, 10)}... <ExternalLink size={12} className="opacity-0 group-hover:opacity-100 transition-opacity"/>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-[#ccc]">
                      <span className="text-white font-medium">{asset.battery.manufacturer}</span> <span className="text-[#555]">/</span> {asset.battery.model}
                    </td>
                    <td className="px-6 py-4 text-sm font-bold">
                      <span className={asset.prediction.soh >= 80 ? "text-[#17c964]" : asset.prediction.soh >= 70 ? "text-[#f5a524]" : "text-[#f31260]"}>
                        {asset.prediction.soh.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-[#ccc]">{asset.prediction.rul_years.toFixed(1)} yrs</td>
                    <td className="px-6 py-4 text-sm">
                      {asset.prediction.risk_level === "LOW" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#17c964]/10 text-[#17c964] border border-[#17c964]/20 text-xs font-semibold">
                          <ShieldCheck size={12}/> Low
                        </span>
                      ) : asset.prediction.risk_level === "MEDIUM" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#f5a524]/10 text-[#f5a524] border border-[#f5a524]/20 text-xs font-semibold">
                          Medium
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#f31260]/10 text-[#f31260] border border-[#f31260]/20 text-xs font-semibold">
                          <ShieldAlert size={12}/> High
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-white font-bold tracking-wide">${asset.listing.price.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="text-xs font-semibold text-[#338ef7] group-hover:text-white transition-colors bg-[#338ef7]/10 px-3 py-1.5 rounded-md inline-block group-hover:bg-[#338ef7]">
                        View Passport
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        )}
        
        {!loading && filteredAssets.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-12 text-center text-[#8a8d9e] text-sm">
            <Database size={32} className="mx-auto mb-4 opacity-50" />
            No assets found matching your criteria.
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
