"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronRight, ChevronLeft } from "lucide-react";
import { Button } from "./Button";
import { Card } from "./Card";
import { cn } from "@/lib/utils";
import { businessAPI } from "@/lib/api";
import { BusinessCategory } from "@/lib/types";

const steps = [
    "Business Name",
    "Industry",
    "Target Audience",
    "Brand Tone",
    "Social Platforms",
    "Review",
];

export function MultiStepForm() {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    // Form data
    const [formData, setFormData] = useState({
        name: "",
        category: "" as BusinessCategory | "",
        targetAudience: "",
        brandVoice: "",
        description: "",
        platforms: [] as string[]
    });

    const next = () => {
        setError(null);
        setCurrentStep((s) => Math.min(s + 1, steps.length - 1));
    };
    const prev = () => {
        setError(null);
        setCurrentStep((s) => Math.max(s - 1, 0));
    };

    const handleSubmit = async () => {
        if (!formData.name || !formData.category) {
            setError("Please fill in all required fields");
            return;
        }

        setIsSubmitting(true);
        setError(null);

        try {
            const result = await businessAPI.create({
                name: formData.name,
                category: formData.category as BusinessCategory,
                description: formData.description || undefined,
                brand_voice: formData.brandVoice || undefined,
                target_audience: formData.targetAudience || undefined,
            });

            if (result) {
                // Success! Redirect to dashboard
                router.push('/dashboard');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create business');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="mx-auto max-w-2xl w-full">
            {/* Progress Indicators */}
            <div className="mb-10 flex items-center justify-between px-4">
                {steps.map((step, idx) => (
                    <div key={step} className="flex items-center">
                        <div
                            className={cn(
                                "flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all duration-300",
                                currentStep >= idx
                                    ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20"
                                    : "border-muted text-muted-foreground"
                            )}
                        >
                            {currentStep > idx ? (
                                <Check className="h-5 w-5" />
                            ) : (
                                <span className="text-sm font-semibold">{idx + 1}</span>
                            )}
                        </div>
                        {idx !== steps.length - 1 && (
                            <div
                                className={cn(
                                    "mx-2 h-0.5 w-4 rounded-full transition-all duration-300 md:w-10",
                                    currentStep > idx ? "bg-primary" : "bg-muted"
                                )}
                            />
                        )}
                    </div>
                ))}
            </div>

            <Card className="p-10">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentStep}
                        initial={{ opacity: 0, scale: 0.98, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98, y: -10 }}
                        transition={{ duration: 0.3 }}
                    >
                        <div className="mb-8">
                            <h2 className="text-2xl font-bold tracking-tight">
                                {steps[currentStep]}
                            </h2>
                            <p className="text-muted-foreground mt-1">
                                Step {currentStep + 1} of {steps.length}: Let's optimize your brand.
                            </p>
                        </div>

                        <div className="space-y-6">
                            {error && (
                                <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">
                                    {error}
                                </div>
                            )}
                            
                            {currentStep === 0 && (
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">What is your business name?</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Acme Studio"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full h-12 rounded-xl border border-border bg-muted/20 px-4 focus:outline-none focus:ring-2 focus:ring-primary/20"
                                    />
                                </div>
                            )}
                            {currentStep === 1 && (
                                <div className="grid grid-cols-2 gap-4">
                                    {[
                                        { label: "Restaurant", value: BusinessCategory.RESTAURANT },
                                        { label: "Retail", value: BusinessCategory.RETAIL },
                                        { label: "Services", value: BusinessCategory.SERVICES },
                                        { label: "Technology", value: BusinessCategory.TECHNOLOGY },
                                        { label: "Healthcare", value: BusinessCategory.HEALTHCARE },
                                        { label: "Education", value: BusinessCategory.EDUCATION },
                                        { label: "Real Estate", value: BusinessCategory.REAL_ESTATE },
                                        { label: "Other", value: BusinessCategory.OTHER }
                                    ].map((item) => (
                                        <button
                                            key={item.value}
                                            onClick={() => setFormData({ ...formData, category: item.value })}
                                            className={cn(
                                                "group p-4 rounded-2xl border bg-muted/10 hover:border-primary/50 hover:bg-primary/5 transition-all outline-none",
                                                formData.category === item.value && "border-primary bg-primary/10"
                                            )}
                                        >
                                            <span className={cn(
                                                "text-sm font-medium text-muted-foreground group-hover:text-primary",
                                                formData.category === item.value && "text-primary"
                                            )}>{item.label}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                            {currentStep === 2 && (
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Who is your target audience?</label>
                                    <textarea
                                        placeholder="e.g. Young professionals aged 25-40 interested in tech"
                                        value={formData.targetAudience}
                                        onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                                        className="w-full h-32 rounded-xl border border-border bg-muted/20 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                                    />
                                </div>
                            )}
                            {currentStep === 3 && (
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">What's your brand voice?</label>
                                    <textarea
                                        placeholder="e.g. Friendly, professional, and innovative"
                                        value={formData.brandVoice}
                                        onChange={(e) => setFormData({ ...formData, brandVoice: e.target.value })}
                                        className="w-full h-32 rounded-xl border border-border bg-muted/20 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                                    />
                                </div>
                            )}
                            {currentStep === 4 && (
                                <div className="space-y-4">
                                    <label className="text-sm font-medium">Select your social platforms</label>
                                    <div className="grid grid-cols-2 gap-4">
                                        {["Instagram", "Facebook", "Twitter", "LinkedIn", "TikTok"].map((platform) => (
                                            <button
                                                key={platform}
                                                onClick={() => {
                                                    const platforms = formData.platforms.includes(platform)
                                                        ? formData.platforms.filter(p => p !== platform)
                                                        : [...formData.platforms, platform];
                                                    setFormData({ ...formData, platforms });
                                                }}
                                                className={cn(
                                                    "group p-4 rounded-2xl border bg-muted/10 hover:border-primary/50 hover:bg-primary/5 transition-all outline-none",
                                                    formData.platforms.includes(platform) && "border-primary bg-primary/10"
                                                )}
                                            >
                                                <span className={cn(
                                                    "text-sm font-medium text-muted-foreground group-hover:text-primary",
                                                    formData.platforms.includes(platform) && "text-primary"
                                                )}>{platform}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {currentStep === 5 && (
                                <div className="space-y-6 py-4">
                                    <div className="space-y-4">
                                        <div className="p-4 rounded-xl bg-muted/20 border">
                                            <p className="text-xs font-semibold text-muted-foreground mb-1">Business Name</p>
                                            <p className="font-medium">{formData.name || "Not provided"}</p>
                                        </div>
                                        <div className="p-4 rounded-xl bg-muted/20 border">
                                            <p className="text-xs font-semibold text-muted-foreground mb-1">Industry</p>
                                            <p className="font-medium">{formData.category || "Not selected"}</p>
                                        </div>
                                        <div className="p-4 rounded-xl bg-muted/20 border">
                                            <p className="text-xs font-semibold text-muted-foreground mb-1">Target Audience</p>
                                            <p className="font-medium">{formData.targetAudience || "Not provided"}</p>
                                        </div>
                                        <div className="p-4 rounded-xl bg-muted/20 border">
                                            <p className="text-xs font-semibold text-muted-foreground mb-1">Brand Voice</p>
                                            <p className="font-medium">{formData.brandVoice || "Not provided"}</p>
                                        </div>
                                        <div className="p-4 rounded-xl bg-muted/20 border">
                                            <p className="text-xs font-semibold text-muted-foreground mb-1">Platforms</p>
                                            <p className="font-medium">{formData.platforms.join(", ") || "None selected"}</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="mt-12 flex justify-between gap-4">
                            <Button
                                variant="outline"
                                onClick={prev}
                                disabled={isSubmitting}
                                className={cn(currentStep === 0 && "invisible")}
                            >
                                <ChevronLeft className="mr-2 h-4 w-4" /> Back
                            </Button>
                            <Button 
                                onClick={currentStep === steps.length - 1 ? handleSubmit : next}
                                disabled={isSubmitting}
                                className="px-10"
                            >
                                {isSubmitting ? "Creating..." : currentStep === steps.length - 1 ? "Create Business" : "Continue"}
                                {currentStep !== steps.length - 1 && <ChevronRight className="ml-2 h-4 w-4" />}
                            </Button>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </Card>
        </div>
    );
}
