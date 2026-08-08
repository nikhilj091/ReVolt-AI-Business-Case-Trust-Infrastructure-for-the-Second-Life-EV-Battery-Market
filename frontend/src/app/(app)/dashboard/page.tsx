"use client";

import { useState, useEffect } from "react";
import { Activity, BatteryCharging, Zap, ShieldCheck, ArrowUpRight, Loader2, Lightbulb } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { fetchDashboardStats } from "@/lib/api";

export default function Home() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats()
      .then(res => {
        setData(res);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const stats = data ? [
    { label: "Total Assets Analyzed", value: data.kpis.total_assets.toLocaleString(), icon: Database, change: "+24%" },
    { label: "Pass Rate (SOH >80%)", value: `${data.kpis.pass_rate}%`, icon: ShieldCheck, change: "+1.2%" },
    { label: "Total Cycle Count", value: data.kpis.total_cycles >= 1000000 ? `${(data.kpis.total_cycles / 1000000).toFixed(1)}M` : data.kpis.total_cycles >= 1000 ? `${(data.kpis.total_cycles / 1000).toFixed(1)}k` : data.kpis.total_cycles.toLocaleString(), icon: BatteryCharging, change: "+340k" },
    { label: "CO2 Emissions Offset", value: `${data.kpis.co2_offset_t}t`, icon: Zap, change: "+14t" }
  ] : [];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-end justify-between pb-4 border-b border-[#1f1f1f]">
        <div>
          <h1 className="text-3xl font-bold font-outfit text-white tracking-tight">Overview</h1>
          <p className="text-sm text-[#888888] mt-1">Real-time telemetry and fleet intelligence.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link 
            href="/analyze"
            className="px-4 py-2 bg-[#d7ff3f] text-[#05050a] text-sm font-medium rounded-md hover:bg-[#a8cc2e] transition-colors flex items-center gap-2 shadow-[0_0_10px_rgba(215,255,63,0.2)]"
          >
            <Activity size={16} /> Run Diagnostics
          </Link>
        </div>
      </div>

      {/* KPI Stats Row */}
      {loading ? (
        <div className="flex flex-col items-center justify-center h-32 sharp-panel text-[#555]">
          <Loader2 size={32} className="animate-spin mb-2" />
          <p className="text-sm">Loading telemetry data...</p>
        </div>
      ) : (
      <div className="grid grid-cols-4 gap-4">
        {stats.map((stat: any, i: number) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.1, type: "spring", stiffness: 100 }}
            className="sharp-panel p-5 flex flex-col justify-between"
          >
            <div className="flex items-start justify-between text-[#888888]">
              <span className="text-xs font-semibold uppercase tracking-wider">{stat.label}</span>
              <stat.icon size={16} />
            </div>
            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-outfit font-bold text-white">{stat.value}</span>
              <span className="text-xs font-medium text-[#17c964] flex items-center">
                <ArrowUpRight size={14} /> {stat.change}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
      )}

      {/* Main Charts/Activity Grid */}
      <div className="grid grid-cols-3 gap-4">
        {/* Large Chart Area */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}
          className="col-span-2 sharp-panel min-h-[400px] flex flex-col overflow-hidden"
        >
          <div className="p-4 border-b border-[#1f1f1f] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">SOH Fleet Distribution</h2>
            <div className="flex gap-2">
              <span className="px-2 py-1 text-[10px] uppercase bg-[#d7ff3f] text-[#05050a] border border-[#d7ff3f] rounded-sm font-medium">Real-time Data</span>
            </div>
          </div>
          <div className="flex-1 p-6 flex flex-col justify-end relative">
            {loading ? (
              <div className="absolute inset-0 flex items-center justify-center text-[#555]">
                <Loader2 size={32} className="animate-spin" />
              </div>
            ) : data && data.soh_distribution ? (
              <div className="w-full h-full flex items-end gap-4 pt-4">
                {data.soh_distribution.map((item: any, i: number) => {
                  const maxCount = Math.max(...data.soh_distribution.map((d: any) => d.count), 1);
                  const heightPercent = (item.count / maxCount) * 100;
                  const isEmpty = item.count === 0;
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-3 h-full justify-end group">
                      <div className="w-full h-full relative flex items-end justify-center">
                        {/* Background subtle bar */}
                        <div className="absolute inset-0 bg-[#111] rounded-t-sm w-16 mx-auto"></div>
                        
                        {/* Animated fill bar */}
                        {!isEmpty && (
                          <motion.div 
                            initial={{ height: 0 }}
                            animate={{ height: `${heightPercent}%` }}
                            transition={{ duration: 1.2, delay: 0.4 + i * 0.15, type: "spring", bounce: 0.3 }}
                            className={`w-16 rounded-t-sm z-10 relative overflow-hidden group-hover:brightness-125 transition-all shadow-lg ${
                              item.name === '<70%' ? 'bg-gradient-to-t from-[#7a0930] to-[#f31260] shadow-[0_0_15px_rgba(243,18,96,0.3)]' : 
                              item.name === '70-80%' ? 'bg-gradient-to-t from-[#7a5212] to-[#f5a524] shadow-[0_0_15px_rgba(245,165,36,0.3)]' : 
                              'bg-gradient-to-t from-[#0b6432] to-[#17c964] shadow-[0_0_15px_rgba(23,201,100,0.3)]'
                            }`}
                          >
                            <div className="absolute top-2 inset-x-0 text-center text-xs font-bold text-white drop-shadow-md opacity-0 group-hover:opacity-100 transition-opacity">
                              {item.count}
                            </div>
                          </motion.div>
                        )}
                        {isEmpty && (
                          <div className="w-16 rounded-t-sm z-10 absolute bottom-0 h-[2px] bg-[#333]"></div>
                        )}
                      </div>
                      <div className="text-[11px] font-medium text-[#888]">{item.name} SOH</div>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
          
          {/* Facts Ticker below chart */}
          {!loading && data && (
            <div className="p-4 border-t border-[#1f1f1f] bg-[#0a0a0a]">
              <FactsTicker data={data} />
            </div>
          )}
        </motion.div>

        {/* Activity Feed */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }}
          className="col-span-1 sharp-panel flex flex-col max-h-[400px]"
        >
          <div className="p-4 border-b border-[#1f1f1f]">
            <h2 className="text-sm font-semibold text-white">Recent Certifications</h2>
          </div>
          <div className="flex-1 overflow-y-auto overflow-x-hidden p-2 space-y-2">
            {loading ? (
              <div className="flex items-center justify-center h-full text-[#555]">
                <Loader2 size={24} className="animate-spin" />
              </div>
            ) : data && data.recent_certifications.length > 0 ? (
              <AnimatePresence>
                {data.recent_certifications.map((cert: any, i: number) => (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.5 + i * 0.1 }}
                    key={cert.battery_id + i} 
                    className="p-3 bg-[#111] rounded-md border border-[#1f1f1f] hover:bg-[#1a1a1a] hover:border-[#333] transition-all cursor-pointer flex items-center justify-between" 
                    onClick={() => window.location.href = `/passport/${cert.battery_id}`}
                  >
                    <div>
                      <div className="text-xs text-white font-medium font-outfit">{cert.battery_id.substring(0, 10)}...</div>
                      <div className="text-[10px] text-[#888] mt-1">{cert.manufacturer} {cert.model}</div>
                    </div>
                    <div className="text-right">
                      <div className={`text-xs font-bold ${cert.soh >= 80 ? 'text-[#17c964]' : cert.soh >= 70 ? 'text-[#f5a524]' : 'text-[#f31260]'}`}>
                        {cert.soh.toFixed(1)}%
                      </div>
                      <div className="text-[9px] text-[#666] mt-1 uppercase tracking-wider">
                        {new Date(cert.created_at).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            ) : (
              <div className="p-4 text-sm text-[#888] text-center">No recent certifications.</div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function FactsTicker({ data }: { data: any }) {
  const [index, setIndex] = useState(0);
  
  const totalAssets = data?.kpis?.total_assets || 0;
  const passRate = data?.kpis?.pass_rate || 0;
  const topCondition = data?.soh_distribution?.find((d: any) => d.name === '90-100%')?.count || 0;
  const co2 = data?.kpis?.co2_offset_t || 0;

  const facts = [
    `Our real-time fleet has analyzed ${totalAssets.toLocaleString()} unique battery assets to date.`,
    `Currently, ${passRate}% of all processed batteries meet the strict >80% SOH pass criteria for reuse.`,
    `${topCondition} batteries in the fleet are in optimal condition (>90% SOH).`,
    `We have tracked millions of cycles, helping to offset approximately ${co2.toLocaleString()} tons of CO2.`
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % facts.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [facts.length]);

  return (
    <div className="flex items-center gap-3">
      <div className="p-1.5 rounded-full bg-[#f5a524]/10 text-[#f5a524]">
        <Lightbulb size={14} />
      </div>
      <div className="flex-1 relative h-5 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="text-[11px] text-[#aaa] absolute inset-0 flex items-center"
          >
            <span><strong className="text-white font-medium mr-2">Did you know?</strong> {facts[index]}</span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

// Temporary icon to replace missing import above
function Database(props: any) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={props.size} height={props.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/></svg>;
}
