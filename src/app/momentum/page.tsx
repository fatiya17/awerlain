"use client";

import { useEffect, useState } from "react";
import { MomentumTracker } from "@/components/MomentumTracker";
import { Timer, Zap, Trophy, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getMomentumStats } from "@/actions/reflectionActions";
import { getTopTask } from "@/actions/taskActions";
import { useRouter } from "next/navigation";

export default function MomentumPage() {
    const router = useRouter();
    const [stats, setStats] = useState({
        completedCount: 0,
        focusMinutes: 0,
        productivityPercentile: 0
    });
    const [loading, setLoading] = useState(true);
    const [startingSprint, setStartingSprint] = useState(false);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const data = await getMomentumStats();
            setStats(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleStartSprint = async () => {
        setStartingSprint(true);
        try {
            // Find top task to sprint on
            const topTask = await getTopTask();
            if (topTask) {
                // Redirect to tasks page where 2-minute starter lives
                // ideally we passed a query param to auto-open the starter, but for now simple redirect
                router.push("/tasks");
            } else {
                router.push("/capture"); // No tasks? Go capture one.
            }
        } catch (e) {
            console.error(e);
            setStartingSprint(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto pt-16 pb-24 px-6 space-y-10 animate-in fade-in duration-700">
            {/* Header */}
            <div className="text-center space-y-3">
                <div className="inline-flex items-center justify-center p-4 bg-secondary/50 rounded-full mb-2 backdrop-blur-sm border border-border/50">
                    <Timer className="h-8 w-8 text-primary" />
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Momentum</h1>
                <p className="text-base text-muted-foreground font-light max-w-sm mx-auto">
                    Inertia is the enemy. 2 minutes is all you need.
                </p>
            </div>

            {/* Tracker Hero - Premium Card (Horizontal) */}
            <div className="bg-card border border-border/50 rounded-[2rem] p-8 flex flex-row items-center justify-center gap-10 shadow-sm relative overflow-hidden group hover:shadow-md transition-all duration-500">
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent opacity-50" />

                {/* Visual Ring */}
                <div className="p-1 rounded-full border-2 border-primary/10 shadow-[0_0_15px_rgba(0,0,0,0.05)]">
                    <div className="p-4 rounded-full bg-secondary/30 backdrop-blur-sm">
                        <MomentumTracker completedCount={stats.completedCount} />
                    </div>
                </div>

                <div className="text-left space-y-2">
                    <h2 className="text-6xl font-bold text-foreground tracking-tighter">
                        {stats.completedCount}
                    </h2>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-[0.2em]">Tasks Done</p>
                </div>
            </div>

            {/* Grid Stats - Improved Spacing */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-secondary/20 rounded-3xl p-6 flex flex-col justify-between h-36 border border-transparent hover:border-border/50 transition-all hover:bg-secondary/30">
                    <Zap className="h-6 w-6 text-yellow-600/80" />
                    <div>
                        <span className="block text-2xl font-bold text-foreground tracking-tight">
                            {Math.floor(stats.focusMinutes / 60)}h {stats.focusMinutes % 60}m
                        </span>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Focus Time</span>
                    </div>
                </div>
                <div className="bg-secondary/20 rounded-3xl p-6 flex flex-col justify-between h-36 border border-transparent hover:border-border/50 transition-all hover:bg-secondary/30">
                    <Trophy className="h-6 w-6 text-purple-600/80" />
                    <div>
                        <span className="block text-2xl font-bold text-foreground tracking-tight">
                            {stats.productivityPercentile} pts
                        </span>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Daily Score</span>
                    </div>
                </div>
            </div>

            {/* Action Area - Better Sticky Positioning & Blur */}
            <div className="fixed bottom-0 inset-x-0 p-6 pb-8 bg-gradient-to-t from-background via-background/90 to-transparent z-10 backdrop-blur-[2px]">
                <div className="max-w-2xl mx-auto">
                    <Button
                        size="lg"
                        onClick={handleStartSprint}
                        disabled={startingSprint}
                        className="w-full rounded-2xl h-14 text-base font-semibold bg-primary text-primary-foreground shadow-xl shadow-primary/20 hover:scale-[1.01] hover:shadow-2xl transition-all active:scale-[0.99] ring-offset-background disabled:opacity-70"
                    >
                        {startingSprint ? (
                            <>Starting Sprint <Loader2 className="ml-2 h-4 w-4 animate-spin" /></>
                        ) : (
                            <>Start 2-Minute Sprint <ArrowRight className="ml-2 h-4 w-4 opacity-70" /></>
                        )}
                    </Button>
                </div>
            </div>

        </div>
    );
}
