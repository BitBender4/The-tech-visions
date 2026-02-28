"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    LayoutDashboard,
    PenTool,
    BarChart3,
    Layers,
    Settings,
    Zap,
    ChevronRight,
    Sparkles,
    Globe,
    Target,
    Tag,
    Building2,
    LogOut,
    ChevronUp,
    Mail,
    ExternalLink,
    Crown,
    Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useFirebaseAuth } from "@/lib/hooks/useFirebaseAuth";
import { useBusinesses } from "@/lib/hooks";

const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Content Editor", href: "/editor", icon: PenTool },
    { name: "Analytics", href: "/analytics", icon: BarChart3 },
    { name: "Integrations", href: "/integrations", icon: Layers },
];

const secondaryNavigation = [
    { name: "Onboarding", href: "/onboarding", icon: Sparkles },
    { name: "Settings", href: "/settings", icon: Settings },
];

// ─── Deterministic gradient + initials avatar per business ──────────────────
const AVATAR_PALETTES = [
    { from: "#6366f1", to: "#a855f7" },   // indigo → purple
    { from: "#ec4899", to: "#f97316" },   // pink → orange
    { from: "#14b8a6", to: "#6366f1" },   // teal → indigo
    { from: "#f59e0b", to: "#ef4444" },   // amber → red
    { from: "#10b981", to: "#3b82f6" },   // emerald → blue
    { from: "#8b5cf6", to: "#ec4899" },   // violet → pink
    { from: "#0ea5e9", to: "#14b8a6" },   // sky → teal
];

function getAvatarStyle(seed: string) {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    const palette = AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length];
    return palette;
}

function BusinessAvatar({ name, size = 40 }: { name: string; size?: number }) {
    const initials = name
        .split(" ")
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase();
    const { from, to } = getAvatarStyle(name);
    return (
        <div
            className="rounded-xl flex items-center justify-center font-black text-white shrink-0 shadow-lg"
            style={{
                width: size,
                height: size,
                background: `linear-gradient(135deg, ${from}, ${to})`,
                fontSize: size * 0.3,
                boxShadow: `0 4px 14px ${from}55`,
            }}
        >
            {initials}
        </div>
    );
}

