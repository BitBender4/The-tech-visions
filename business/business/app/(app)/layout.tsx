"use client";

import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-screen bg-[#F9FAFB]/50 transition-colors duration-500 dark:bg-zinc-950/40">
            <Sidebar />
            <div className="flex-1 flex flex-col min-w-0">
                <Navbar />
                <main className="flex-1 overflow-y-auto px-10 py-8 scroll-smooth antialiased">
                    {children}
                </main>
            </div>
        </div>
    );
}
