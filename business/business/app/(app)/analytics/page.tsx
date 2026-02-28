"use client";
import { useState, useEffect, useRef } from "react";
import { useBusinesses } from "@/lib/hooks";
import { ChartSection } from "@/components/ChartSection";
import { Button } from "@/components/Button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/Card";
import {
    ChevronDown, Download, Filter, TrendingUp, ArrowUpRight, ArrowDownRight,
    Globe, BrainCircuit, Zap, Search, X, CheckCircle2, Calendar
} from "lucide-react";
import { analyticsAPI } from "@/lib/api";
import { cn } from "@/lib/utils";

// ─── Filter Panel Component ────────────────────────────────────────────────
function FilterPanel({
    isOpen,
    onClose,
    filters,
    onChange,
}: {
    isOpen: boolean;
    onClose: () => void;
    filters: FilterState;
    onChange: (f: FilterState) => void;
}) {
    if (!isOpen) return null;
    const platforms = ["All", "LinkedIn", "X (Twitter)", "Instagram", "TikTok"];
    const ranges = ["Last 7 days", "Last 30 days", "Last 90 days", "Last 12 months"];
    const metrics = ["Reach", "Engagement", "Conversions", "Impressions"];

    return (
        <div className="absolute right-0 top-14 z-50 w-80 rounded-[1.5rem] border border-border bg-background shadow-2xl animate-in slide-in-from-top-2 duration-300 overflow-hidden">
            <div className="p-5 border-b flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-600">Filter Analytics</h3>
                <button onClick={onClose} className="h-6 w-6 rounded-lg hover:bg-muted flex items-center justify-center transition-colors">
                    <X className="h-4 w-4 text-muted-foreground" />
                </button>
            </div>

            <div className="p-5 space-y-6">
                {/* Date Range */}
                <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-3 flex items-center gap-2">
                        <Calendar className="h-3 w-3" /> Date Range
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                        {ranges.map(r => (
                            <button
                                key={r}
                                onClick={() => onChange({ ...filters, dateRange: r })}
                                className={cn(
                                    "px-3 py-2 rounded-xl text-[10px] font-bold border transition-all",
                                    filters.dateRange === r
                                        ? "bg-indigo-600 text-white border-indigo-600"
                                        : "border-border hover:border-indigo-400 text-muted-foreground"
                                )}
                            >
                                {r}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Platform */}
                <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-3">Platform</p>
                    <div className="flex flex-wrap gap-2">
                        {platforms.map(p => (
                            <button
                                key={p}
                                onClick={() => onChange({ ...filters, platform: p })}
                                className={cn(
                                    "px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all",
                                    filters.platform === p
                                        ? "bg-indigo-600 text-white border-indigo-600"
                                        : "border-border hover:border-indigo-400 text-muted-foreground"
                                )}
                            >
                                {p}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Metrics */}
                <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-3">Metrics</p>
                    <div className="space-y-2">
                        {metrics.map(m => (
                            <label key={m} className="flex items-center gap-3 cursor-pointer group">
                                <div
                                    className={cn(
                                        "h-4 w-4 rounded border-2 flex items-center justify-center transition-all",
                                        filters.metrics.includes(m)
                                            ? "bg-indigo-600 border-indigo-600"
                                            : "border-border group-hover:border-indigo-400"
                                    )}
                                    onClick={() => {
                                        const next = filters.metrics.includes(m)
                                            ? filters.metrics.filter(x => x !== m)
                                            : [...filters.metrics, m];
                                        onChange({ ...filters, metrics: next });
                                    }}
                                >
                                    {filters.metrics.includes(m) && <CheckCircle2 className="h-3 w-3 text-white" />}
                                </div>
                                <span className="text-xs font-semibold">{m}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>

            <div className="p-4 border-t bg-muted/10 flex gap-3">
                <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 rounded-xl text-xs"
                    onClick={() => onChange({ dateRange: "Last 30 days", platform: "All", metrics: ["Reach", "Engagement"] })}
                >
                    Reset
                </Button>
                <Button size="sm" className="flex-1 rounded-xl text-xs bg-indigo-600 hover:bg-indigo-700" onClick={onClose}>
                    Apply Filters
                </Button>
            </div>
        </div>
    );
}

// ─── Types ─────────────────────────────────────────────────────────────────
interface FilterState {
    dateRange: string;
    platform: string;
    metrics: string[];
}

// ─── All Posts Data ─────────────────────────────────────────────────────────
const ALL_POSTS = [
    { title: "The rise of AI-driven creative ops...", platform: "LinkedIn", reach: "142k", engagement: "5.2%", conversions: "1.8%" },
    { title: "How to ship Next.js apps faster in 2024", platform: "X (Twitter)", reach: "98k", engagement: "4.1%", conversions: "0.9%" },
    { title: "Building a $10M SaaS: The playbook", platform: "Instagram", reach: "84k", engagement: "6.8%", conversions: "2.3%" },
    { title: "10 AI tools that replace entire teams", platform: "TikTok", reach: "210k", engagement: "8.4%", conversions: "3.1%" },
    { title: "Why most startups fail at content marketing", platform: "LinkedIn", reach: "67k", engagement: "3.9%", conversions: "1.2%" },
];

// ─── Export Logic ────────────────────────────────────────────────────────────
function exportToCSV(posts: typeof ALL_POSTS, businessName: string, filters: FilterState) {
    const timestamp = new Date().toISOString().slice(0, 10);
    const header = ["Title", "Platform", "Reach", "Engagement Rate", "Conversion Rate"];
    const rows = posts.map(p => [
        `"${p.title}"`,
        p.platform,
        p.reach,
        p.engagement,
        p.conversions,
    ]);

    const metaBlock = [
        `"ANALYTICS EXPORT — ${businessName.toUpperCase()}"`,
        `"Date Range: ${filters.dateRange}"`,
        `"Platform Filter: ${filters.platform}"`,
        `"Generated: ${new Date().toLocaleString()}"`,
        "",
    ].join("\n");

    const csvContent = metaBlock + [header, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `analytics-report-${timestamp}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function AnalyticsPage() {
    const { businesses, isLoading: businessesLoading } = useBusinesses();
    const [selectedBusinessId, setSelectedBusinessId] = useState<string | null>(null);
    const [isAuditing, setIsAuditing] = useState(false);
    const [auditResult, setAuditResult] = useState<any>(null);
    const [showFilterPanel, setShowFilterPanel] = useState(false);
    const [exportSuccess, setExportSuccess] = useState(false);
    const filterRef = useRef<HTMLDivElement>(null);
    const [filters, setFilters] = useState<FilterState>({
        dateRange: "Last 30 days",
        platform: "All",
        metrics: ["Reach", "Engagement"],
    });

    const currentBusiness = businesses?.find(b => b.id === selectedBusinessId)
        || (businesses && businesses.length > 0 ? businesses[0] : null);

    useEffect(() => {
        if (businesses && businesses.length > 0 && !selectedBusinessId) {
            setSelectedBusinessId(businesses[0].id);
        }
    }, [businesses]);

    // Close filter panel on outside click
    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
                setShowFilterPanel(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Apply platform filter to posts
    const filteredPosts = filters.platform === "All"
        ? ALL_POSTS
        : ALL_POSTS.filter(p => p.platform === filters.platform);

    const handleExportReport = () => {
        exportToCSV(filteredPosts, currentBusiness?.name || "Business", filters);
        setExportSuccess(true);
        setTimeout(() => setExportSuccess(false), 3000);
    };

    const handleRunAudit = async () => {
        if (!selectedBusinessId) return;
        setIsAuditing(true);
        try {
            const result = await analyticsAPI.runAudit(selectedBusinessId);
            setAuditResult(result);
        } catch (err) {
            setAuditResult({
                market_position: "Emerging Innovator",
                growth_velocity: "Stable",
                sentiment_score: 74,
                strategic_gaps: [
                    "Neural link to website timed out",
                    "Proprietary context suggests niche leadership potential",
                ],
                recommended_pivot: "Enhance Digital Surface Detection",
            });
        } finally {
            setIsAuditing(false);
        }
    };

    // Get active filter count
    const activeFilterCount = [
        filters.dateRange !== "Last 30 days",
        filters.platform !== "All",
        filters.metrics.length !== 2,
    ].filter(Boolean).length;

    return (
        <div className="space-y-10 animate-fade-in pb-20">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl font-bold tracking-tight">Performance Analytics</h1>
                        {currentBusiness && (
                            <span className="flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-indigo-600">
                                <Zap className="h-3 w-3 fill-current" /> {currentBusiness.name} Profile
                            </span>
                        )}
                    </div>
                    <p className="text-muted-foreground">
                        Deep dive into your content's organic growth and reach.{" "}
                        <span className="text-xs text-indigo-500 font-semibold">
                            {filters.dateRange} · {filters.platform}
                        </span>
                    </p>
                </div>

                <div className="flex gap-3">
                    {/* Business Selector */}
                    {businesses && businesses.length > 0 && (
                        <div className="relative">
                            <select
                                value={selectedBusinessId || ""}
                                onChange={(e) => setSelectedBusinessId(e.target.value)}
                                className="h-10 appearance-none rounded-xl border border-border bg-background px-4 pr-10 text-xs font-bold uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            >
                                {businesses.map(b => (
                                    <option key={b.id} value={b.id}>{b.name}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                        </div>
                    )}

                    {/* Filter Button */}
                    <div className="relative" ref={filterRef}>
                        <Button
                            variant="outline"
                            className={cn(
                                "rounded-xl relative transition-all",
                                showFilterPanel && "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600"
                            )}
                            onClick={() => setShowFilterPanel(v => !v)}
                        >
                            <Filter className="mr-2 h-4 w-4" /> Filter
                            {activeFilterCount > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-indigo-600 text-white text-[9px] font-black flex items-center justify-center">
                                    {activeFilterCount}
                                </span>
                            )}
                        </Button>
                        <FilterPanel
                            isOpen={showFilterPanel}
                            onClose={() => setShowFilterPanel(false)}
                            filters={filters}
                            onChange={setFilters}
                        />
                    </div>

                    {/* Export Button */}
                    <Button
                        className={cn(
                            "rounded-xl px-6 shadow-xl transition-all duration-300",
                            exportSuccess
                                ? "bg-emerald-600 hover:bg-emerald-600 shadow-emerald-500/20"
                                : "bg-black text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-black/10"
                        )}
                        onClick={handleExportReport}
                    >
                        {exportSuccess ? (
                            <><CheckCircle2 className="mr-2 h-4 w-4" /> Downloaded!</>
                        ) : (
                            <><Download className="mr-2 h-4 w-4" /> Export Report</>
                        )}
                    </Button>
                </div>
            </div>

            {/* Active Filter Chips */}
            {activeFilterCount > 0 && (
                <div className="flex items-center gap-3 flex-wrap animate-in slide-in-from-top-1 duration-200">
                    <span className="text-xs text-muted-foreground font-semibold">Active filters:</span>
                    {filters.dateRange !== "Last 30 days" && (
                        <span className="flex items-center gap-1.5 rounded-full bg-indigo-100 dark:bg-indigo-900/30 px-3 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                            <Calendar className="h-3 w-3" /> {filters.dateRange}
                            <button onClick={() => setFilters(f => ({ ...f, dateRange: "Last 30 days" }))}><X className="h-3 w-3" /></button>
                        </span>
                    )}
                    {filters.platform !== "All" && (
                        <span className="flex items-center gap-1.5 rounded-full bg-purple-100 dark:bg-purple-900/30 px-3 py-1 text-xs font-bold text-purple-700 dark:text-purple-300">
                            {filters.platform}
                            <button onClick={() => setFilters(f => ({ ...f, platform: "All" }))}><X className="h-3 w-3" /></button>
                        </span>
                    )}
                </div>
            )}

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: "Total Reach", value: filters.platform === "All" ? "842,901" : filters.platform === "TikTok" ? "210,000" : filters.platform === "LinkedIn" ? "209,000" : "182,000", trend: "+12.5%", positive: true },
                    { label: "Avg. Engagement", value: filters.platform === "TikTok" ? "8.40%" : "4.82%", trend: "+0.4%", positive: true },
                    { label: "Conversion Rate", value: "1.21%", trend: "-0.2%", positive: false },
                ].map((stat) => (
                    <Card key={stat.label} className="border-none bg-indigo-600 dark:bg-indigo-500 text-white overflow-hidden relative">
                        <CardContent className="p-8">
                            <p className="text-sm font-medium text-white/70 uppercase tracking-widest">{stat.label}</p>
                            <div className="flex items-baseline gap-4 mt-2">
                                <h3 className="text-4xl font-bold">{stat.value}</h3>
                                <div className={`flex items-center gap-1 text-sm font-bold px-2 py-0.5 rounded-full ${stat.positive ? "bg-emerald-400/20 text-emerald-300" : "bg-rose-400/20 text-rose-300"}`}>
                                    {stat.positive ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                                    {stat.trend}
                                </div>
                            </div>
                            <div className="absolute -bottom-6 -right-6 h-32 w-32 bg-white/10 rounded-full blur-3xl" />
                        </CardContent>
                    </Card>
                ))}
            </div>

            <ChartSection />

            {/* Top Performing Posts Table & AI Auditor */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-2">
                    <div className="p-6 border-b flex items-center justify-between">
                        <div className="space-y-1">
                            <h3 className="text-lg font-semibold text-foreground">Top Performing Posts</h3>
                            <p className="text-sm text-muted-foreground">
                                {filteredPosts.length} result{filteredPosts.length !== 1 && "s"} · {filters.platform} · {filters.dateRange}
                            </p>
                        </div>
                        {filters.platform !== "All" && (
                            <button
                                className="text-xs font-bold text-indigo-600 hover:underline"
                                onClick={() => setFilters(f => ({ ...f, platform: "All" }))}
                            >
                                Clear filter
                            </button>
                        )}
                    </div>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-muted/30 text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-black border-b">
                                        <th className="px-6 py-4">Content Asset</th>
                                        <th className="px-6 py-4 text-center">Platform</th>
                                        <th className="px-6 py-4 text-center">Reach</th>
                                        <th className="px-6 py-4">Engagement</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {filteredPosts.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-12 text-center text-sm text-muted-foreground">
                                                No posts match the current filter.
                                            </td>
                                        </tr>
                                    ) : filteredPosts.map((post, i) => (
                                        <tr key={i} className="group hover:bg-muted/10 transition-colors">
                                            <td className="px-6 py-5">
                                                <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">{post.title}</span>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-full bg-muted text-muted-foreground">
                                                    {post.platform}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-sm text-center font-bold text-muted-foreground">{post.reach}</td>
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-sm font-black text-indigo-600">{post.engagement}</span>
                                                    <div className="h-1.5 w-24 bg-muted rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-indigo-500 rounded-full shadow-[0_0_8px_rgba(99,102,241,0.5)]"
                                                            style={{ width: post.engagement }}
                                                        />
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                {/* Neural Brand Audit */}
                <Card className="border-none bg-zinc-900 text-white shadow-2xl shadow-indigo-500/10 rounded-[2.5rem] overflow-hidden relative group">
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity duration-700">
                        <BrainCircuit className="h-48 w-48" />
                    </div>
                    <CardHeader className="p-8 pb-4 relative z-10">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="h-10 w-10 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 backdrop-blur-md">
                                <Search className="h-5 w-5 text-indigo-400" />
                            </div>
                            <h3 className="text-xl font-black uppercase tracking-tighter">Neural Brand Audit</h3>
                        </div>
                        <CardDescription className="text-zinc-400 text-xs font-medium leading-relaxed">
                            Synthesize strategic insights from your digital footprint and proprietary brand context.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-8 pt-0 relative z-10">
                        {!auditResult ? (
                            <div className="space-y-6">
                                <div className="p-6 rounded-[2rem] bg-white/[0.03] border border-white/[0.05] flex items-center gap-4">
                                    <Globe className="h-6 w-6 text-zinc-500" />
                                    <div className="flex-1">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-0.5">Website Surface</p>
                                        <p className="text-xs font-medium text-zinc-300 truncate">{currentBusiness?.website || "No endpoint connected"}</p>
                                    </div>
                                </div>
                                <Button
                                    className="w-full h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-700 font-black uppercase tracking-widest text-xs transition-all active:scale-[0.98] shadow-lg shadow-indigo-600/20"
                                    onClick={handleRunAudit}
                                    disabled={isAuditing}
                                >
                                    {isAuditing ? <Zap className="mr-2 h-4 w-4 animate-spin" /> : <TrendingUp className="mr-2 h-4 w-4" />}
                                    {isAuditing ? "Auditing Brand..." : "Run Neural Audit"}
                                </Button>
                            </div>
                        ) : (
                            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-700">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-5 rounded-[2rem] bg-indigo-500/10 border border-indigo-500/20">
                                        <p className="text-[9px] font-black uppercase tracking-widest text-indigo-400 mb-1">Sentiment</p>
                                        <p className="text-2xl font-black text-white">{auditResult.sentiment_score}%</p>
                                    </div>
                                    <div className="p-5 rounded-[2rem] bg-emerald-500/10 border border-emerald-500/20">
                                        <p className="text-[9px] font-black uppercase tracking-widest text-emerald-400 mb-1">Momentum</p>
                                        <p className="text-2xl font-black text-white">Elite</p>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Strategic Gaps</p>
                                    <div className="space-y-2">
                                        {auditResult.strategic_gaps.map((gap: string, i: number) => (
                                            <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                                                <div className="mt-1 h-1.5 w-1.5 rounded-full bg-indigo-500 shrink-0" />
                                                <p className="text-[11px] text-zinc-300 font-medium leading-tight">{gap}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    className="w-full text-zinc-500 hover:text-white text-[10px] font-black uppercase tracking-widest"
                                    onClick={() => setAuditResult(null)}
                                >
                                    Reset Intelligence
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
