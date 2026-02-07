"use client";

import { useEffect, useState } from "react";
import { Zap, Trophy, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface MomentumTrackerProps {
    completedCount?: number;
    className?: string;
}

/**
 * Momentum Tracker Component
 * Displays user's current task completion streak
 * Celebrates milestones and encourages continued progress
 */
export function MomentumTracker({ completedCount = 0, className }: MomentumTrackerProps) {
    const [showCelebration, setShowCelebration] = useState(false);

    useEffect(() => {
        // Trigger celebration on milestones
        if (completedCount > 0 && [3, 5, 10, 20].includes(completedCount)) {
            setShowCelebration(true);
            setTimeout(() => setShowCelebration(false), 3000);
        }
    }, [completedCount]);

    if (completedCount === 0) return null;

    const getMomentumLevel = () => {
        if (completedCount >= 10) return { level: "On Fire", icon: Flame, color: "text-orange-500" };
        if (completedCount >= 5) return { level: "Strong", icon: Trophy, color: "text-yellow-500" };
        if (completedCount >= 3) return { level: "Building", icon: Zap, color: "text-blue-500" };
        return { level: "Started", icon: Zap, color: "text-gray-500" };
    };

    const { level, icon: Icon, color } = getMomentumLevel();

    return (
        <div className={cn("relative", className)}>
            <div className="flex items-center gap-2 px-3 md:px-4 py-1.5 md:py-2 bg-secondary/50 rounded-full border border-border/50">
                <Icon className={cn("h-3 w-3 md:h-4 md:w-4", color)} />
                <div className="flex flex-col">
                    <span className="text-[10px] md:text-xs font-bold text-foreground">{level} Momentum</span>
                    <span className="text-[8px] md:text-[10px] text-muted-foreground">{completedCount} tasks today</span>
                </div>
            </div>

            {showCelebration && (
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 animate-in zoom-in duration-300">
                    <div className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap shadow-lg">
                        🎉 {completedCount} tasks! Keep going!
                    </div>
                </div>
            )}
        </div>
    );
}
