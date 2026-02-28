'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MultiStepForm } from "@/components/MultiStepForm";
import { useFirebaseAuth } from '@/lib/hooks/useFirebaseAuth';

export default function OnboardingPage() {
    const router = useRouter();
    const { user, isLoading } = useFirebaseAuth();

    useEffect(() => {
        // Check if user is logged in with Firebase
        if (!isLoading && !user) {
            router.push('/login');
        }
    }, [user, isLoading, router]);

    return (
        <div className="flex flex-col items-center justify-center py-10 fade-in">
            <div className="mb-12 text-center max-w-xl mx-auto space-y-3">
                <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl gradient-text">
                    Personalize your experience.
                </h1>
                <p className="text-muted-foreground text-lg">
                    Complete your brand profile in 6 simple steps. This allows our AI to generate high-converting content tailored to your voice.
                </p>
            </div>
            <MultiStepForm />
        </div>
    );
}
