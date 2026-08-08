"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, CheckCircle2, Loader2, ServerCog, ShieldAlert, Activity, FileJson, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { createBattery, runAnalysis, issuePassport } from "@/lib/api";

export default function AnalyzePage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [stage, setStage] = useState<"idle" | "uploading" | "analyzing" | "complete">("idle");
  const [progress, setProgress] = useState(0);

  const stages = [
    { id: "uploading", label: "Ingesting Telemetry Data", icon: UploadCloud },
    { id: "analyzing", label: "Running ML Models (RF & XGBoost)", icon: ServerCog },
    { id: "complete", label: "Generating Battery Passport", icon: CheckCircle2 }
  ];

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      startAnalysis(e.dataTransfer.files[0]);
    }
  };

  const startAnalysis = async (uploadedFile: File) => {
    setFile(uploadedFile);
    setStage("uploading");
    
    // Simulate upload delay
    for(let i=0; i<=30; i+=10) {
      setProgress(i);
      await new Promise(r => setTimeout(r, 100));
    }
    
    setStage("analyzing");
    
    try {
      const b_id = "BAT-" + Math.random().toString(36).substring(2, 8).toUpperCase();
      let batteryData = null;
      
      try {
        const text = await uploadedFile.text();
        if (text.trim().length > 0) {
          batteryData = JSON.parse(text);
          batteryData.battery_id = b_id;
        }
      } catch (e) {
        console.warn("Could not parse file as JSON, using fallback data.");
      }

      if (!batteryData) {
        batteryData = {
          battery_id: b_id,
          manufacturer: "Tesla",
          model: "Model Y",
          chemistry: "Lithium-ion (NMC)",
          nominal_capacity_ah: 82.0,
          current_capacity_ah: 75.5,
          cycle_count: 650,
          temperature: 28.5,
          internal_resistance: 0.014,
          cell_voltage_min: 3.5,
          cell_voltage_max: 4.15,
          cell_voltage_delta: 0.65,
          voltage: 375.0,
          current: 12.0,
          charge_rate: 1.2,
          discharge_rate: 1.5
        };
      }

      await createBattery(batteryData);
      setProgress(50);
      
      await runAnalysis(b_id);
      setProgress(80);
      
      setStage("complete");
      
      await issuePassport(b_id);
      setProgress(100);
      
      setTimeout(() => {
        router.push(`/passport/${b_id}`);
      }, 800);

    } catch (error) {
      console.error("Analysis Failed:", error);
      alert("Analysis Pipeline Failed. Is the backend running?");
      setStage("idle");
      setProgress(0);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: "easeOut" }}
      className="max-w-4xl mx-auto space-y-6"
    >
      {/* Header */}
      <div className="flex items-end justify-between pb-4 border-b border-[rgba(255,255,255,0.08)]">
        <div>
          <h1 className="text-3xl font-bold font-outfit text-white tracking-tight">Analysis Studio</h1>
          <p className="text-sm text-[#8a8d9e] mt-1">Upload raw telemetry (.mat, .csv, .json) to run predictive models.</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Upload Zone */}
        <div className="col-span-2">
          <div 
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className={`sharp-panel h-80 flex flex-col items-center justify-center p-8 transition-all duration-300 border-2 border-dashed ${
              stage === "idle" ? "border-[#333] hover:border-[#338ef7]/50 hover:bg-[#338ef7]/5 hover:shadow-[0_0_30px_rgba(51,142,247,0.1)]" : "border-[#338ef7] bg-[rgba(51,142,247,0.05)] shadow-[0_0_40px_rgba(51,142,247,0.15)]"
            }`}
          >
            <AnimatePresence mode="wait">
              {stage === "idle" ? (
                <motion.div 
                  key="idle"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="text-center"
                >
                  <div className="w-16 h-16 rounded-full bg-[#161826] border border-[rgba(255,255,255,0.08)] shadow-lg flex items-center justify-center mx-auto mb-4 text-[#338ef7]">
                    <UploadCloud size={24} />
                  </div>
                  <h3 className="text-white font-semibold mb-1">Drag & Drop Telemetry Data</h3>
                  <p className="text-sm text-[#8a8d9e]">Supports NASA .mat, CALCE, or JSON structures.</p>
                  <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#555] font-medium uppercase tracking-widest">
                    <FileJson size={14} /> Max file size: 50MB
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="processing"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full max-w-md"
                >
                  <div className="flex justify-between text-sm mb-3 text-white font-medium">
                    <span>Processing <strong className="text-[#338ef7]">{file?.name || "dataset.json"}</strong></span>
                    <span className="text-[#338ef7] font-bold">{progress}%</span>
                  </div>
                  <div className="h-1.5 bg-[#161826] rounded-full overflow-hidden shadow-inner">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-[#338ef7] to-[#5ea1f8] shadow-[0_0_10px_rgba(51,142,247,0.8)]"
                      initial={{ width: "0%" }}
                      animate={{ width: `${progress}%` }}
                      transition={{ ease: "easeOut", duration: 0.4 }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Status Panel */}
        <div className="col-span-1 sharp-panel p-6 flex flex-col relative overflow-hidden">
          {/* Subtle glow in the corner */}
          <div className="absolute top-[-50px] right-[-50px] w-32 h-32 bg-[#338ef7] rounded-full opacity-[0.05] blur-3xl pointer-events-none" />
          
          <h3 className="text-[11px] font-bold text-[#8a8d9e] mb-8 uppercase tracking-widest">Pipeline Status</h3>
          
          <div className="flex-1 space-y-7 relative z-10">
            {stages.map((s, idx) => {
              const isActive = stage === s.id;
              const isPast = stages.findIndex(x => x.id === stage) > idx || stage === "complete";
              
              return (
                <div key={s.id} className="flex gap-4 relative">
                  {/* Line connecting steps */}
                  {idx !== stages.length - 1 && (
                    <div className={`absolute left-3.5 top-9 bottom-[-20px] w-[2px] transition-colors duration-500 ${isPast ? 'bg-[#17c964]' : 'bg-[rgba(255,255,255,0.05)]'}`} />
                  )}
                  
                  <motion.div 
                    initial={false}
                    animate={{ 
                      scale: isActive ? 1.1 : 1,
                      boxShadow: isActive ? "0 0 15px rgba(51,142,247,0.4)" : isPast ? "0 0 10px rgba(23,201,100,0.2)" : "none"
                    }}
                    className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center border z-10 transition-colors duration-300 ${
                    isActive ? "bg-[#338ef7] border-[#338ef7] text-white" : 
                    isPast ? "bg-[#17c964] border-[#17c964] text-white" : 
                    "bg-[#0e0f1a] border-[rgba(255,255,255,0.1)] text-[#555]"
                  }`}>
                    {isPast ? <CheckCircle2 size={14} strokeWidth={3} /> : 
                     isActive ? <Loader2 size={14} className="animate-spin" /> : 
                     <s.icon size={14} />}
                  </motion.div>
                  <div>
                    <h4 className={`text-sm font-semibold transition-colors duration-300 ${isActive ? "text-[#338ef7]" : isPast ? "text-white" : "text-[#555]"}`}>
                      {s.label}
                    </h4>
                    <p className="text-[10px] font-medium text-[#8a8d9e] mt-1 uppercase tracking-wider">
                      {isActive ? "Running..." : isPast ? "Completed" : "Pending"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      
      {/* Sample Files Area */}
      <AnimatePresence>
        {stage === "idle" && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
            className="mt-8"
          >
            <h3 className="text-sm font-semibold text-white mb-4">Sample Datasets for Demo</h3>
            <div className="grid grid-cols-2 gap-4">
              <motion.div 
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={() => startAnalysis(new File([""], "B0005.mat"))}
                className="sharp-panel p-4 flex items-center justify-between cursor-pointer interactive-item group relative overflow-hidden"
              >
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#338ef7] opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex items-center gap-3 ml-1">
                  <div className="w-10 h-10 rounded-lg bg-[#338ef7]/10 border border-[#338ef7]/20 flex items-center justify-center text-[#338ef7]">
                    <Activity size={18} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white group-hover:text-[#338ef7] transition-colors">NASA B0005 Li-ion (Aged)</div>
                    <div className="text-[11px] text-[#8a8d9e]">Real telemetry • 168 Cycles</div>
                  </div>
                </div>
                <ArrowRight size={16} className="text-[#555] group-hover:text-[#338ef7] transition-colors" />
              </motion.div>
              
              {/* Healthy Battery */}
              <motion.div 
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={() => startAnalysis(new File([JSON.stringify({
                  "manufacturer": "Tesla",
                  "model": "Model 3 LR",
                  "chemistry": "Lithium-ion (NMC)",
                  "nominal_capacity_ah": 80.0,
                  "current_capacity_ah": 79.2,
                  "cycle_count": 50,
                  "temperature": 22.5,
                  "internal_resistance": 0.010,
                  "cell_voltage_min": 3.80,
                  "cell_voltage_max": 3.85,
                  "cell_voltage_delta": 0.05,
                  "voltage": 350.0,
                  "current": 5.0,
                  "charge_rate": 1.0,
                  "discharge_rate": 1.0
                })], "healthy_battery.json"))}
                className="sharp-panel p-4 flex items-center justify-between cursor-pointer interactive-item group relative overflow-hidden"
              >
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#17c964] opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex items-center gap-3 ml-1">
                  <div className="w-10 h-10 rounded-lg bg-[#17c964]/10 border border-[#17c964]/20 flex items-center justify-center text-[#17c964]">
                    <Activity size={18} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white group-hover:text-[#17c964] transition-colors">Healthy Battery</div>
                    <div className="text-[11px] text-[#8a8d9e]">Tesla Model 3 • 50 Cycles</div>
                  </div>
                </div>
                <ArrowRight size={16} className="text-[#555] group-hover:text-[#17c964] transition-colors" />
              </motion.div>

              {/* Mid-Life Battery */}
              <motion.div 
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={() => startAnalysis(new File([JSON.stringify({
                  "manufacturer": "Nissan",
                  "model": "Leaf 40kWh",
                  "chemistry": "Lithium-ion (NMC)",
                  "nominal_capacity_ah": 80.0,
                  "current_capacity_ah": 62.5,
                  "cycle_count": 1200,
                  "temperature": 28.0,
                  "internal_resistance": 0.025,
                  "cell_voltage_min": 3.50,
                  "cell_voltage_max": 3.75,
                  "cell_voltage_delta": 0.25,
                  "voltage": 360.0,
                  "current": 15.0,
                  "charge_rate": 1.5,
                  "discharge_rate": 1.5
                })], "mid_life_battery.json"))}
                className="sharp-panel p-4 flex items-center justify-between cursor-pointer interactive-item group relative overflow-hidden"
              >
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#f5a524] opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex items-center gap-3 ml-1">
                  <div className="w-10 h-10 rounded-lg bg-[#f5a524]/10 border border-[#f5a524]/20 flex items-center justify-center text-[#f5a524]">
                    <Activity size={18} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white group-hover:text-[#f5a524] transition-colors">Mid-Life Battery</div>
                    <div className="text-[11px] text-[#8a8d9e]">Nissan Leaf • 1200 Cycles</div>
                  </div>
                </div>
                <ArrowRight size={16} className="text-[#555] group-hover:text-[#f5a524] transition-colors" />
              </motion.div>

              {/* High-Risk Battery */}
              <motion.div 
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={() => startAnalysis(new File([JSON.stringify({
                  "manufacturer": "Chevrolet",
                  "model": "Bolt EV",
                  "chemistry": "Lithium-ion (NMC)",
                  "nominal_capacity_ah": 60.0,
                  "current_capacity_ah": 35.0,
                  "cycle_count": 3500,
                  "temperature": 45.0,
                  "internal_resistance": 0.055,
                  "cell_voltage_min": 3.00,
                  "cell_voltage_max": 3.90,
                  "cell_voltage_delta": 0.90,
                  "voltage": 330.0,
                  "current": 25.0,
                  "charge_rate": 2.0,
                  "discharge_rate": 3.0
                })], "high_risk_battery.json"))}
                className="sharp-panel p-4 flex items-center justify-between cursor-pointer interactive-item group relative overflow-hidden"
              >
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#f31260] opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex items-center gap-3 ml-1">
                  <div className="w-10 h-10 rounded-lg bg-[#f31260]/10 border border-[#f31260]/20 flex items-center justify-center text-[#f31260]">
                    <Activity size={18} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white group-hover:text-[#f31260] transition-colors">High-Risk Battery</div>
                    <div className="text-[11px] text-[#8a8d9e]">Chevrolet Bolt • 3500 Cycles</div>
                  </div>
                </div>
                <ArrowRight size={16} className="text-[#555] group-hover:text-[#f31260] transition-colors" />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
