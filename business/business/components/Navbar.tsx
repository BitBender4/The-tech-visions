"use client";

import { Bell, Search, Sun, Moon, LogOut, CheckCircle, Crown } from "lucide-react";
import { Button } from "./Button";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useFirebaseAuth } from "@/lib/hooks/useFirebaseAuth";
import { useBusinesses } from "@/lib/hooks";

// Deterministic avatar generator — matches Sidebar
const AVATAR_PALETTES = [
    { from: "#6366f1", to: "#a855f7" },
    { from: "#ec4899", to: "#f97316" },
    { from: "#14b8a6", to: "#6366f1" },
    { from: "#f59e0b", to: "#ef4444" },
    { from: "#10b981", to: "#3b82f6" },
    { from: "#8b5cf6", to: "#ec4899" },
    { from: "#0ea5e9", to: "#14b8a6" },
];

function getAvatarStyle(seed: string) {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    return AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length];
}

function NavAvatar({ name }: { name: string }) {
    const initials = name.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
    const { from, to } = getAvatarStyle(name);
    return (
        <div
            className="h-8 w-8 rounded-xl flex items-center justify-center font-black text-white text-xs shadow-md"
            style={{ background: `linear-gradient(135deg, ${from}, ${to})`, boxShadow: `0 3px 10px ${from}55` }}
        >
            {initials}
        </div>
    );
}

