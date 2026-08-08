"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { BatteryCharging, BarChart3, Database } from "lucide-react";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "py-4" : "py-6"
        }`}
    >
      <div className="container mx-auto px-6">
        <div
          className={`flex items-center justify-between px-6 py-4 rounded-full transition-all duration-300 ${scrolled
            ? "bg-[#05050a]/70 backdrop-blur-2xl border border-[rgba(255,255,255,0.08)] shadow-[0_8px_32px_rgba(215,255,63,0.05)]"
            : "bg-transparent border border-transparent"
            }`}
        >
          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-[#d7ff3f] text-[#05050a]">
              <BatteryCharging size={18} />
              <div className="absolute inset-0 rounded-lg bg-[#d7ff3f] blur-md opacity-40 group-hover:opacity-80 transition-opacity" />
            </div>
            <span className="font-outfit font-bold text-xl tracking-tight text-white">
              ReVolt AI
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-sm font-medium text-white/70 hover:text-white transition-colors">
              Home
            </Link>
            <Link href="/analyze" className="text-sm font-medium text-white/70 hover:text-white transition-colors flex items-center gap-1.5">
              <BarChart3 size={16} /> Analyze
            </Link>
            <Link href="/marketplace" className="text-sm font-medium text-white/70 hover:text-white transition-colors flex items-center gap-1.5">
              <Database size={16} /> Marketplace
            </Link>
          </div>

          <Link href="/analyze">
            <button className="relative overflow-hidden rounded-full bg-[#d7ff3f] px-6 py-2 text-sm font-semibold text-[#05050a] transition-all hover:brightness-110 hover:shadow-[0_0_20px_rgba(215,255,63,0.4)]">
              New Certification
            </button>
          </Link>
        </div>
      </div>
    </motion.nav>
  );
}
