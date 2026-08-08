import { Sidebar } from "@/components/ui/sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen relative">
      {/* subtle ambient light */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#d7ff3f] opacity-[0.03] blur-[120px] pointer-events-none" />
      <Sidebar />
      <main className="flex-1 ml-64 p-8 relative z-10">
        {children}
      </main>
    </div>
  );
}
