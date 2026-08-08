"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  BatteryCharging,
  Cpu,
  QrCode,
  Store,
  ArrowRight,
  ShieldCheck,
  ScanLine,
  CheckCircle2,
} from "lucide-react";

import { Navbar } from "@/components/ui/navbar";
import { Spotlight } from "@/components/magic/spotlight";
import { BorderBeam } from "@/components/magic/border-beam";
import { NumberTicker } from "@/components/magic/number-ticker";
import { GradientText } from "@/components/magic/gradient-text";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0 },
};

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-[#05050a] overflow-hidden">
      <Navbar />

      {/* ---------------- HERO ---------------- */}
      <section className="relative pt-44 pb-32 px-6 bg-grid">
        <Spotlight />

        {/* organic floating blobs — nod to the swooping-curve brand motif */}
        <div className="absolute top-10 -left-24 w-[420px] h-[420px] bg-[#d7ff3f] opacity-[0.10] blur-[100px] rounded-full animate-blob pointer-events-none" />
        <div className="absolute top-40 right-[-10%] w-[380px] h-[380px] bg-[#d7ff3f] opacity-[0.07] blur-[110px] animate-blob pointer-events-none" style={{ animationDelay: "-3s" }} />

        <div className="relative max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[rgba(255,255,255,0.1)] bg-white/5 backdrop-blur-sm text-xs font-medium text-[#90948a] mb-8"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#d7ff3f] animate-pulse" />
            AI-Certified Battery Intelligence
          </motion.div>

          <motion.h1
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.08 } } }}
            className="text-5xl md:text-7xl font-outfit font-bold tracking-tight text-white leading-[1.05]"
          >
            {["Give", "every", "battery", "a"].map((word) => (
              <motion.span
                key={word}
                variants={fadeUp}
                transition={{ duration: 0.5 }}
                className="inline-block mr-4"
              >
                {word}
              </motion.span>
            ))}
            <motion.span variants={fadeUp} transition={{ duration: 0.5 }} className="inline-block">
              <GradientText>second life</GradientText> it can prove.
            </motion.span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="mt-6 text-lg text-[#90948a] max-w-2xl mx-auto"
          >
            ReVolt AI turns raw telemetry into a certified Digital Passport — instant
            State of Health, Remaining Useful Life, and safety scoring buyers can
            actually trust.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.65 }}
            className="mt-10 flex items-center justify-center gap-4"
          >
            <Link href="/analyze">
              <button className="group relative overflow-hidden rounded-full bg-[#d7ff3f] px-7 py-3.5 text-sm font-bold text-[#05050a] shadow-[0_0_30px_rgba(215,255,63,0.30)] hover:shadow-[0_0_45px_rgba(215,255,63,0.5)] hover:brightness-105 transition-all duration-300 flex items-center gap-2">
                Analyze a Battery
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </Link>
            <Link href="/marketplace">
              <button className="rounded-full border border-[rgba(255,255,255,0.14)] bg-white/5 backdrop-blur-sm px-7 py-3.5 text-sm font-semibold text-white hover:bg-white/10 hover:border-white/25 transition-all duration-300">
                View Marketplace
              </button>
            </Link>
          </motion.div>
        </div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative max-w-3xl mx-auto mt-24 grid grid-cols-3 divide-x divide-[rgba(255,255,255,0.08)]"
        >
          {[
            { value: 12400, suffix: "+", label: "Batteries Certified" },
            { value: 94, suffix: "%", label: "Prediction Accuracy" },
            { value: 340, suffix: "t", label: "CO\u2082 Offset" },
          ].map((s) => (
            <div key={s.label} className="text-center px-4">
              <div className="text-3xl md:text-4xl font-outfit font-bold text-white">
                <NumberTicker value={s.value} suffix={s.suffix} />
              </div>
              <div className="text-xs text-[#90948a] mt-2 uppercase tracking-wider">
                {s.label}
              </div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ---------------- FEATURES (bento) ---------------- */}
      <section className="relative px-6 py-28 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-outfit font-bold text-white">
            One pipeline. Total transparency.
          </h2>
          <p className="text-[#90948a] mt-3 max-w-xl mx-auto">
            From raw telemetry to a listed, buyer-ready asset — every step is
            automated and auditable.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
              icon: Cpu,
              title: "Analysis Studio",
              desc: "Upload voltage, temperature, and charge-cycle telemetry. XGBoost and Scikit-Learn models return SoH, RUL, and safety risk in seconds.",
            },
            {
              icon: QrCode,
              title: "Digital Passport",
              desc: "Every analyzed battery gets an immutable, QR-verifiable certificate — total transparency for the next buyer.",
            },
            {
              icon: Store,
              title: "B2B Marketplace",
              desc: "Batteries that pass health checks are graded, valued, and listed automatically on an enterprise-grade ledger.",
            },
          ].map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group relative p-7 rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[#0e0f0d]/80 backdrop-blur-xl overflow-hidden hover:border-[rgba(255,255,255,0.15)] transition-colors duration-300"
            >
              <BorderBeam />
              <div className="relative h-11 w-11 rounded-xl bg-[#d7ff3f]/10 border border-[#d7ff3f]/25 flex items-center justify-center text-[#d7ff3f] mb-5">
                <f.icon size={20} />
              </div>
              <h3 className="relative text-lg font-outfit font-semibold text-white mb-2">
                {f.title}
              </h3>
              <p className="relative text-sm text-[#90948a] leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ---------------- HOW IT WORKS ---------------- */}
      <section className="relative px-6 py-28 max-w-5xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-3xl md:text-4xl font-outfit font-bold text-white text-center mb-20"
        >
          From telemetry to trust, in four steps
        </motion.h2>

        <div className="relative grid md:grid-cols-4 gap-8">
          <div className="hidden md:block absolute top-6 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-[#d7ff3f]/40 to-transparent" />
          {[
            { icon: ScanLine, title: "Upload Telemetry", desc: "Voltage, temperature & cycle data" },
            { icon: Cpu, title: "AI Analysis", desc: "SoH, RUL & risk scoring" },
            { icon: ShieldCheck, title: "Certify", desc: "Immutable Digital Passport issued" },
            { icon: CheckCircle2, title: "List & Sell", desc: "Graded, valued, marketplace-ready" },
          ].map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
              className="relative flex flex-col items-center text-center"
            >
              <div className="relative z-10 h-12 w-12 rounded-full bg-[#0e0f0d] border border-[#d7ff3f]/40 flex items-center justify-center text-[#d7ff3f] shadow-[0_0_20px_rgba(215,255,63,0.2)] mb-4">
                <step.icon size={18} />
              </div>
              <h4 className="text-sm font-semibold text-white">{step.title}</h4>
              <p className="text-xs text-[#90948a] mt-1">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="relative px-6 py-28 overflow-hidden">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#d7ff3f] opacity-[0.08] blur-[140px] animate-blob pointer-events-none" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative max-w-2xl mx-auto text-center"
        >
          <BatteryCharging size={36} className="mx-auto text-[#d7ff3f] mb-6 animate-float" />
          <h2 className="text-3xl md:text-4xl font-outfit font-bold text-white">
            Ready to put a price on trust?
          </h2>
          <p className="text-[#90948a] mt-3">
            Run your first battery through the Analysis Studio — free during our
            pilot program.
          </p>
          <Link href="/analyze">
            <button className="mt-8 rounded-full bg-[#d7ff3f] px-8 py-3.5 text-sm font-bold text-[#05050a] shadow-[0_0_30px_rgba(215,255,63,0.30)] hover:shadow-[0_0_45px_rgba(215,255,63,0.5)] hover:brightness-105 transition-all duration-300 inline-flex items-center gap-2">
              Get Started <ArrowRight size={16} />
            </button>
          </Link>
        </motion.div>
      </section>

      {/* ---------------- FOOTER ---------------- */}
      <footer className="relative border-t border-[rgba(255,255,255,0.06)] px-6 py-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-xs text-[#90948a]">
          <div className="flex items-center gap-2">
            <BatteryCharging size={16} className="text-[#d7ff3f]" />
            <span className="font-outfit font-semibold text-white">ReVolt AI</span>
          </div>
          <span>© {new Date().getFullYear()} ReVolt AI. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
