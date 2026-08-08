"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BatteryCharging, LayoutDashboard, Activity, Database, Settings, LogOut } from "lucide-react";
import { motion } from "framer-motion";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Analysis Studio", href: "/analyze", icon: Activity },
  { name: "Marketplace", href: "/marketplace", icon: Database },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 border-r border-[rgba(255,255,255,0.08)] bg-[#05050a]/60 backdrop-blur-3xl flex flex-col z-50">
      {/* Brand */}
      <div className="h-20 flex items-center px-6 border-b border-[rgba(255,255,255,0.05)]">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="h-9 w-9 bg-[#d7ff3f] rounded-xl flex items-center justify-center text-[#05050a] shadow-[0_0_20px_rgba(215,255,63,0.35)] group-hover:scale-105 transition-transform duration-300">
            <BatteryCharging size={20} strokeWidth={2.5} />
          </div>
          <span className="font-outfit font-bold text-xl tracking-tight text-white group-hover:text-[#d7ff3f] transition-colors duration-300">
            ReVolt AI
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-6 flex flex-col gap-2 px-4">
        <div className="text-[10px] font-bold text-[#90948a] uppercase tracking-widest mb-3 px-2">Main Menu</div>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link key={item.name} href={item.href} className="relative block group">
              {isActive && (
                <motion.div
                  layoutId="activeNavIndicator"
                  className="absolute left-0 top-0 bottom-0 w-1 bg-[#d7ff3f] rounded-r-full shadow-[0_0_10px_rgba(215,255,63,0.5)]"
                  initial={false}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <div className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all duration-300 ${isActive
                ? "bg-[#d7ff3f]/10 text-white"
                : "text-[#90948a] group-hover:text-white group-hover:bg-[#17190f]"
                }`}>
                <Icon size={18} className={`transition-colors duration-300 ${isActive ? "text-[#d7ff3f]" : "text-[#90948a] group-hover:text-white"}`} />
                {item.name}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Footer Nav */}
      <div className="p-4 border-t border-[rgba(255,255,255,0.05)]">
        <button className="flex items-center gap-3 px-3 py-3 w-full rounded-lg text-sm font-medium text-[#90948a] hover:text-white hover:bg-[#17190f] transition-all duration-300">
          <Settings size={18} /> Settings
        </button>
        <button className="flex items-center gap-3 px-3 py-3 w-full rounded-lg text-sm font-medium text-[#90948a] hover:text-[#f43f5e] hover:bg-[#f43f5e]/10 transition-all duration-300">
          <LogOut size={18} /> Sign Out
        </button>
      </div>
    </aside>
  );
}

