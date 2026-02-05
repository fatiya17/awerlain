"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Check, ArrowRight, SquarePen, ScrollText, Wind, Battery, Zap, Brain, Compass, Activity, Wand2, Timer, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ActionStarter } from "@/components/ActionStarter";
import { EnergySelector } from "@/components/EnergySelector";
import { MomentumTracker } from "@/components/MomentumTracker";
import { ExecutionMode } from "@/components/ExecutionMode"; // Layer 6 Integration
import { getTopTask, completeTask, getRecentDrafts } from "@/actions/taskActions";
import { getTodayCompletedCount } from "@/actions/reflectionActions";

// Definisi tipe lokal agar tidak perlu import @prisma/client di komponen client
interface Task {
    id: string;
    title: string;
    description: string | null;
    priorityScore: number;
    effortScore: number;
    deadline: Date | null;
    status: string;
}

export function FocusCard() {
    const [complete, setComplete] = useState(false);
    const [task, setTask] = useState<Task | null>(null);
    const [loading, setLoading] = useState(true);
    const [completedCount, setCompletedCount] = useState(0);
    const [reasoning, setReasoning] = useState("Top Priority");
    const [recentDrafts, setRecentDrafts] = useState<Task[]>([]);
    const [isFocusMode, setIsFocusMode] = useState(false);

    useEffect(() => {
        loadTopTask();
        loadCompletedCount();
        loadRecentDrafts();
    }, []);

    const loadRecentDrafts = async () => {
        const drafts = await getRecentDrafts();
        setRecentDrafts(drafts as unknown as Task[]);
    };

    const loadCompletedCount = async () => {
        const count = await getTodayCompletedCount();
        setCompletedCount(count);
    };

    const loadTopTask = async () => {
        try {
            const result = await getTopTask();
            if (result && result.task) {
                setTask(result.task as unknown as Task);
                setReasoning(result.reasoning || "Top Priority");
            } else {
                setTask(null);
            }
        } catch (e) {
            console.error("Failed to load task", e);
        } finally {
            setLoading(false);
        }
    }

    const handleComplete = async () => {
        setComplete(true);
        if (task) {
            await completeTask(task.id);
            setTimeout(() => {
                setComplete(false);
                setTask(null);
                loadTopTask(); // Load task berikutnya
                loadCompletedCount(); // Update momentum
            }, 2000);
        }
    };

    // Tampilan Loading
    if (loading) {
        return (
            <div className="flex justify-center items-center h-[60vh] text-muted-foreground animate-pulse">
                Finding your focus...
            </div>
        );
    }

    // Tampilan Selesai (Animation)
    if (complete) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] animate-in zoom-in duration-500">
                <div className="bg-green-100 dark:bg-green-900/30 p-4 rounded-full mb-4">
                    <Check className="h-12 w-12 text-green-600 dark:text-green-400" />
                </div>
                <h2 className="text-2xl font-semibold text-foreground">All Clear!</h2>
                <p className="text-muted-foreground mt-2">Take a breath. You're doing great.</p>
            </div>
        );
    }

    // TAMPILAN DASHBOARD (Default / Feature Showcase)
    if (!isFocusMode || !task) {
        return (
            <div className="flex flex-col max-w-2xl mx-auto px-6 pt-6 pb-24 animate-in fade-in zoom-in duration-700 w-full h-full min-h-[80vh]">

                {/* Header Greeting */}
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-foreground tracking-tight">Adaptive Productivity</h2>
                        <p className="text-xs text-muted-foreground">Focus on what matters</p>
                    </div>
                </div>

                {/* 1. TOP HERO ACTIONS (CapCut-style Big Buttons) */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                    {/* Capture Button (Primary - Theme Adaptive) */}
                    <Link href="/capture" className="group relative overflow-hidden rounded-3xl bg-primary p-6 flex flex-col justify-between h-36 border border-primary/20 shadow-xl shadow-primary/20 hover:scale-[1.02] transition-transform">
                        <div className="absolute top-0 right-0 p-4 opacity-20">
                            <ScrollText className="w-14 h-14 md:w-20 md:h-20 text-primary-foreground" />
                        </div>
                        <div className="bg-primary-foreground/20 w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center backdrop-blur-sm">
                            <ScrollText className="text-primary-foreground w-4 h-4 md:w-6 md:h-6" />
                        </div>
                        <div>
                            <span className="block text-primary-foreground font-bold text-sm md:text-lg">Quick Capture</span>
                            <span className="text-primary-foreground/80 text-[10px] md:text-xs">Dump Ideas</span>
                        </div>
                    </Link>

                    {/* Focus Button (Secondary/Gradient) */}
                    <button
                        onClick={() => setIsFocusMode(true)}
                        className="group relative overflow-hidden rounded-3xl bg-secondary/80 p-6 flex flex-col justify-between h-36 border border-white/10 shadow-lg hover:bg-secondary transition-colors text-left"
                    >
                        <div className="absolute top-0 right-0 p-4 opacity-5">
                            <Zap className="w-14 h-14 md:w-20 md:h-20 text-foreground" />
                        </div>
                        <div className="bg-foreground/5 w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center backdrop-blur-sm">
                            <Zap className="text-foreground w-4 h-4 md:w-6 md:h-6" />
                        </div>
                        <div>
                            <span className="block text-foreground font-bold text-sm md:text-lg">Focus Mode</span>
                            <span className="text-muted-foreground text-[10px] md:text-xs">Start Flow</span>
                        </div>
                    </button>
                </div>

                {/* 2. RECENT ACTIVITY (Horizontal Scroll) */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-3 px-1">
                        <h3 className="text-sm font-semibold text-foreground">Recent Drafts</h3>
                        <ArrowRight className="w-4 h-4 text-muted-foreground opacity-50" />
                    </div>
                    <div className="grid grid-cols-3 gap-3 w-full md:flex md:gap-4">
                        {/* Real Drafts */}
                        {recentDrafts.map((draft) => (
                            <div
                                key={draft.id}
                                onClick={() => {
                                    setTask(draft);
                                    setIsFocusMode(true);
                                }}
                                className="w-full aspect-square md:w-24 md:h-24 bg-secondary/40 rounded-2xl border border-border/50 flex flex-col items-center justify-center gap-2 hover:bg-secondary/60 transition-colors cursor-pointer group"
                            >
                                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center group-hover:bg-background transition-colors shadow-sm">
                                    <SquarePen className="w-4 h-4 text-purple-600" />
                                </div>
                                <span className="text-[10px] font-medium text-muted-foreground text-center line-clamp-1 px-1 break-all">
                                    {draft.title}
                                </span>
                            </div>
                        ))}

                        {/* New Draft Button */}
                        <Link href="/capture" className="w-full aspect-square md:w-24 md:h-24 bg-dashed border-2 border-border/50 rounded-2xl flex flex-col items-center justify-center gap-2 opacity-60 hover:opacity-100 transition-opacity cursor-pointer hover:bg-muted/50">
                            <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                                <ScrollText className="w-3 h-3 text-muted-foreground" />
                            </div>
                            <span className="text-[10px] font-medium text-muted-foreground text-center line-clamp-1">New Draft</span>
                        </Link>
                    </div>
                </div>

                {/* 3. TOOLS GRID (Functional & Linked) */}
                <div>
                    <h3 className="text-sm font-semibold text-foreground mb-4 px-1">Deep Tools</h3>
                    <div className="grid grid-cols-3 md:grid-cols-4 gap-y-6 gap-x-4">
                        {/* Tool 1: Navigator -> /tasks */}
                        <Link href="/tasks" className="flex flex-col items-center gap-2 group cursor-pointer">
                            <div className="w-12 h-12 rounded-2xl bg-secondary/40 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                                <Compass className="w-6 h-6 text-foreground/80 group-hover:text-primary transition-colors" />
                            </div>
                            <span className="text-[10px] font-medium text-muted-foreground text-center">Navigator</span>
                        </Link>

                        {/* Tool 2: Energy -> /energy */}
                        <Link href="/energy" className="flex flex-col items-center gap-2 group cursor-pointer">
                            <div className="w-12 h-12 rounded-2xl bg-secondary/40 flex items-center justify-center group-hover:bg-yellow-500/10 transition-colors">
                                <Activity className="w-6 h-6 text-foreground/80 group-hover:text-yellow-600 transition-colors" />
                            </div>
                            <span className="text-[10px] font-medium text-muted-foreground text-center">Energy</span>
                        </Link>

                        {/* Tool 3: Breakdown -> /breakdown */}
                        <Link href="/breakdown" className="flex flex-col items-center gap-2 group cursor-pointer">
                            <div className="w-12 h-12 rounded-2xl bg-secondary/40 flex items-center justify-center group-hover:bg-pink-500/10 transition-colors">
                                <Wand2 className="w-6 h-6 text-foreground/80 group-hover:text-pink-600 transition-colors" />
                            </div>
                            <span className="text-[10px] font-medium text-muted-foreground text-center">Breakdown</span>
                        </Link>

                        {/* Tool 4: Momentum -> /momentum */}
                        <Link href="/momentum" className="flex flex-col items-center gap-2 group cursor-pointer">
                            <div className="w-12 h-12 rounded-2xl bg-secondary/40 flex items-center justify-center group-hover:bg-green-500/10 transition-colors">
                                <Timer className="w-6 h-6 text-foreground/80 group-hover:text-green-600 transition-colors" />
                            </div>
                            <span className="text-[10px] font-medium text-muted-foreground text-center">Momentum</span>
                        </Link>

                        {/* Tool 5: Wisdom -> /insights */}
                        <Link href="/insights" className="flex flex-col items-center gap-2 group cursor-pointer">
                            <div className="w-12 h-12 rounded-2xl bg-secondary/40 flex items-center justify-center group-hover:bg-indigo-500/10 transition-colors">
                                <TrendingUp className="w-6 h-6 text-foreground/80 group-hover:text-indigo-600 transition-colors" />
                            </div>
                            <span className="text-[10px] font-medium text-muted-foreground text-center">Wisdom</span>
                        </Link>

                        {/* Tool 6: Zen Mode -> /settings */}
                        <Link href="/settings" className="flex flex-col items-center gap-2 group cursor-pointer">
                            <div className="w-12 h-12 rounded-2xl bg-secondary/40 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                                <Wind className="w-6 h-6 text-foreground/80 group-hover:text-primary transition-colors" />
                            </div>
                            <span className="text-[10px] font-medium text-muted-foreground text-center">Zen Mode</span>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    // TAMPILAN FOKUS UTAMA (Ada Tugas)
    return (
        <div className="flex flex-col h-full justify-center max-w-2xl mx-auto px-4 w-full pt-10 pb-24">

            {/* Bagian Header - Horizontal Layout */}
            <div className="mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-start justify-between mb-6 relative">
                    <div className="scale-65 origin-top-left -ml-2 -mt-2">
                        <EnergySelector compact={true} />
                    </div>

                    {/* Exit Focus Mode Button */}
                    <button
                        onClick={() => setIsFocusMode(false)}
                        className="absolute top-0 left-1/2 -translate-x-1/2 z-50 p-2 rounded-full bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                        title="Back to Dashboard"
                    >
                        <ArrowRight className="w-4 h-4 rotate-180" />
                    </button>

                    <div className="scale-90 origin-top-right">
                        <MomentumTracker completedCount={completedCount} />
                    </div>
                </div>

                <div className="text-center space-y-3 mt-5">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-secondary text-secondary-foreground border border-border/50">
                        <SquarePen className="w-3 h-3 mr-1 text-yellow-500" />
                        Focus Recommendation
                    </span>
                    <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-foreground">
                        {task.title}
                    </h1>
                    {task.description && (
                        <p className="text-base text-muted-foreground leading-relaxed max-w-xl mx-auto">
                            {task.description}
                        </p>
                    )}
                </div>
            </div>

            {/* Kartu Aksi Utama */}
            <div className="bg-card border border-border/50 shadow-sm rounded-3xl p-6 space-y-5 relative overflow-hidden group hover:shadow-md transition-all duration-300">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent" />

                {/* Priority Score & Effort */}
                <div className="flex justify-between items-center">
                    <span className="flex items-center text-sm font-medium text-muted-foreground bg-secondary/50 px-3 py-1.5 rounded-full border border-border/50">
                        ⭐ {reasoning}
                    </span>
                    <span className="uppercase tracking-widest text-[10px] bg-secondary px-2.5 py-1 rounded-md text-muted-foreground">
                        Effort: {task.effortScore}/5
                    </span>
                </div>

                {/* 2-Minute Starter - More Prominent */}
                <div className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-2xl p-4">
                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Quick Start</p>
                            <p className="text-sm font-medium text-foreground">Beat procrastination in 2 minutes</p>
                        </div>
                        <ActionStarter taskTitle={task.title} />
                    </div>
                </div>

                {/* Action Buttons - Smaller */}
                <div className="flex flex-col gap-2.5 pt-2">
                    <Button
                        size="default"
                        className="w-full rounded-xl h-12 font-medium shadow-none hover:translate-y-[-1px] transition-transform"
                        onClick={handleComplete}
                    >
                        <Check className="mr-2 h-4 w-4" /> Mark Complete
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        className="w-full rounded-xl text-muted-foreground hover:text-foreground h-10"
                    >
                        Skip for Now <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            </div>

        </div>
    );
}