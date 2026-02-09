"use client";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Check, ArrowRight, SquarePen, ScrollText, Wind, Battery, Zap, Brain, Compass, Activity, Wand2, Timer, TrendingUp, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ActionStarter } from "@/components/ActionStarter";

import { EnergyPicker } from "@/components/EnergyPicker";
import { MomentumTracker } from "@/components/MomentumTracker";
import { AtomicStepList } from "@/components/AtomicStepList";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { PriorityBadge } from "@/components/PriorityBadge";
import { ExecutionMode } from "@/components/ExecutionMode"; // Layer 6 Integration
import { SkipController } from "@/components/SkipController";
import { startFocusSession, endFocusSession, getTopTask, completeTask, getRecentDrafts, getTask, toggleSubtask, logSkip } from "@/actions/taskActions";
import { getTodayCompletedCount } from "@/actions/reflectionActions";
import { PersonaBadge } from "@/components/PersonaBadge";
import { Persona } from "@/lib/types";

// Definisi tipe lokal agar tidak perlu import @prisma/client di komponen client
interface Task {
    id: string;
    title: string;
    description: string | null;
    priorityScore: number;
    effortScore: number;
    deadline: Date | null;
    status: string;
    subtasks?: { id: string; title: string; isCompleted: boolean }[];
    category?: string; // Add Category
    energyCost?: number; // Add Energy Cost (Real Data)
    isBrokenDown?: boolean; // Layer 3
}

