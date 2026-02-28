import Link from "next/link";
import { Sparkles, ArrowRight, Zap, Target, TrendingUp } from "lucide-react";
import { Button } from "@/components/Button";

export default function HomePage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] space-y-12 animate-fade-in relative overflow-hidden">
            {/* Background Orbs */}
            <div className="absolute top-0 -left-20 w-72 h-72 bg-purple-500/10 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-0 -right-20 w-96 h-96 bg-indigo-500/10 rounded-full blur-[140px] pointer-events-none" />

            <div className="text-center space-y-6 max-w-4xl relative z-10 px-4">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/50 dark:bg-zinc-900/50 border border-border/50 text-xs font-bold uppercase tracking-widest text-primary shadow-soft backdrop-blur-md">
                    <Sparkles className="h-4 w-4 fill-current" />
                    The New Standard for Social Ops
                </div>

                <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9]">
                    Generate <span className="gradient-text">Viral</span> Content <br />
                    <span className="text-muted-foreground/20">with Zero Effort.</span>
                </h1>

                <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
                    Onboard your brand once, then let our advanced AI generate, optimize, and schedule your social media posts across every channel.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
                    <Link href="/login">
                        <Button className="h-16 px-10 text-lg rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:scale-105 transition-transform shadow-xl shadow-indigo-200 dark:shadow-indigo-900/20">
                            Get Started for Free <ArrowRight className="ml-3 h-5 w-5" />
                        </Button>
                    </Link>
                    <Link href="/login">
                        <Button variant="outline" className="h-16 px-10 text-lg rounded-2xl bg-white/50 backdrop-blur-md hover:bg-muted/80">
                            Login
                        </Button>
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl pt-20">
                {[
                    { icon: Zap, title: "Instant Generation", desc: "Create months of content in seconds using 15+ fine-tuned LLMs." },
                    { icon: Target, title: "Precision Targeting", desc: "Our AI researches your audience to ensure every post hits home." },
                    { icon: TrendingUp, title: "Growth Focused", desc: "Data-driven insights optimized for high engagement and conversion." }
                ].map((feature, i) => (
                    <div key={i} className="p-8 rounded-3xl border border-border/40 bg-white/30 dark:bg-zinc-900/10 backdrop-blur-sm space-y-4 hover:border-primary/30 transition-colors group">
                        <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                            <feature.icon className="h-6 w-6" />
                        </div>
                        <h3 className="text-xl font-bold">{feature.title}</h3>
                        <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
