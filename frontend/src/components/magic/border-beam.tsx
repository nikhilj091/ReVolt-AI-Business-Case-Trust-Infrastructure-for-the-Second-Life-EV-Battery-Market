"use client";

import { motion } from "framer-motion";

export function BorderBeam({
    duration = 5,
    colorFrom = "#d7ff3f",
    colorTo = "#a8cc2e",
}: {
    duration?: number;
    colorFrom?: string;
    colorTo?: string;
}) {
    return (
        <div className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden opacity-0 group-hover:opacity-100 transition-opacity duration-500">
            <motion.div
                className="absolute inset-[-60%]"
                style={{
                    background: `conic-gradient(from 0deg, transparent 0%, ${colorFrom} 8%, ${colorTo} 14%, transparent 26%)`,
                }}
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, ease: "linear", duration }}
            />
            <div className="absolute inset-[1px] rounded-[inherit] bg-[#0e0f0d]" />
        </div>
    );
}
