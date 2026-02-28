"use client";

import { useState, useEffect } from "react";
import {
    Sparkles,
    Save,
    RotateCcw,
    ChevronDown,
    Hash,
    Globe2,
    CheckCircle,
    Copy,
    Share2,
    Trash2,
    Maximize2,
    Loader2,
    Image as ImageIcon,
    Upload,
    Wand2,
    AlertCircle,
    Download,
    Linkedin,
    Twitter,
    Instagram,
    Facebook,
    Youtube
} from "lucide-react";
import { Button } from "@/components/Button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/Card";
import { cn } from "@/lib/utils";
import { useBusinesses, usePosts } from "@/lib/hooks";
import { useFirebaseAuth } from "@/lib/hooks/useFirebaseAuth";
import { Platform } from "@/lib/types";

export default function EditorPage() {
    const { businesses, isLoading: businessesLoading, error: businessesError } = useBusinesses();
    const { user } = useFirebaseAuth();
    const [selectedBusinessId, setSelectedBusinessId] = useState<string | null>(null);
    const { generatePost, createPost, generateImage, analyzeImage, synthesizeKnowledge } = usePosts(selectedBusinessId);

    // Initial business error handling
    useEffect(() => {
        if (businessesError) setError(`Business profile error: ${businessesError}`);
    }, [businessesError]);

    const [content, setContent] = useState("AI is not just a tool; it's a creative partner. In this episode, we explore how to leverage Large Language Models to build complex content pipelines...");
    const [hashtags, setHashtags] = useState("#AI #FutureOfWork #NextJS");
    const [language, setLanguage] = useState("English (US)");
    const [tone, setTone] = useState("professional");
    const [selectedPlatform, setSelectedPlatform] = useState<Platform>(Platform.LINKEDIN);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [activeModality, setActiveModality] = useState<"text" | "image" | "file">("text");
    const [isThinking, setIsThinking] = useState(false);
    const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
    const [isImageGenerating, setIsImageGenerating] = useState(false);
    const [imageAnalysis, setImageAnalysis] = useState<string | null>(null);
    const [imagePrompt, setImagePrompt] = useState("");
    const [ragContext, setRagContext] = useState("");
    const [ragQuestion, setRagQuestion] = useState("");
    const [isRagSynthesizing, setIsRagSynthesizing] = useState(false);
    const [synthesizedAnswer, setSynthesizedAnswer] = useState<string | null>(null);

    // Auto-select business if available
    useEffect(() => {
        if (businesses && businesses.length > 0 && !selectedBusinessId) {
            console.log("Auto-selecting business:", businesses[0].id);
            setSelectedBusinessId(businesses[0].id);
        }
    }, [businesses, selectedBusinessId]);

    const handleSavePost = async () => {
        console.log("Attempting to save post...");
        if (!selectedBusinessId) {
            setError("No business selected. Please ensure you have a business profile created.");
            return;
        }

        setIsSaving(true);
        setError(null);

        try {
            const result = await createPost({
                business_id: selectedBusinessId,
                platform: selectedPlatform,
                caption: content,
                hashtags: hashtags,
            });

            if (result.success) {
                alert("Post saved successfully! Redirecting to dashboard...");
                window.location.href = "/dashboard";
            } else {
                setError(result.error || "Failed to save post");
            }
        } catch (err) {
            setError("Network error occurred while saving post.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleRegenerate = async () => {
        console.log("Synthesizing content...");
        if (!selectedBusinessId) {
            setError("No business profile detected. Please complete onboarding.");
            return;
        }

        setIsGenerating(true);
        setIsThinking(true);
        setError(null);

        try {
            const result = await generatePost({
                business_id: selectedBusinessId,
                platform: selectedPlatform,
                topic: content.slice(0, 300),
                tone: tone,
                include_hashtags: true,
                include_emoji: true
            });

            if (result.success && result.data) {
                setContent(result.data.caption);
                setHashtags(result.data.hashtags || "");
            } else {
                setError(result.error || "Failed to generate content. Check your API connectivity.");
            }
        } catch (err) {
            setError("Communication failure with the AI Neural Hub.");
        } finally {
            setIsGenerating(false);
            setTimeout(() => setIsThinking(false), 1200);
        }
    };

    const handleRewrite = async () => {
        setTone(prev => prev === "professional" ? "casual" : "professional");
        handleRegenerate();
    };

    const handleGenerateImage = async () => {
        console.log("Generating visual assets...");
        if (!selectedBusinessId) {
            setError("No business profile detected. Please complete onboarding in the Dashboard.");
            return;
        }

        if (!imagePrompt && !content) {
            setError("Synthesis context missing. Please provide an image prompt or some post content first.");
            return;
        }

        setIsImageGenerating(true);
        setIsThinking(true);
        setError(null);

        try {
            const result = await generateImage({
                business_id: selectedBusinessId,
                prompt: imagePrompt || content.slice(0, 500),
                platform: selectedPlatform,
            });

            if (result.success && result.data) {
                setGeneratedImageUrl(result.data.image_url);
            } else {
                setError(result.error || "Image Synthesis failed.");
            }
        } catch (err) {
            setError("Visual engine disconnected.");
        } finally {
            setIsImageGenerating(false);
            setTimeout(() => setIsThinking(false), 1000);
        }
    };

    const handleAnalyzeImage = async () => {
        if (!selectedBusinessId || !generatedImageUrl) return;

        setIsThinking(true);
        try {
            const result = await analyzeImage({
                business_id: selectedBusinessId,
                image_url: generatedImageUrl,
                prompt: "Analyze this and suggest post captions."
            });

            if (result.success && result.data) {
                setImageAnalysis(result.data.analysis);
                if (result.data.suggestions && result.data.suggestions.length > 0) {
                    setContent(result.data.suggestions[0]);
                }
            } else {
                setError(result.error || "Vision Analysis failed.");
            }
        } catch (err) {
            setError("Vision sensor offline.");
        } finally {
            setIsThinking(false);
        }
    };

    const handleSynthesize = async () => {
        if (!selectedBusinessId || !ragContext || !ragQuestion) {
            setError("Synthesis requires business profile, document context, and a question.");
            return;
        }

        setIsRagSynthesizing(true);
        setIsThinking(true);
        setError(null);

        try {
            const result = await synthesizeKnowledge({
                business_id: selectedBusinessId,
                retrieved_documents: ragContext,
                user_question: ragQuestion
            });

            if (result.success && result.data) {
                // Update both local synthesis result and main editor
                setSynthesizedAnswer(result.data.answer);
                setContent(result.data.answer);
            } else {
                setError(result.error || "RAG Synthesis failed.");
            }
        } catch (err) {
            setError("RAG Engine disconnected.");
        } finally {
            setIsRagSynthesizing(false);
            setIsThinking(false);
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(`${content}\n\n${hashtags}`);
        const notification = document.createElement("div");
        notification.className = "fixed bottom-8 right-8 bg-zinc-900 text-white px-6 py-3 rounded-2xl shadow-premium z-50 animate-in slide-in-from-bottom-5";
        notification.innerHTML = "<div class='flex items-center gap-3'><div class='h-2 w-2 rounded-full bg-emerald-500 animate-pulse'></div><span class='text-xs font-black uppercase tracking-widest'>Intelligence Copied</span></div>";
        document.body.appendChild(notification);
        setTimeout(() => {
            notification.classList.add("animate-out", "fade-out", "duration-500");
            setTimeout(() => document.body.removeChild(notification), 500);
        }, 2500);
    };

    const handleExport = () => {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const filename = `technions-intelligence-${timestamp}.txt`;
        const text = `TECHNIONS INTELLIGENCE HUB - CAMPAIGN EXPORT\n\n` +
            `==========================================\n` +
            `DATE: ${new Date().toLocaleString()}\n` +
            `PLATFORM: ${selectedPlatform}\n` +
            `AUDIENCE: Strategic High-Level Decision Makers\n` +
            `==========================================\n\n` +
            `[CAMPAIGN CONTENT]\n\n${content}\n\n` +
            `[STRATEGIC IDENTIFIERS]\n\n${hashtags}\n\n` +
            `[GROUNDED METADATA]\n` +
            `Neural Engine: GPT-4 Enterprise\n` +
            `RAG Status: Optimized\n` +
            `==========================================\n` +
            `© 2026 Technions Content Studio. All rights reserved.`;

        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const currentBusiness = businesses?.find(b => b.id === selectedBusinessId) || (businesses && businesses.length > 0 ? businesses[0] : null);

    return (
        <div className="space-y-8 animate-fade-in pb-20">
            <div className="flex items-center justify-between">
                <div className="flex items-baseline gap-3">
                    <h1 className="text-3xl font-bold tracking-tight">AI Content Studio</h1>
                    <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-600">
                        <CheckCircle className="h-3 w-3" /> GPT-4 Enterprise
                    </span>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" className="rounded-xl border-border shadow-soft group hover:border-indigo-500/50 transition-all" onClick={handleExport}>
                        <Download className="mr-2 h-4 w-4 text-muted-foreground group-hover:text-indigo-600 transition-colors" />
                        <span className="group-hover:text-indigo-600 transition-colors">Export Intelligence</span>
                    </Button>
                    <Button
                        className="rounded-xl px-6 bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/20"
                        onClick={handleSavePost}
                        disabled={isSaving}
                    >
                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        {isSaving ? "Saving..." : "Save Post"}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                <div className="xl:col-span-3 space-y-6">
                    <Card className="min-h-[650px] flex flex-col border-none shadow-soft-xl bg-white dark:bg-zinc-900/60 backdrop-blur-xl relative overflow-hidden rounded-[2rem]">
                        {(isGenerating || isThinking) && (
                            <div className="absolute inset-0 bg-white/60 dark:bg-black/60 backdrop-blur-md z-50 flex items-center justify-center transition-all duration-500">
                                <div className="flex flex-col items-center gap-4">
                                    <div className="relative">
                                        <Loader2 className="h-14 w-14 animate-spin text-indigo-600" />
                                        <Sparkles className="h-6 w-6 text-purple-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                                    </div>
                                    <div className="text-center">
                                        <p className="font-bold text-xl bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">AI is Synthesizing Content...</p>
                                        <p className="text-sm text-muted-foreground mt-1">Applying strategic hooks and tone profile</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-100 dark:border-zinc-800 px-8 py-6">
                            <div className="flex items-center gap-8">
                                <div className="flex items-center gap-2 group cursor-pointer" onClick={() => (window.location.href = "/onboarding")}>
                                    <div className="h-8 w-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600">
                                        <Globe2 className="h-4 w-4" />
                                    </div>
                                    <span className="text-sm font-bold">{language}</span>
                                    <ChevronDown className="h-3 w-3 text-muted-foreground group-hover:translate-y-0.5 transition-transform" />
                                </div>
                                <div className="flex items-center gap-2 group cursor-pointer" onClick={() => (window.location.href = "/onboarding")}>
                                    <div className="h-8 w-8 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600">
                                        <Hash className="h-4 w-4" />
                                    </div>
                                    <span className="text-sm font-bold truncate max-w-[150px]">
                                        {currentBusiness?.name || (businessesLoading ? "Loading Brands..." : "Global Brand")}
                                    </span>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-2 group cursor-pointer relative">
                                    <select
                                        value={selectedPlatform}
                                        onChange={(e) => setSelectedPlatform(e.target.value as Platform)}
                                        className="appearance-none bg-transparent border-none text-sm font-bold focus:outline-none pr-8 cursor-pointer"
                                    >
                                        {Object.values(Platform).map(p => (
                                            <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                                        ))}
                                    </select>
                                    <ChevronDown className="h-3 w-3 text-muted-foreground absolute right-0 pointer-events-none group-hover:translate-y-0.5 transition-transform" />
                                </div>
                                <div className="h-4 w-[1px] bg-zinc-200 dark:bg-zinc-700" />
                                <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest bg-muted px-2 py-1 rounded">
                                    Strategic Tone: <span className="text-indigo-600 underline cursor-pointer hover:text-indigo-700" onClick={handleRewrite}>{tone}</span>
                                </div>
                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-zinc-100"><Maximize2 className="h-4 w-4" /></Button>
                            </div>
                        </CardHeader>

                        <CardContent className="flex-1 flex flex-col p-0">
                            {/* GPT-style Modality Tabs */}
                            <div className="flex gap-1 p-2 bg-zinc-50 dark:bg-zinc-900 mx-8 mt-6 rounded-2xl w-fit border border-zinc-100 dark:border-zinc-800">
                                <button
                                    onClick={() => setActiveModality("text")}
                                    className={cn(
                                        "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all",
                                        activeModality === "text" ? "bg-white dark:bg-zinc-800 shadow-sm text-indigo-600" : "text-muted-foreground hover:bg-zinc-100 dark:hover:bg-zinc-800/50"
                                    )}
                                >
                                    <Globe2 className="h-3.5 w-3.5" /> Text
                                </button>
                                <button
                                    onClick={() => setActiveModality("image")}
                                    className={cn(
                                        "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all",
                                        activeModality === "image" ? "bg-white dark:bg-zinc-800 shadow-sm text-indigo-600" : "text-muted-foreground hover:bg-zinc-100 dark:hover:bg-zinc-800/50"
                                    )}
                                >
                                    <ImageIcon className="h-3.5 w-3.5" /> Vision Node
                                </button>
                                <button
                                    onClick={() => setActiveModality("file")}
                                    className={cn(
                                        "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all",
                                        activeModality === "file" ? "bg-white dark:bg-zinc-800 shadow-sm text-indigo-600" : "text-muted-foreground hover:bg-zinc-100 dark:hover:bg-zinc-800/50"
                                    )}
                                >
                                    <Save className="h-3.5 w-3.5" /> Document RAG
                                </button>
                            </div>

                            <div className="flex-1 px-8 py-4 relative group">
                                {activeModality === "text" && (
                                    <textarea
                                        value={content}
                                        onChange={(e) => setContent(e.target.value)}
                                        className="w-full h-full min-h-[350px] bg-transparent resize-none text-2xl leading-[1.6] focus:outline-none placeholder:text-muted-foreground/30 font-medium tracking-tight selection:bg-indigo-100 dark:selection:bg-indigo-900/50"
                                        placeholder="Enter your campaign context or start writing..."
                                    />
                                )}
                                {activeModality === "image" && (
                                    <div className="flex-1 min-h-[350px] flex flex-col items-center justify-center animate-in zoom-in-95 duration-300">
                                        {generatedImageUrl ? (
                                            <div className="w-full h-full flex flex-col items-center">
                                                <div className="relative group/img overflow-hidden rounded-[2.5rem] border-4 border-white shadow-2xl max-w-md mx-auto">
                                                    <img
                                                        src={generatedImageUrl}
                                                        alt="AI Generated"
                                                        className="w-full h-auto object-cover transition-transform duration-700 group-hover/img:scale-110"
                                                    />
                                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center gap-4 backdrop-blur-sm">
                                                        <Button size="sm" variant="secondary" className="rounded-full px-6 font-bold" onClick={() => setGeneratedImageUrl(null)}>Discard</Button>
                                                        <Button size="sm" className="rounded-full bg-indigo-600 text-white hover:bg-indigo-700 px-6 font-bold" onClick={handleAnalyzeImage}>Analyze Vision</Button>
                                                    </div>
                                                </div>
                                                <Button
                                                    variant="ghost"
                                                    className="mt-6 text-indigo-600 font-bold gap-2 hover:bg-indigo-50 rounded-full px-6"
                                                    onClick={handleGenerateImage}
                                                >
                                                    <RotateCcw className="h-4 w-4" /> Synthesize Variation
                                                </Button>
                                            </div>
                                        ) : (
                                            <div className="w-full h-[400px] border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] flex flex-col items-center justify-center bg-zinc-50/50 dark:bg-zinc-900/30 group-hover:border-indigo-500/50 transition-all duration-500">
                                                <div className="h-20 w-20 rounded-full bg-white dark:bg-zinc-800 shadow-soft flex items-center justify-center text-indigo-600 mb-6 animate-pulse">
                                                    <ImageIcon className="h-10 w-10" />
                                                </div>
                                                <h3 className="font-black text-2xl tracking-tighter mb-2">Visual Synthesis Engine</h3>
                                                <p className="text-sm text-muted-foreground mb-6 max-w-xs text-center leading-relaxed">Transform your neural concepts into high-fidelity visual marketing assets.</p>

                                                <div className="w-full max-w-md px-8 mb-8">
                                                    <textarea
                                                        value={imagePrompt}
                                                        onChange={(e) => setImagePrompt(e.target.value)}
                                                        className="w-full p-4 rounded-2xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-medium resize-none h-24 shadow-inner"
                                                        placeholder="Describe the image you want to generate... (e.g., 'A futuristic office with robots and neon lights')"
                                                    />
                                                </div>

                                                <div className="flex gap-4">
                                                    <Button
                                                        variant="outline"
                                                        className="rounded-2xl border-indigo-200 text-indigo-600 hover:bg-indigo-50 transition-all px-8 h-12 font-bold shadow-sm"
                                                    >
                                                        <Upload className="mr-2 h-4 w-4" /> Upload Asset
                                                    </Button>
                                                    <Button
                                                        className="rounded-2xl bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-500/20 px-10 h-12 font-bold transition-transform active:scale-95"
                                                        onClick={handleGenerateImage}
                                                        disabled={isImageGenerating || (!imagePrompt && !content)}
                                                    >
                                                        {isImageGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                                                        Generate Assets
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                        {imageAnalysis && (
                                            <div className="mt-8 p-8 bg-indigo-50/50 dark:bg-zinc-900/50 border border-indigo-100 dark:border-zinc-800 rounded-[2rem] w-full animate-in slide-in-from-bottom-4 duration-500">
                                                <div className="flex items-center gap-2 mb-4 text-indigo-600">
                                                    <Sparkles className="h-5 w-5 fill-current" />
                                                    <span className="text-xs font-black uppercase tracking-[0.2em]">Neural Vision Analysis</span>
                                                </div>
                                                <p className="text-md leading-relaxed text-zinc-700 dark:text-zinc-300 font-medium italic">"{imageAnalysis}"</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {activeModality === "file" && (
                                    <div className="flex-1 min-h-[450px] border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] flex flex-col p-8 bg-zinc-50/50 dark:bg-zinc-900/30 group/rag transition-all duration-500">
                                        <div className="flex items-center gap-4 mb-8">
                                            <div className="h-14 w-14 rounded-2xl bg-white dark:bg-zinc-800 shadow-soft flex items-center justify-center text-emerald-600 transition-transform group-hover/rag:rotate-3">
                                                <Save className="h-7 w-7" />
                                            </div>
                                            <div>
                                                <h3 className="font-black text-2xl tracking-tighter">Neural RAG Intelligence</h3>
                                                <p className="text-sm text-muted-foreground">Synthesize grounded content from your brand lore.</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 mb-8">
                                            <div className="flex flex-col">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-2">
                                                    <Upload className="h-3 w-3" /> Proprietary Context
                                                </label>
                                                <textarea
                                                    value={ragContext}
                                                    onChange={(e) => setRagContext(e.target.value)}
                                                    className="flex-1 w-full p-4 rounded-3xl bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-medium resize-none shadow-sm transition-all"
                                                    placeholder="Paste the document text or brand data to synthesize from..."
                                                />
                                            </div>
                                            <div className="flex flex-col">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-2">
                                                    <Sparkles className="h-3 w-3" /> Intelligence Query
                                                </label>
                                                <textarea
                                                    value={ragQuestion}
                                                    onChange={(e) => setRagQuestion(e.target.value)}
                                                    className="flex-1 w-full p-4 rounded-3xl bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-medium resize-none shadow-sm transition-all"
                                                    placeholder="Ask a specific question about the context above..."
                                                />
                                            </div>
                                        </div>

                                        <Button
                                            className="rounded-2xl bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-500/20 h-16 w-full font-black uppercase tracking-tighter text-lg transition-all active:scale-[0.98]"
                                            onClick={handleSynthesize}
                                            disabled={isRagSynthesizing || !ragContext || !ragQuestion}
                                        >
                                            {isRagSynthesizing ? <Loader2 className="mr-3 h-6 w-6 animate-spin" /> : <Sparkles className="mr-3 h-6 w-6 fill-current" />}
                                            {isRagSynthesizing ? "Synthesizing..." : "Ingest & Synthesize Intelligence"}
                                        </Button>

                                        {synthesizedAnswer && (
                                            <div className="mt-8 p-8 bg-emerald-50/50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/50 rounded-[2rem] w-full animate-in slide-in-from-bottom-4 duration-500">
                                                <div className="flex items-center justify-between mb-6">
                                                    <div className="flex items-center gap-2 text-emerald-600">
                                                        <CheckCircle className="h-5 w-5" />
                                                        <span className="text-xs font-black uppercase tracking-[0.2em]">Knowledge Synthesized</span>
                                                    </div>
                                                    <Button variant="ghost" size="sm" className="text-[10px] uppercase font-black tracking-widest text-emerald-600 hover:bg-emerald-100/50" onClick={() => setActiveModality("text")}>
                                                        Open in Editor <ChevronDown className="ml-1 h-3 w-3 -rotate-90" />
                                                    </Button>
                                                </div>
                                                <div className="prose prose-sm dark:prose-invert max-w-none">
                                                    <p className="text-zinc-700 dark:text-zinc-300 font-medium leading-[1.8] whitespace-pre-wrap">
                                                        {synthesizedAnswer}
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="px-8 pb-8 pt-4">
                                <div className="flex items-center gap-3 p-5 bg-zinc-50 dark:bg-zinc-900/80 rounded-[1.5rem] border border-zinc-100 dark:border-zinc-800 transition-all hover:ring-2 hover:ring-indigo-500/20">
                                    <Hash className="h-5 w-5 text-indigo-600 shrink-0" />
                                    <input
                                        value={hashtags}
                                        onChange={(e) => setHashtags(e.target.value)}
                                        className="w-full bg-transparent text-sm font-bold text-indigo-600 focus:outline-none placeholder:text-indigo-400/50 tracking-tight"
                                        placeholder="Add strategic identifiers..."
                                    />
                                </div>
                            </div>

                            <div className="border-t border-zinc-100 dark:border-zinc-800 p-8 bg-zinc-50/30 dark:bg-zinc-900/20 flex items-center justify-between">
                                <div className="flex items-center gap-6">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black text-muted-foreground/50 uppercase tracking-[0.2em]">Neural Payload</span>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className={cn("text-xs font-black", content.length > 500 ? "text-red-500" : "text-zinc-500")}>{content.length} / 2200</span>
                                            <div className="h-1 w-1 rounded-full bg-zinc-300" />
                                            <span className="text-xs font-black text-zinc-500">{content.trim().split(/\s+/).length} Tokens</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <Button
                                        variant="outline"
                                        className="rounded-2xl px-8 h-12 font-black uppercase tracking-tighter border-zinc-200 hover:bg-white dark:hover:bg-zinc-800 shadow-soft transition-transform active:scale-95"
                                        onClick={handleRewrite}
                                        disabled={isGenerating || isThinking}
                                    >
                                        <RotateCcw className="mr-2 h-4 w-4" /> Strategic Tweak
                                    </Button>
                                    <Button
                                        className="rounded-2xl px-12 h-12 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 font-black uppercase tracking-tighter shadow-2xl shadow-zinc-900/20 transition-all hover:scale-[1.02] active:scale-95 disabled:scale-100"
                                        onClick={handleRegenerate}
                                        disabled={isGenerating || isThinking}
                                    >
                                        <Sparkles className="mr-2 h-5 w-5 fill-current" /> Synthesize with AI
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {error && (
                        <div className="mx-8 mt-4 p-5 bg-red-500/10 text-red-600 text-sm font-black border border-red-500/20 rounded-[1.5rem] flex items-center gap-4 animate-in slide-in-from-top-2 duration-300">
                            <div className="h-10 w-10 shrink-0 rounded-full bg-red-500/20 flex items-center justify-center">
                                <AlertCircle className="h-5 w-5" />
                            </div>
                            <div className="flex-1">
                                <p className="uppercase tracking-widest text-[10px] opacity-60 mb-1">System Alert Protocol</p>
                                {error}
                            </div>
                            <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-500/10 rounded-xl" onClick={() => setError(null)}>Dismiss</Button>
                        </div>
                    )}
                </div>

                <div className="space-y-6">
                    <Card className="border-none bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 text-white shadow-soft-xl rounded-[2rem] overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-8 opacity-10">
                            <Sparkles className="h-32 w-32" />
                        </div>
                        <CardHeader className="pb-2 relative z-10">
                            <CardTitle className="text-xs flex items-center gap-2 font-black uppercase tracking-[0.3em] opacity-80">
                                <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                                Intelligence Hub
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-8 relative z-10">
                            <div className="pt-2">
                                <div className="flex justify-between items-end mb-3">
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60 text-indigo-50">Precision Index</p>
                                    <p className="text-2xl font-black">{isThinking ? "SYNT..." : "94.2%"}</p>
                                </div>
                                <div className="h-2.5 w-full bg-white/10 rounded-full overflow-hidden backdrop-blur-md border border-white/5">
                                    <div className="h-full bg-gradient-to-r from-emerald-400 to-indigo-300 rounded-full transition-all duration-1500 ease-out" style={{ width: isThinking ? '45%' : '94.2%' }} />
                                </div>
                                <p className="text-[10px] font-bold mt-4 italic text-indigo-100 flex items-center gap-2">
                                    <Sparkles className="h-3 w-3" />
                                    {isThinking ? "Weighting neural tensors..." : "Optimized for maximum psychological ROI."}
                                </p>
                            </div>

                            <div className="space-y-4 pt-2">
                                {[
                                    { label: "Viral Probability", val: "High", color: "bg-emerald-400" },
                                    { label: "Sentiment", val: "Elite", color: "bg-blue-400" },
                                    { label: "Readability", val: "Native", color: "bg-purple-400" }
                                ].map((tip, i) => (
                                    <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 transition-all hover:bg-white/10 group cursor-default">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-white/50 group-hover:text-white/80 transition-colors">{tip.label}</p>
                                        <div className="flex items-center gap-3">
                                            <div className={cn("h-2 w-2 rounded-full", tip.color)} />
                                            <p className="text-xs font-black tracking-tight">{tip.val}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-soft-lg rounded-[2rem] border-zinc-100 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/40 text-center">Operational Toolkit</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-4">
                            <Button variant="outline" size="sm" className="rounded-2xl h-16 uppercase tracking-tighter font-black flex flex-col gap-1 py-2 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-all active:scale-95 group" onClick={handleCopy}>
                                <Copy className="h-5 w-5 text-indigo-600 group-hover:scale-110 transition-transform" /> Copy
                            </Button>
                            <Button variant="outline" size="sm" className="rounded-2xl h-16 uppercase tracking-tighter font-black flex flex-col gap-1 py-2 hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 transition-all active:scale-95 group">
                                <Share2 className="h-5 w-5 text-emerald-600 group-hover:scale-110 transition-transform" /> Deploy
                            </Button>
                            <Button variant="outline" size="sm" className="rounded-2xl h-16 uppercase tracking-tighter font-black flex flex-col gap-1 py-2 text-red-500 hover:text-red-700 hover:bg-red-50 hover:border-red-200 transition-all active:scale-95 group" onClick={() => setContent("")}>
                                <Trash2 className="h-5 w-5 group-hover:scale-110 transition-transform" /> Purge
                            </Button>
                            <Button variant="outline" size="sm" className="rounded-2xl h-16 uppercase tracking-tighter font-black flex flex-col gap-1 py-2 hover:bg-purple-50 hover:text-purple-600 hover:border-purple-200 transition-all active:scale-95 group" onClick={handleSavePost}>
                                <Save className="h-5 w-5 text-purple-600 group-hover:scale-110 transition-transform" /> Draft
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div >
    );
}
