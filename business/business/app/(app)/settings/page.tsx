"use client";
import { Settings, Zap, Shield, Bell, User, Laptop } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/Card";
import { Button } from "@/components/Button";

export default function SettingsPage() {
    return (
        <div className="max-w-4xl mx-auto space-y-10 animate-fade-in">
            <div className="flex flex-col gap-1">
                <h1 className="text-3xl font-bold tracking-tight">System Configuration</h1>
                <p className="text-muted-foreground">Manage your neural workspace and model parameters.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-1 space-y-4">
                    <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
                        <p className="text-xs font-black uppercase tracking-widest text-primary mb-2">Workspace ID</p>
                        <p className="text-sm font-mono text-muted-foreground">WP-772-BETA-09</p>
                    </div>
                </div>

                <div className="md:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Zap className="h-4 w-4 text-indigo-500" />
                                Model Preferences
                            </CardTitle>
                            <CardDescription>Select the default LLM for content synthesis.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between p-4 rounded-xl border bg-muted/20">
                                <div>
                                    <p className="text-sm font-bold">Gemini 1.5 Pro</p>
                                    <p className="text-xs text-muted-foreground">Maximum precision and large context window.</p>
                                </div>
                                <div className="h-4 w-4 rounded-full border-2 border-primary bg-primary" />
                            </div>
                            <div className="flex items-center justify-between p-4 rounded-xl border border-transparent hover:bg-muted/10 transition-colors cursor-pointer">
                                <div>
                                    <p className="text-sm font-bold">GPT-4o</p>
                                    <p className="text-xs text-muted-foreground">High-speed reasoning and creative flair.</p>
                                </div>
                                <div className="h-4 w-4 rounded-full border-2 border-muted" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Shield className="h-4 w-4 text-emerald-500" />
                                Security & API Keys
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Button variant="outline" className="w-full justify-start text-xs font-bold uppercase tracking-widest h-12">
                                Rotate Neural Access Tokens
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
