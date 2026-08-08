"use client";

import { useEffect, useRef, useState } from "react";

export function Spotlight({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    function handleMove(e: MouseEvent) {
      const rect = ref.current?.parentElement?.getBoundingClientRect();
      if (!rect) return;
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      setOpacity(inside ? 1 : 0);
      if (inside) setPos({ x, y });
    }
    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  return (
    <div
      ref={ref}
      className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${className}`}
      style={{
        opacity,
        background: `radial-gradient(650px circle at ${pos.x}% ${pos.y}%, rgba(215,255,63,0.10), transparent 45%)`,
      }}
    />
  );
}
