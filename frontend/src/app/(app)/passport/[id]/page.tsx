"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, QrCode, Download, ShieldAlert, Cpu, Activity, Zap, Loader2 } from "lucide-react";
import { fetchPassport } from "@/lib/api";

export default function PassportPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPassport(unwrappedParams.id)
      .then(res => {
        setData(res);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [unwrappedParams.id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] text-[#555]">
        <Loader2 size={32} className="animate-spin mb-4" />
        <p className="text-sm">Retrieving Passport Data...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center mt-20 text-[#f31260]">
        <h2>Passport not found or error loading data.</h2>
      </div>
    );
  }

  const { battery, prediction, passport } = data;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Nav */}
      <div className="flex items-center gap-4 text-sm text-[#888]">
        <Link href="/marketplace" className="flex items-center gap-2 hover:text-white transition-colors">
          <ArrowLeft size={16} /> Back to Marketplace
        </Link>
        <span>/</span>
        <span className="text-white">Digital Passport</span>
      </div>

      {/* Header */}
      <div className="flex items-end justify-between pb-4 border-b border-[#1f1f1f]">
        <div>
          <h1 className="text-3xl font-bold font-outfit text-white tracking-tight">{battery.battery_id.toUpperCase()}</h1>
          <p className="text-sm text-[#888888] mt-1 flex items-center gap-2">
            <CheckCircle2 size={14} className="text-[#17c964]" /> AI-Certified Second-Life Asset
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 bg-[#0a0a0a] border border-[#1f1f1f] text-white text-sm font-medium rounded-md hover:bg-[#141414] transition-colors flex items-center gap-2">
            <Download size={16} /> PDF Export
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Main Details (Col 1 & 2) */}
        <div className="col-span-2 space-y-6">
          
          <div className="sharp-panel p-6">
            <h2 className="text-sm font-semibold text-white mb-4 border-b border-[#1f1f1f] pb-2">Diagnostic Results</h2>
            <div className="grid grid-cols-2 gap-8">
              <div>
                <div className="text-xs text-[#888] uppercase tracking-wider mb-1">State of Health (SOH)</div>
                <div className="text-3xl font-bold text-white font-outfit">{prediction.soh.toFixed(1)}%</div>
                <div className="text-[10px] text-[#17c964] mt-1">Grade: {prediction.grade}</div>
              </div>
              <div>
                <div className="text-xs text-[#888] uppercase tracking-wider mb-1">Remaining Useful Life</div>
                <div className="text-3xl font-bold text-white font-outfit">{prediction.rul_years.toFixed(1)} <span className="text-lg text-[#555]">Years</span></div>
                <div className="text-[10px] text-[#888] mt-1">({Math.round(prediction.rul_cycles)} cycles)</div>
              </div>
              <div>
                <div className="text-xs text-[#888] uppercase tracking-wider mb-1">Risk Assessment</div>
                <div className={`text-xl font-medium flex items-center gap-2 ${
                  prediction.risk_level === 'LOW' ? 'text-[#17c964]' : prediction.risk_level === 'MEDIUM' ? 'text-[#f5a524]' : 'text-[#f31260]'
                }`}>
                  <ShieldAlert size={18} /> {prediction.risk_level} Risk
                </div>
              </div>
              <div>
                <div className="text-xs text-[#888] uppercase tracking-wider mb-1">Recommended Application</div>
                <div className="text-xl font-medium text-white flex items-center gap-2">
                  <Zap size={18} className="text-[#2e8fff]"/> {prediction.recommended_application}
                </div>
              </div>
            </div>
          </div>

          <div className="sharp-panel p-6">
            <h2 className="text-sm font-semibold text-white mb-4 border-b border-[#1f1f1f] pb-2">Hardware Specifications</h2>
            <table className="w-full text-sm">
              <tbody className="divide-y divide-[#1f1f1f]">
                <tr className="flex py-3"><td className="w-1/3 text-[#888]">OEM</td><td className="w-2/3 text-white font-medium">{battery.manufacturer}</td></tr>
                <tr className="flex py-3"><td className="w-1/3 text-[#888]">Chemistry</td><td className="w-2/3 text-white font-medium">{battery.chemistry}</td></tr>
                <tr className="flex py-3"><td className="w-1/3 text-[#888]">Nominal Capacity</td><td className="w-2/3 text-white font-medium">{battery.nominal_capacity_ah} Ah</td></tr>
                <tr className="flex py-3"><td className="w-1/3 text-[#888]">Nominal Voltage</td><td className="w-2/3 text-white font-medium">{battery.voltage} V</td></tr>
                <tr className="flex py-3"><td className="w-1/3 text-[#888]">Total Cycle Count</td><td className="w-2/3 text-white font-medium">{battery.cycle_count} Cycles</td></tr>
              </tbody>
            </table>
          </div>

        </div>

        {/* Verification Sidebar (Col 3) */}
        <div className="col-span-1 space-y-6">
          <div className="sharp-panel p-6 flex flex-col items-center justify-center text-center">
            <div className="w-32 h-32 bg-white rounded-md p-2 flex items-center justify-center mb-4">
              {/* Note: since next/image needs config for external URLs, we use img here */}
              <img src={passport.qr_code_url} alt="QR" className="w-full h-full" />
            </div>
            <h3 className="text-white font-semibold text-sm">Scan to Verify</h3>
            <p className="text-xs text-[#888] mt-1">Immutable record stored via ReVolt AI Ledger</p>
          </div>

          <div className="sharp-panel p-6">
            <h3 className="text-xs font-semibold text-[#888] uppercase tracking-wider mb-4">AI Confidence Models</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#ccc] flex items-center gap-1"><Cpu size={12}/> Random Forest (SOH)</span>
                  <span className="text-white font-medium">{(prediction.soh_confidence * 100).toFixed(1)}%</span>
                </div>
                <div className="h-1 bg-[#1f1f1f] rounded overflow-hidden">
                  <div className="h-full bg-[#2e8fff]" style={{ width: `${prediction.soh_confidence * 100}%` }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#ccc] flex items-center gap-1"><Activity size={12}/> XGBoost (RUL)</span>
                  <span className="text-white font-medium">{(prediction.rul_confidence * 100).toFixed(1)}%</span>
                </div>
                <div className="h-1 bg-[#1f1f1f] rounded overflow-hidden">
                  <div className="h-full bg-[#2e8fff]" style={{ width: `${prediction.rul_confidence * 100}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
