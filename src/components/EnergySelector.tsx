"use client";

import { useState } from "react";
import Image from "next/image";
import { updateUserEnergy } from "@/actions/userActions";
import { cn } from "@/lib/utils";

export function EnergySelector({ compact = false, initialEnergy = 5, onChange }: { compact?: boolean, initialEnergy?: number, onChange?: (level: number) => void }) {
    const [energy, setEnergy] = useState(initialEnergy);
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState("");
    const [feedbackImage, setFeedbackImage] = useState("/assets/medium energy.png");

    const handleSetEnergy = async (level: number) => {
        // Set specific feedback message
        if (level <= 3) setFeedback("Time to recharge batteries... 🌱");
        else if (level >= 7) setFeedback("Let's crush it! 🔥");
        else setFeedback("Time to find flow... 🌊");

        setEnergy(level);
        setLoading(true);

        // Min wait time for UI perception (800ms)
        const minWait = new Promise(resolve => setTimeout(resolve, 830));
        await Promise.all([updateUserEnergy("demo", level), minWait]);

        if (onChange) onChange(level);

        setLoading(false);
    };

    // Energy levels with image assets
    const levels = [
        {
            val: 2,
            imageSrc: "/assets/low energy.png",
            label: "Low Energy",
            subtitle: "Light tasks only",
            color: "hover:bg-orange-50 dark:hover:bg-orange-950/20",
            activeColor: "bg-orange-100 dark:bg-orange-950/30 border-orange-300 dark:border-orange-800"
        },
        {
            val: 5,
            imageSrc: "/assets/medium energy.png",
            label: "Medium Energy",
            subtitle: "Balanced work",
            color: "hover:bg-blue-50 dark:hover:bg-blue-950/20",
            activeColor: "bg-blue-100 dark:bg-blue-950/30 border-blue-300 dark:border-blue-800"
        },
        {
            val: 8,
            imageSrc: "/assets/high energy.png",
            label: "High Energy",
            subtitle: "Deep work ready",
            color: "hover:bg-green-50 dark:hover:bg-green-950/20",
            activeColor: "bg-green-100 dark:bg-green-950/30 border-green-300 dark:border-green-800"
        },
    ];

    return (
        <div className={cn(
            "relative overflow-hidden rounded-3xl bg-primary border border-primary/20 shadow-xl shadow-primary/20 w-full max-w-xl mx-auto",
            compact ? "p-2" : "p-6"
        )}>
            {/* Decorative Background Icon */}
            <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                <Image
                    src="/assets/high energy.png"
                    width={100}
                    height={100}
                    alt="Background"
                    className="object-contain grayscale invert"
                />
            </div>

            <div className="relative z-10 space-y-4">
                {!compact && (
                    <p className="text-xs text-primary-foreground/80 text-center font-medium uppercase tracking-wider">How's your energy?</p>
                )}

                <div className="flex gap-2 md:gap-4 justify-between md:justify-center w-full">
                    {levels.map((l) => {
                        const isActive = (energy >= l.val - 1 && energy <= l.val + 1);

                        return (
                            <button
                                key={l.val}
                                onClick={() => handleSetEnergy(l.val)}
                                className={cn(
                                    "relative flex flex-col items-center gap-2 md:gap-3 rounded-2xl border-2 transition-all duration-300 group flex-1 min-w-0",
                                    compact ? "p-1.5 md:p-2" : "p-2 md:p-3",
                                    isActive
                                        ? "bg-primary-foreground text-primary border-primary-foreground shadow-lg scale-105"
                                        : "border-primary-foreground/20 bg-primary-foreground/10 hover:bg-primary-foreground/20 text-primary-foreground"
                                )}
                            >
                                <div className={cn(
                                    "relative transition-transform duration-500",
                                    compact ? "w-8 h-8 md:w-10 md:h-10" : "w-10 h-10 md:w-14 md:h-14",
                                    isActive ? "scale-110" : "opacity-80 group-hover:opacity-100 group-hover:scale-110"
                                )}>
                                    <Image
                                        src={l.imageSrc}
                                        alt={l.label}
                                        fill
                                        className="object-contain" // Keep original image colors
                                        sizes="(max-width: 768px) 33vw, 128px"
                                    />
                                </div>

                                {!compact && (
                                    <div className="text-center space-y-0.5 md:space-y-1 w-full">
                                        <span className={cn(
                                            "block text-[10px] md:text-sm font-bold transition-colors truncate w-full",
                                            isActive ? "text-primary" : "text-primary-foreground"
                                        )}>
                                            {l.label.split(" ")[0]}
                                        </span>
                                    </div>
                                )}

                                {isActive && (
                                    <div className="absolute -top-1 -right-1 w-2 h-2 md:w-3 md:h-3 bg-white rounded-full animate-ping" />
                                )}
                            </button>
                        )
                    })}
                </div>
            </div>
            {/* Loading Overlay - Fixed to Page */}
            {/* Tooltip Feedback Popup */}
            {loading && (
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 z-50 animate-in zoom-in slide-in-from-bottom-2 duration-300 pointer-events-none">
                    <div className="bg-primary text-primary-foreground px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap shadow-lg flex items-center gap-2 border border-primary-foreground/20">
                        <span>{feedback}</span>
                    </div>
                </div>
            )}
        </div>
    );
}