export function Navbar() {
    const { theme, setTheme } = useTheme();
    const { user, logout } = useFirebaseAuth();
    const { businesses } = useBusinesses();
    const primaryBusiness = businesses[0] ?? null;
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications, setNotifications] = useState([
        { id: 1, title: "Neural Sync Complete", message: "OpenRouter model switched to Gemini 1.5 Pro for maximum RAG precision.", time: "2m ago", read: false, type: "system" },
        { id: 2, title: "Intelligence Synthesized", message: "Your LinkedIn campaign about 'AI creativity' is ready for review.", time: "15m ago", read: false, type: "ai" },
        { id: 3, title: "Security Protocol Active", message: "Firebase deployment tokens were successfully rotated.", time: "2h ago", read: true, type: "security" },
        { id: 4, title: "New Feature: Vision Node", message: "You can now generate high-fidelity visual assets from neural prompts.", time: "5h ago", read: true, type: "update" },
    ]);

    const unreadCount = notifications.filter(n => !n.read).length;

    const markAllAsRead = () => {
        setNotifications(notifications.map(n => ({ ...n, read: true })));
    };

    useEffect(() => setMounted(true), []);

    const handleLogout = async () => {
        await logout();
        router.push('/login');
    };

    return (
        <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-background/60 px-8 py-4 backdrop-blur-md">
            <div className="flex w-full max-w-md items-center gap-3">
                <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
                    <input
                        type="text"
                        placeholder="Search for content, analytics, posts..."
                        className="h-10 w-full rounded-xl border border-border bg-muted/30 pl-10 pr-4 text-sm transition-all focus:border-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/5"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                alert(`Searching neural database for: ${e.currentTarget.value}`);
                            }
                        }}
                    />
                </div>
            </div>

            <div className="flex items-center gap-4">
                {mounted && (
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                        className="rounded-xl"
                    >
                        {theme === "dark" ? (
                            <Sun className="h-5 w-5 text-yellow-500 transition-all hover:scale-110" />
                        ) : (
                            <Moon className="h-5 w-5 text-indigo-500 transition-all hover:scale-110" />
                        )}
                    </Button>
                )}
                <div className="relative">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="group rounded-xl relative"
                        onClick={() => {
                            setShowNotifications(!showNotifications);
                            setShowUserMenu(false);
                        }}
                    >
                        <Bell className="h-5 w-5 text-muted-foreground transition-colors group-hover:text-foreground" />
                        {unreadCount > 0 && (
                            <span className="absolute right-2.5 top-2.5 flex h-2 w-2 rounded-full bg-indigo-600 ring-2 ring-background animate-pulse" />
                        )}
                    </Button>

                    {showNotifications && (
                        <div className="absolute right-0 mt-3 w-80 rounded-[1.5rem] border border-border bg-background shadow-premium animate-in slide-in-from-top-2 duration-300 z-50 overflow-hidden">
                            <div className="p-4 border-b bg-muted/20 flex items-center justify-between">
                                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-600">Neural Intelligence Feed</h3>
                                {unreadCount > 0 && (
                                    <button onClick={markAllAsRead} className="text-[10px] font-bold text-muted-foreground hover:text-indigo-600 transition-colors">Mark all read</button>
                                )}
                            </div>
                            <div className="max-h-[400px] overflow-y-auto">
                                {notifications.length > 0 ? (
                                    notifications.map((n) => (
                                        <div
                                            key={n.id}
                                            className={cn(
                                                "p-4 border-b border-border/40 last:border-0 hover:bg-muted/30 transition-colors cursor-default",
                                                !n.read && "bg-indigo-50/30 dark:bg-indigo-900/10"
                                            )}
                                        >
                                            <div className="flex justify-between items-start mb-1">
                                                <p className={cn("text-xs font-black tracking-tight", !n.read ? "text-indigo-600" : "text-foreground/80")}>
                                                    {n.title}
                                                </p>
                                                <span className="text-[9px] font-bold text-muted-foreground/60">{n.time}</span>
                                            </div>
                                            <p className="text-[11px] text-muted-foreground leading-relaxed">
                                                {n.message}
                                            </p>
                                        </div>
                                    ))
                                ) : (
                                    <div className="p-8 text-center">
                                        <Bell className="h-8 w-8 text-muted-foreground/20 mx-auto mb-3" />
                                        <p className="text-xs text-muted-foreground font-medium">No active intelligence alerts.</p>
                                    </div>
                                )}
                            </div>
                            <div className="p-3 bg-muted/10 text-center border-t">
                                <button className="text-[10px] font-black uppercase tracking-widest text-indigo-600 hover:opacity-80 transition-opacity">Launch Activity Hub</button>
                            </div>
                        </div>
                    )}
                </div>
                <div className="h-4 w-[1px] bg-border/60 mx-1" />

                {user && (
                    <div className="relative">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="rounded-xl overflow-hidden hover:bg-muted/80 p-0.5"
                            onClick={() => {
                                setShowUserMenu(!showUserMenu);
                                setShowNotifications(false);
                            }}
                        >
                            {primaryBusiness ? (
                                <NavAvatar name={primaryBusiness.name} />
                            ) : (
                                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                    <span className="text-white text-xs font-black">{user?.email?.[0]?.toUpperCase() ?? "U"}</span>
                                </div>
                            )}
                        </Button>

                        {showUserMenu && (
                            <div className="absolute right-0 mt-2 w-56 rounded-2xl border bg-background shadow-2xl overflow-hidden">
                                <div className="p-4 border-b bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30">
                                    <div className="flex items-center gap-3 mb-2">
                                        {primaryBusiness ? (
                                            <NavAvatar name={primaryBusiness.name} />
                                        ) : (
                                            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600" />
                                        )}
                                        <div className="min-w-0">
                                            <p className="text-xs font-black truncate">{user?.full_name || primaryBusiness?.name || "Pro User"}</p>
                                            <p className="text-[10px] text-muted-foreground truncate">{user?.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 bg-yellow-400/10 border border-yellow-400/20 px-2 py-0.5 rounded-full w-fit">
                                        <Crown className="h-3 w-3 text-yellow-500" />
                                        <span className="text-[9px] font-black text-yellow-600 uppercase tracking-widest">Pro Workspace</span>
                                    </div>
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors font-semibold"
                                >
                                    <LogOut className="h-4 w-4" />
                                    Sign Out
                                </button>
                            </div>
                        )}
                    </div>
                )}

                <Button
                    className="rounded-xl px-6 bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-90 shadow-indigo-200 dark:shadow-indigo-900/20"
                    onClick={() => router.push('/editor')}
                >
                    Create Post
                </Button>
            </div>
        </header>
    );
}
