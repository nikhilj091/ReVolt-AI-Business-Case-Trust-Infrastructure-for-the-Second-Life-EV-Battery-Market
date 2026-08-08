import type { ReactNode } from "react";

export function GradientText({
    children,
    className = "",
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <span
            className={`bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-x bg-gradient-to-r from-[#d7ff3f] via-[#eaffa0] to-[#d7ff3f] ${className}`}
        >
            {children}
        </span>
    );
}
