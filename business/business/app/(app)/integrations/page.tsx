"use client";
import { Layers, CheckCircle2, Globe, Share2, MessageSquare, Twitter, Linkedin, Instagram } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/Card";
import { Button } from "@/components/Button";

export default function IntegrationsPage() {
    return (
        <div className="max-w-4xl mx-auto space-y-10 animate-fade-in">
            <div className="flex flex-col gap-1">
                <h1 className="text-3xl font-bold tracking-tight">Integration Hub</h1>
                <p className="text-muted-foreground">Sync your AI content studio with native platforms.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                    { name: "LinkedIn", icon: Linkedin, status: "Connected", description: "Direct publishing and analytics sync." },
                    { name: "X (Twitter)", icon: Twitter, status: "Connected", description: "Viral thread optimization and scheduling." },
                    { name: "Instagram", icon: Instagram, status: "Pending", description: "Visual asset sync and reel captioning." },
                    { name: "Firebase", icon: Globe, status: "Connected", description: "Asset storage and user authentication." },
                ].map((plat) => (
                    <Card key={plat.name} className="overflow-hidden group hover:border-primary/50 transition-all">
                        <CardContent className="p-6">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 rounded-2xl bg-muted/50 flex items-center justify-center">
                                        <plat.icon className="h-6 w-6 text-foreground/70" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold">{plat.name}</h3>
                                        <p className="text-xs text-muted-foreground">{plat.description}</p>
                                    </div>
                                </div>
                                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${plat.status === 'Connected' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                                    {plat.status}
                                </span>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card className="bg-zinc-900 text-white border-none shadow-2xl">
                <CardContent className="p-10 text-center space-y-4">
                    <h2 className="text-2xl font-black">Missing a platform?</h2>
                    <p className="text-zinc-400 max-w-md mx-auto">Our neural bridge supports custom API endpoints. Connect your proprietary CRM or CMS in minutes.</p>
                    <Button className="bg-white text-black hover:bg-zinc-200 rounded-xl px-10">Request Custom Bridge</Button>
                </CardContent>
            </Card>
        </div>
    );
}