// ─── Profile Popover ──────────────────────────────────────────────────────────
function ProfilePopover({
    onClose,
    user,
    businesses,
    onLogout,
}: {
    onClose: () => void;
    user: any;
    businesses: any[];
    onLogout: () => void;
}) {
    const primaryBusiness = businesses[0] ?? null;

    return (
        <div className="absolute bottom-full left-0 mb-3 w-72 z-50 animate-in slide-in-from-bottom-2 duration-200">
            <div className="rounded-[1.5rem] border border-border bg-background shadow-2xl overflow-hidden">
                {/* Hero Banner */}
                <div
                    className="h-16 w-full relative"
                    style={{
                        background: primaryBusiness
                            ? `linear-gradient(135deg, ${getAvatarStyle(primaryBusiness.name).from}, ${getAvatarStyle(primaryBusiness.name).to})`
                            : "linear-gradient(135deg, #6366f1, #a855f7)",
                    }}
                >
                    <div className="absolute inset-0 opacity-20"
                        style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)", backgroundSize: "24px 24px" }}
                    />
                    {/* Crown badge */}
                    <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded-full">
                        <Crown className="h-3 w-3 text-yellow-300" />
                        <span className="text-[9px] font-black text-white uppercase tracking-widest">Pro</span>
                    </div>
                </div>

                {/* Avatar overlapping banner */}
                <div className="px-5 pb-5">
                    <div className="-mt-6 mb-3 flex items-end justify-between">
                        {primaryBusiness ? (
                            <BusinessAvatar name={primaryBusiness.name} size={52} />
                        ) : (
                            <div className="h-[52px] w-[52px] rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                                <Zap className="h-6 w-6 text-white fill-current" />
                            </div>
                        )}
                        <div className="flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-full">
                            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Active</span>
                        </div>
                    </div>

                    {/* User Name & Email */}
                    <div className="mb-4">
                        <h3 className="font-black text-sm tracking-tight leading-tight">
                            {user?.full_name || primaryBusiness?.name || "Pro User"}
                        </h3>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                            <Mail className="h-3 w-3" />
                            {user?.email || "user@workspace.pro"}
                        </p>
                    </div>

                    {/* Businesses */}
                    {businesses.length > 0 && (
                        <div className="space-y-2 mb-4">
                            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">
                                {businesses.length} Business Profile{businesses.length > 1 ? "s" : ""}
                            </p>
                            <div className="space-y-2 max-h-40 overflow-y-auto scrollbar-thin">
                                {businesses.map((biz) => (
                                    <div
                                        key={biz.id}
                                        className="flex items-center gap-3 p-2.5 rounded-xl bg-muted/30 border border-border/40 hover:bg-muted/60 transition-colors group"
                                    >
                                        <BusinessAvatar name={biz.name} size={32} />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-bold truncate">{biz.name}</p>
                                            <p className="text-[9px] text-muted-foreground truncate capitalize">{biz.category?.replace("_", " ")}</p>
                                        </div>
                                        {biz.website && (
                                            <a
                                                href={biz.website.startsWith("http") ? biz.website : `https://${biz.website}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <ExternalLink className="h-3 w-3 text-muted-foreground hover:text-indigo-600" />
                                            </a>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Business Details (first business) */}
                    {primaryBusiness && (
                        <div className="space-y-2 mb-4 p-3 rounded-xl bg-indigo-50/50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-800/30">
                            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-indigo-500 mb-2">Brand Intel</p>
                            {primaryBusiness.website && (
                                <div className="flex items-center gap-2">
                                    <Globe className="h-3 w-3 text-indigo-400 shrink-0" />
                                    <a
                                        href={primaryBusiness.website.startsWith("http") ? primaryBusiness.website : `https://${primaryBusiness.website}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-[10px] text-indigo-600 hover:underline truncate font-semibold"
                                    >
                                        {primaryBusiness.website}
                                    </a>
                                </div>
                            )}
                            {primaryBusiness.target_audience && (
                                <div className="flex items-start gap-2">
                                    <Target className="h-3 w-3 text-purple-400 shrink-0 mt-0.5" />
                                    <span className="text-[10px] text-muted-foreground leading-tight">{primaryBusiness.target_audience}</span>
                                </div>
                            )}
                            {primaryBusiness.brand_voice && (
                                <div className="flex items-start gap-2">
                                    <Tag className="h-3 w-3 text-pink-400 shrink-0 mt-0.5" />
                                    <span className="text-[10px] text-muted-foreground leading-tight capitalize">{primaryBusiness.brand_voice}</span>
                                </div>
                            )}
                            {primaryBusiness.description && (
                                <div className="flex items-start gap-2">
                                    <Building2 className="h-3 w-3 text-emerald-400 shrink-0 mt-0.5" />
                                    <span className="text-[10px] text-muted-foreground leading-tight line-clamp-2">{primaryBusiness.description}</span>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="grid grid-cols-2 gap-2">
                        <Link
                            href="/settings"
                            onClick={onClose}
                            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-border text-xs font-bold hover:bg-muted/60 transition-colors"
                        >
                            <Shield className="h-3 w-3" /> Settings
                        </Link>
                        <button
                            onClick={onLogout}
                            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 text-xs font-bold hover:bg-red-500/20 transition-colors"
                        >
                            <LogOut className="h-3 w-3" /> Log out
                        </button>
                    </div>
                </div>
            </div>
            {/* Click-away */}
            <div className="fixed inset-0 -z-10" onClick={onClose} />
        </div>
    );
}

// ─── Sidebar ─────────────────────────────────────────────────────────────────
export function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useFirebaseAuth();
    const { businesses } = useBusinesses();
    const [showProfile, setShowProfile] = useState(false);

    const primaryBusiness = businesses[0] ?? null;

    const handleLogout = async () => {
        await logout();
        setShowProfile(false);
        router.push("/login");
    };

    return (
        <div className="flex h-full w-64 flex-col border-r bg-card/50 px-4 py-8 dark:bg-zinc-950/20 relative">
            {/* Logo */}
            <div className="flex items-center gap-3 px-2 mb-10">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
                    <Zap className="h-5 w-5 fill-current" />
                </div>
                <span className="text-xl font-bold tracking-tight">ContentAI</span>
            </div>

            <nav className="flex-1 space-y-1">
                <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">
                    General
                </p>
                {navigation.map((item) => {
                    const isActive = pathname.startsWith(item.href);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "group flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                                isActive
                                    ? "bg-primary/10 text-primary shadow-sm shadow-primary/5"
                                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                            )}
                        >
                            <div className="flex items-center gap-3">
                                <item.icon className={cn("h-4 w-4", isActive ? "text-primary" : "text-muted-foreground/70 group-hover:text-foreground")} />
                                {item.name}
                            </div>
                            {isActive && <ChevronRight className="h-3 w-3" />}
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-auto space-y-1 pt-4">
                <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">
                    Account
                </p>
                {secondaryNavigation.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                                isActive
                                    ? "bg-primary/10 text-primary shadow-sm shadow-primary/5"
                                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                            )}
                        >
                            <item.icon className={cn("h-4 w-4", isActive ? "text-primary" : "text-muted-foreground/70 group-hover:text-foreground")} />
                            {item.name}
                        </Link>
                    );
                })}

                {/* ── Profile Card (clickable) ── */}
                <div className="relative mt-4">
                    {showProfile && (
                        <ProfilePopover
                            onClose={() => setShowProfile(false)}
                            user={user}
                            businesses={businesses}
                            onLogout={handleLogout}
                        />
                    )}

                    <button
                        onClick={() => setShowProfile((v) => !v)}
                        className={cn(
                            "w-full flex items-center gap-3 rounded-2xl p-3 transition-all duration-200 group",
                            showProfile
                                ? "bg-indigo-50 dark:bg-indigo-900/20 ring-2 ring-indigo-500/20"
                                : "bg-muted/40 hover:bg-muted/70"
                        )}
                    >
                        {/* Avatar */}
                        {primaryBusiness ? (
                            <BusinessAvatar name={primaryBusiness.name} size={36} />
                        ) : (
                            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/30">
                                <Zap className="h-4 w-4 text-white fill-current" />
                            </div>
                        )}

                        {/* Info */}
                        <div className="flex-1 text-left min-w-0">
                            <p className="text-sm font-bold leading-tight truncate">
                                {user?.full_name || primaryBusiness?.name || "Pro User"}
                            </p>
                            <p className="text-[10px] text-muted-foreground truncate">
                                {primaryBusiness ? primaryBusiness.category?.replace("_", " ") : "Pro Workspace"}
                            </p>
                        </div>

                        {/* Chevron indicator */}
                        <ChevronUp
                            className={cn(
                                "h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 shrink-0",
                                !showProfile && "rotate-180"
                            )}
                        />
                    </button>
                </div>
            </div>
        </div>
    );
}
