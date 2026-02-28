'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Plus,
    Calendar,
    Clock,
    MoreHorizontal,
    Copy,
    Edit3,
    TrendingUp,
    Users,
    FileText,
    Zap,
    CheckCircle2
} from "lucide-react";
import { Button } from "@/components/Button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/Card";
import { GeneratePostModal } from "@/components/GeneratePostModal";
import { useBusinesses } from "@/lib/hooks";
import { useFirebaseAuth } from "@/lib/hooks/useFirebaseAuth";

export default function DashboardPage() {
    const router = useRouter();
    const { user, isLoading: authLoading } = useFirebaseAuth();
    const { businesses, isLoading } = useBusinesses();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedBusinessId, setSelectedBusinessId] = useState<string | null>(null);

    useEffect(() => {
        // Check if user is logged in with Firebase
        if (!authLoading && !user) {
            router.push('/login');
            return;
        }

        // Set first business as selected
        if (businesses.length > 0 && !selectedBusinessId) {
            setSelectedBusinessId(businesses[0].id);
        }
    }, [businesses, selectedBusinessId, router, user, authLoading]);

    const handleNewContent = () => {
        if (!selectedBusinessId) {
            alert('Please create a business first');
            router.push('/onboarding');
            return;
        }
        setIsModalOpen(true);
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center space-y-3">
                    <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-muted-foreground">Loading your dashboard...</p>
                </div>
            </div>
        );
    }

    if (businesses.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Card className="max-w-md text-center p-8">
                    <CardHeader>
                        <CardTitle>Welcome!</CardTitle>
                        <CardDescription>Let's set up your first business</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button onClick={() => router.push('/onboarding')} className="w-full">
                            Create Your First Business
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const currentBusiness = businesses.find(b => b.id === selectedBusinessId) || businesses[0];
    return (
        <div className="space-y-10 animate-fade-in">
            <GeneratePostModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                businessId={selectedBusinessId || ''}
                onSuccess={() => {
                    // Optionally refresh data
                }}
            />

            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Welcome back!</h1>
                    <p className="text-muted-foreground mt-1">Managing: {currentBusiness.name}</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" className="rounded-xl" onClick={() => router.push('/editor')}>Schedule Post</Button>
                    <Button onClick={handleNewContent} className="rounded-xl px-6 bg-gradient-to-r from-indigo-600 to-purple-600">
                        <Plus className="mr-2 h-4 w-4" /> New Content
                    </Button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: "Total Reach", value: "1.2M", icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
                    { label: "Content Score", value: "98/100", icon: Zap, color: "text-yellow-500", bg: "bg-yellow-500/10" },
                    { label: "Engagement", value: "+12.5%", icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-500/10" },
                    { label: "Active Posts", value: "14", icon: Calendar, color: "text-purple-500", bg: "bg-purple-500/10" },
                ].map((stat) => (
                    <Card key={stat.label} className="border-none bg-white shadow-soft dark:bg-zinc-900/40">
                        <CardContent className="p-6 flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">{stat.label}</p>
                                <p className="text-2xl font-bold mt-1">{stat.value}</p>
                            </div>
                            <div className={`h-12 w-12 rounded-2xl ${stat.bg} flex items-center justify-center`}>
                                <stat.icon className={`h-6 w-6 ${stat.color}`} />
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Scheduled Posts */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="overflow-hidden">
                        <CardHeader className="flex flex-row items-center justify-between border-b bg-muted/10 pb-6">
                            <div>
                                <CardTitle>Scheduled Posts</CardTitle>
                                <CardDescription>You have 6 posts scheduled for this week.</CardDescription>
                            </div>
                            <Button variant="ghost" size="sm" className="rounded-lg" onClick={() => router.push('/analytics')}>View All</Button>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="divide-y divide-border/50">
                                {[
                                    { platform: "LinkedIn", title: "10 Tips for AI Engineers", date: "Sep 12, 09:00 AM", status: "Scheduled" },
                                    { platform: "Twitter", title: "Why Next.js 14 is a game changer", date: "Sep 14, 04:30 PM", status: "Draft" },
                                    { platform: "Instagram", title: "behind the scenes: office tour", date: "Sep 15, 12:00 PM", status: "Scheduled" },
                                ].map((post, i) => (
                                    <div key={i} className="flex items-center justify-between p-5 hover:bg-muted/30 transition-colors group">
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-muted/60 text-xs font-bold uppercase tracking-tight">
                                                {post.platform[0]}
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold">{post.title}</p>
                                                <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                                                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {post.date}</span>
                                                    <span className="flex items-center gap-1 font-medium text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded uppercase text-[9px]">{post.status}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => router.push('/editor')}><Edit3 className="h-3.5 w-3.5" /></Button>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => alert('Post options clicked')}><MoreHorizontal className="h-3.5 w-3.5" /></Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* AI Content Ideas */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Content Ideas for You</CardTitle>
                            <CardDescription>AI-generated ideas based on your recent trends.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[
                                "The future of Serverless in 2024",
                                "How AI is transforming content marketing",
                                "5 debugging tips every React dev should know",
                                "Sustainable tech: Is it actually possible?"
                            ].map((idea, i) => (
                                <div key={i}
                                    className="p-4 rounded-xl border border-dashed border-border/60 bg-muted/20 hover:bg-muted/40 transition-colors flex items-center justify-between group cursor-pointer"
                                    onClick={() => handleNewContent()}
                                >
                                    <span className="text-sm font-medium">{idea}</span>
                                    <Plus className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                                </div>
                            ))}
                        </CardContent>
                        <CardFooter className="border-t bg-muted/5 py-4">
                            <Button variant="ghost" size="sm" className="w-full text-xs text-primary font-bold" onClick={() => alert('Synthesizing 10+ new content vectors...')}>GENERATE 10+ MORE IDEAS</Button>
                        </CardFooter>
                    </Card>
                </div>

                {/* Recent Captions Sidebar */}
                <div className="space-y-6">
                    <Card className="h-full border-none shadow-soft-lg">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 italic">
                                <Zap className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                                Latest Captions
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            {[1, 2, 3].map((item) => (
                                <div key={item} className="p-4 rounded-2xl bg-muted/30 border border-border/40 relative group">
                                    <p className="text-sm leading-relaxed line-clamp-3 italic text-muted-foreground">
                                        "AI is not just a tool; it's a creative partner. In this episode, we explore how to leverage Large Language Models to build complex content pipelines..."
                                    </p>
                                    <div className="mt-4 flex gap-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-7 text-[10px] rounded-lg bg-white dark:bg-zinc-800 shadow-sm border border-border/50"
                                            onClick={() => {
                                                navigator.clipboard.writeText("AI is not just a tool; it's a creative partner. In this episode, we explore how to leverage Large Language Models to build complex content pipelines...");
                                                alert('Caption copied to clipboard!');
                                            }}
                                        >
                                            <Copy className="h-3 w-3 mr-1.5" /> COPY
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-7 text-[10px] rounded-lg bg-white dark:bg-zinc-800 shadow-sm border border-border/50"
                                            onClick={() => alert('Regenerating neural caption...')}
                                        >
                                            <Edit3 className="h-3 w-3 mr-1.5" /> REGENERATE
                                        </Button>
                                    </div>
                                    <div className="absolute top-4 right-4 h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                                </div>
                            ))}
                        </CardContent>
                        <CardFooter>
                            <Button className="w-full rounded-xl bg-foreground text-background hover:bg-foreground/90 py-6" onClick={() => router.push('/editor')}>
                                Open Advanced Editor
                            </Button>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    );
}