export function FocusCard({ initialEnergy = 5, userName = "User", currentPersona = Persona.STUDENT }: { initialEnergy?: number, userName?: string, currentPersona?: Persona }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const taskIdParam = searchParams.get("taskId");
    const focusParam = searchParams.get("focus");

    const [complete, setComplete] = useState(false);
    const [task, setTask] = useState<Task | null>(null);
    const [loading, setLoading] = useState(true);
    const [completedCount, setCompletedCount] = useState(0);
    const [reasoning, setReasoning] = useState("Top Priority");
    const [recentDrafts, setRecentDrafts] = useState<Task[]>([]);
    const [isFocusMode, setIsFocusMode] = useState(false);
    const [energyLevel, setEnergyLevel] = useState(initialEnergy);

    // Energy Gate State
    const [showEnergyWarning, setShowEnergyWarning] = useState(false);
    const [showBreakdownWarning, setShowBreakdownWarning] = useState(false);

    const [showSkipModal, setShowSkipModal] = useState(false);
    const [pendingTask, setPendingTask] = useState<Task | null>(null);

    const [sessionId, setSessionId] = useState<string | null>(null);

    useEffect(() => {
        loadTopTask();
        loadCompletedCount();
        loadRecentDrafts();

        if (focusParam === "true") {
            setIsFocusMode(true);
        }
    }, [taskIdParam, focusParam]); // Reload if URL changes

    // Session Tracking Logic
    useEffect(() => {
        let active = true;
        if (isFocusMode && task && !sessionId && !loading) {
            const start = async () => {
                const res = await startFocusSession(task.id);
                if (active && res.success && res.sessionId) {
                    setSessionId(res.sessionId);
                }
            };
            start();
        }
        return () => { active = false; };
    }, [isFocusMode, task, sessionId, loading]);

    const stopTracking = async (completed: boolean) => {
        if (sessionId) {
            await endFocusSession(sessionId, completed);
            setSessionId(null);
        }
    };

    const handleStartFocus = (targetTask: Task | null) => {
        const taskToCheck = targetTask || task;
        if (!taskToCheck) return;

        // 1. Atomic Breakdown Check (Layer 3)
        // Rule: If Effort > 3 (Hard) and NOT broken down, require it.
        if (taskToCheck.effortScore > 3 && !taskToCheck.isBrokenDown) {
            setPendingTask(taskToCheck);
            setShowBreakdownWarning(true);
            return;
        }

        // 2. Energy Mismatch Check (Layer 6)
        // Rule: If Energy is LOW (<=3) and Task is HIGH EFFORT (>=4) or DEEP WORK
        const isLowEnergy = energyLevel <= 3;
        const isHighDemand = taskToCheck.effortScore >= 4 || taskToCheck.category === 'DEEP_WORK';

        if (isLowEnergy && isHighDemand) {
            setPendingTask(taskToCheck);
            setShowEnergyWarning(true);
        } else {
            // Safe to proceed
            if (targetTask) setTask(targetTask);
            setIsFocusMode(true);
        }
    };

    const confirmFocus = () => {
        if (pendingTask) setTask(pendingTask);
        setShowEnergyWarning(false);
        setIsFocusMode(true);
    };

    const cancelFocus = () => {
        setShowEnergyWarning(false);
        setPendingTask(null);
    };

    const loadRecentDrafts = async () => {
        const drafts = await getRecentDrafts();
        setRecentDrafts(drafts as unknown as Task[]);
    };

    const loadCompletedCount = async () => {
        const count = await getTodayCompletedCount();
        setCompletedCount(count);
    };

    const loadTopTask = async () => {
        setLoading(true);
        try {
            // Logic: If taskId is in URL, fetch that specific task.
            // Otherwise, fetch the calculated Top Task.
            if (taskIdParam) {
                const specificTask = await getTask(taskIdParam);
                if (specificTask) {
                    setTask(specificTask as unknown as Task);
                    setReasoning("Selected Task");
                } else {
                    // Fallback if ID invalid
                    const result = await getTopTask();
                    if (result && result.task) {
                        setTask(result.task as unknown as Task);
                        setReasoning(result.reasoning || "Top Priority");
                    } else {
                        setTask(null);
                    }
                }
            } else {
                const result = await getTopTask();
                if (result && result.task) {
                    setTask(result.task as unknown as Task);
                    setReasoning(result.reasoning || "Top Priority");
                } else {
                    setTask(null);
                }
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
            await stopTracking(true); // End Session (Completed)
            await completeTask(task.id);
            setTimeout(() => {
                setComplete(false);
                if (taskIdParam) {
                    router.push("/tasks");
                } else {
                    setTask(null);
                    setSessionId(null); // Reset session state clearly
                    loadTopTask(); // Load task berikutnya
                    loadCompletedCount(); // Update momentum
                }
            }, 2000);
        }
    };

    const handleSkip = async (reason: string) => {
        if (task) {
            await stopTracking(false); // End Session (Skipped)
            await logSkip(task.id, null, reason);
            setTask(null);
            setSessionId(null);
            setIsFocusMode(false);
            setLoading(true);

            // Force Dashboard View (Clear URL params)
            router.push("/");

            // Reload data for the dashboard (Top Task calculation)
            await loadTopTask();
            loadCompletedCount();

            setLoading(false);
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

    // WARNING DIALOG (Atomic Breakdown Required - Layer 3)
    if (showBreakdownWarning && pendingTask) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] max-w-md mx-auto px-6 text-center animate-in zoom-in-95 duration-300">
                <div className="bg-purple-500/10 p-4 rounded-full mb-4 ring-1 ring-purple-500/20">
                    <Brain className="h-10 w-10 text-purple-500" />
                </div>
                <h2 className="text-xl font-bold text-foreground mb-2">Task is too "Mental"</h2>
                <p className="text-muted-foreground mb-6 text-sm">
                    This task has an effort of <span className="text-purple-500 font-semibold">{pendingTask.effortScore}/5</span>.
                    Large tasks often cause procrastination. Break it into atomic steps first?
                </p>

                <div className="grid gap-3 w-full">
                    <Button
                        onClick={() => {
                            setTask(pendingTask);
                            setShowBreakdownWarning(false);
                            // We don't setIsFocusMode here, we just show the card with AtomicStepList
                        }}
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white rounded-2xl h-12"
                    >
                        Break it Down (AI)
                    </Button>
                    <Button onClick={() => setShowBreakdownWarning(false)} variant="ghost" className="w-full rounded-2xl">
                        I'll do it later
                    </Button>
                </div>
            </div>
        );
    }

    // WARNING DIALOG (Energy Mismatch)
    if (showEnergyWarning) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] max-w-md mx-auto px-6 text-center animate-in zoom-in-95 duration-300">
                <div className="bg-orange-500/10 p-4 rounded-full mb-4 ring-1 ring-orange-500/20">
                    <Battery className="h-10 w-10 text-orange-500" />
                </div>
                <h2 className="text-xl font-bold text-foreground mb-2">Energy Mismatch Detected</h2>
                <p className="text-muted-foreground mb-6 text-sm">
                    This task requires <span className="text-orange-500 font-semibold">High Focus</span>, but your energy is currently <span className="text-slate-500 font-semibold">Low</span>.
                </p>

                <div className="grid gap-3 w-full">
                    <Button onClick={confirmFocus} variant="destructive" className="w-full bg-orange-600 hover:bg-orange-700 text-white">
                        Do It Anyway (Force Focus)
                    </Button>
                    <Button onClick={cancelFocus} variant="outline" className="w-full">
                        Pick a Low Energy Task
                    </Button>
                </div>
            </div>
        );
    }

    // TAMPILAN DASHBOARD (Default / Feature Showcase)
    if (!isFocusMode || !task) {
        return (
            <div className="flex flex-col max-w-2xl mx-auto px-6 pt-6 pb-24 animate-in fade-in zoom-in duration-700 w-full h-full min-h-[80vh]">

                {/* Header Greeting & Energy Picker */}
                <div className="flex justify-between items-center mb-6">
                    <div className="flex flex-col">
                        <div className="flex items-center gap-3">
                            <h2 className="text-xl font-bold text-foreground tracking-tight">Adaptive Productivity</h2>
                        </div>
                        <p className="text-xs text-muted-foreground">Focus on what matters</p>
                    </div>
                    {/* Energy Picker (Top Right) */}
                    <div className="hidden md:block">
                        <EnergyPicker currentEnergy={energyLevel} onEnergyChange={setEnergyLevel} compact />
                    </div>
                </div>

                {/* Mobile Energy Picker (Visible only on small screens) */}
                <div className="md:hidden w-full mb-6 flex justify-center">
                    <EnergyPicker currentEnergy={energyLevel} onEnergyChange={setEnergyLevel} />
                </div>

                {/* Energy Monitor removed as per user request */}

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
                        onClick={() => handleStartFocus(task)}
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
                        <Link href="/tasks" className="flex items-center justify-between w-full group cursor-pointer">
                            <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">Recent Drafts</h3>
                            <ArrowRight className="w-4 h-4 text-muted-foreground opacity-50 group-hover:opacity-100 group-hover:text-primary transition-all" />
                        </Link>
                    </div>
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-3 w-full">
                        {/* Real Drafts */}
                        {recentDrafts.map((draft) => (
                            <div
                                key={draft.id}
                                onClick={() => handleStartFocus(draft)}
                                className="w-full aspect-square bg-secondary/40 rounded-2xl border border-border/50 flex flex-col items-center justify-center gap-2 hover:bg-secondary/60 transition-colors cursor-pointer group"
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
                        <Link href="/capture" className="w-full aspect-square bg-dashed border-2 border-border/50 rounded-2xl flex flex-col items-center justify-center gap-2 opacity-60 hover:opacity-100 transition-opacity cursor-pointer hover:bg-muted/50">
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

                {/* Persona Mode at the bottom */}
                <div className="mt-8 pt-8 border-t border-border/10 flex flex-col items-center gap-3">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">System Mode</p>
                    <PersonaBadge currentPersona={currentPersona} />
                </div>
            </div>
        );
    }

    const nextStep = task.subtasks?.find(st => !st.isCompleted);

    const handleSubtaskComplete = async (subtaskId: string) => {
        // Optimistic Update
        if (task.subtasks) {
            const updatedSubtasks = task.subtasks.map(st =>
                st.id === subtaskId ? { ...st, isCompleted: true } : st
            );
            setTask({ ...task, subtasks: updatedSubtasks });
        }

        // Server Action
        await toggleSubtask(subtaskId, true);

        // Refresh to ensure sync
        loadTopTask();
        loadCompletedCount();
    };

    // TAMPILAN FOKUS UTAMA (Ada Tugas)
    return (
        <div className="flex flex-col h-full justify-center max-w-2xl mx-auto px-4 w-full pt-10 pb-24">

            {/* Bagian Header - Horizontal Layout */}
            <div className="mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-start justify-between mb-6 relative">
                    <div className="scale-65 origin-top-left -ml-2 -mt-2">
                        {/* Energy Selector removed */}
                    </div>

                    {/* Exit Focus Mode Button */}
                    <button
                        onClick={() => {
                            stopTracking(false);
                            setIsFocusMode(false);
                        }}
                        className="absolute top-0 left-1/2 -translate-x-1/2 z-50 p-2 rounded-full bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors mb-4"
                        title="Back to Dashboard"
                    >
                        <ArrowRight className="w-4 h-4 rotate-180" />
                    </button>

                    <div className="scale-90 origin-top-right">
                        <MomentumTracker completedCount={completedCount} />
                    </div>
                </div>

                <div className="text-center space-y-3 mt-12">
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

                {/* Priority Score & Smart Attributes */}
                <div className="flex flex-wrap justify-between items-start gap-4">
                    {/* Reason / Category Badge */}
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="group flex items-center text-sm font-medium text-muted-foreground bg-secondary/50 px-3 py-1.5 rounded-full border border-border/50 cursor-help transition-all duration-300 max-w-[2.5rem] hover:max-w-[20rem] md:max-w-none overflow-hidden whitespace-nowrap">
                            <span className="mr-2 flex-shrink-0">⭐</span>
                            <span className="opacity-0 group-hover:opacity-100 md:opacity-100 transition-opacity duration-300">{reasoning}</span>
                        </div>

                        {/* CATEGORY ICON */}
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div className={cn("p-2 rounded-full border transition-colors cursor-help bg-secondary/50 border-border/50")}>
                                        {task.category === 'DEEP_WORK' ? <Brain className="w-4 h-4 text-purple-500" /> :
                                            task.category === 'SHALLOW_WORK' ? <Zap className="w-4 h-4 text-amber-500" /> :
                                                <FileText className="w-4 h-4 text-slate-500" />}
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>{task.category === 'DEEP_WORK' ? "Deep Work" : task.category === 'SHALLOW_WORK' ? "Quick Task" : "Admin/Chore"}</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>

                        {/* DEADLINE BADGE */}
                        {task.deadline && (() => {
                            const now = new Date();
                            const due = new Date(task.deadline);
                            const diffTime = due.getTime() - now.getTime();
                            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                            let label = due.toLocaleDateString();
                            let iconClass = "text-muted-foreground";

                            if (diffDays < 0) { label = "Overdue"; iconClass = "text-red-500"; }
                            else if (diffDays === 0) { label = "Due Today"; iconClass = "text-orange-500"; }
                            else if (diffDays === 1) { label = "Due Tomorrow"; iconClass = "text-amber-500"; }
                            else if (diffDays <= 7) { label = `Due in ${diffDays} days`; iconClass = "text-blue-500"; }

                            return (
                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <div className={cn("p-2 rounded-full border transition-colors cursor-help bg-secondary/50 border-border/50")}>
                                                <Timer className={cn("w-4 h-4", iconClass)} />
                                            </div>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>{label}</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            );
                        })()}

                        {/* PRIORITY / IMPACT BADGE */}
                        {task.priorityScore > 30 && (
                            <PriorityBadge score={task.priorityScore} />
                        )}
                    </div>

                    {/* Energy Battery Visualization removed */}
                </div>

                {/* 2-Minute Starter - More Prominent */}
                <div className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-2xl p-4">
                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Quick Start</p>
                            <p className="text-sm font-medium text-foreground">
                                {nextStep ? `Next: ${nextStep.title}` : "Beat procrastination in 2 minutes"}
                            </p>
                        </div>
                        <ActionStarter
                            taskTitle={task.title}
                            suggestedStep={nextStep?.title}
                            subtaskId={nextStep?.id}
                            onSubtaskComplete={handleSubtaskComplete}
                        />
                    </div>
                </div>

                {/* Action Buttons - Smaller */}
                {!task.isBrokenDown && task.effortScore > 3 && (
                    <div className="bg-purple-500/5 border border-purple-500/10 rounded-2xl p-4 flex items-center justify-between group/breakdown cursor-pointer hover:bg-purple-500/10 transition-all" onClick={() => setShowBreakdownWarning(true)}>
                        <div className="flex items-center gap-3">
                            <Wand2 className="w-5 h-5 text-purple-500" />
                            <div className="text-left">
                                <p className="text-xs font-bold text-purple-500 uppercase tracking-tight">Strategy</p>
                                <p className="text-sm text-foreground/80">Break down this large task</p>
                            </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-purple-500 transition-transform group-hover/breakdown:translate-x-1" />
                    </div>
                )}

                {/* Atomic Step List (Layer 3) */}
                <div className="mt-2">
                    <AtomicStepList
                        taskId={task.id}
                        taskTitle={task.title}
                        initialSteps={task.subtasks || []}
                        isBrokenDown={task.isBrokenDown || false}
                        onUpdate={loadTopTask}
                    />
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
                        onClick={() => setShowSkipModal(true)}
                    >
                        Skip for Now <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            </div>


            <SkipController
                isOpen={showSkipModal}
                taskId={task.id}
                onClose={() => setShowSkipModal(false)}
                onConfirm={(reason) => {
                    handleSkip(reason);
                    setShowSkipModal(false);
                }}
            />

            <div className="mt-8 pt-8 border-t border-border/10 flex flex-col items-center gap-3 opacity-60 hover:opacity-100 transition-opacity">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Active Mode</p>
                <PersonaBadge currentPersona={currentPersona} />
            </div>
        </div>
    );
}