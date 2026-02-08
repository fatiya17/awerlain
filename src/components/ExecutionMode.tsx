"use client";

import { useState, useEffect, useRef } from "react";
import { Play, Check, X, SkipForward, AlertCircle, Trophy, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { startFocusSession, endFocusSession, completeSubtask, logSkip, generateAtomicSteps } from "@/actions/taskActions";
import { SkipController } from "./SkipController";

// Deterministic State Machine
type ExecutionState =
    | "IDLE"
    | "START_GATE" // Intent Click
    | "ACTIVE_SESSION" // Timer Running
    | "COMPLETING_STEP" // Micro-Reward
    | "EXIT_INTERCEPT"; // Friction

interface ExecutionModeProps {
    task: any; // Using any for rapid MVP, strictly typed via Prism later
    onExit: () => void;
    onComplete: () => void;
}

export function ExecutionMode({ task, onExit, onComplete }: ExecutionModeProps) {
    const [state, setState] = useState<ExecutionState>("START_GATE");
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [timer, setTimer] = useState(0); // Display Timer
    const [subtasks, setSubtasks] = useState<any[]>(task.subtasks || []);
    const [isLoading, setIsLoading] = useState(false);
    const [showSkipModal, setShowSkipModal] = useState(false);

    // Server Timestamp Authority
    const sessionStartTime = useRef<Date | null>(null);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // Initial Atomic Generation Check
    useEffect(() => {
        if (!task.subtasks || task.subtasks.length === 0) {
            setIsLoading(true);
            generateAtomicSteps(task.id, task.title).then(res => {
                if (res.success && res.steps) {
                    // Convert string[] to temporary subtask objects
                    const newSubtasks = res.steps.map((title: string, i: number) => ({
                        id: `temp-${i}`,
                        title,
                        isCompleted: false
                    }));
                    setSubtasks(newSubtasks);
                }
                setIsLoading(false);
            });
        }
    }, [task]);

    // Timer Logic
    useEffect(() => {
        if (state === "ACTIVE_SESSION") {
            timerRef.current = setInterval(() => {
                setTimer(prev => prev + 1);
            }, 1000);
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [state]);

    // Escape Hatch Guard
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                if (state === "ACTIVE_SESSION") {
                    setState("EXIT_INTERCEPT");
                } else if (state === "EXIT_INTERCEPT") {
                    setState("ACTIVE_SESSION"); // Cancel exit
                } else {
                    onExit();
                }
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [state, onExit]);


    const handleStartSession = async () => {
        setIsLoading(true);
        const res = await startFocusSession(task.id);
        if (res.success && res.sessionId) {
            setSessionId(res.sessionId);
            sessionStartTime.current = new Date(res.startTime);
            setState("ACTIVE_SESSION");
        }
        setIsLoading(false);
    };

    const [streak, setStreak] = useState(0);

    const handleFinishTask = async () => {
        if (sessionId) {
            await endFocusSession(sessionId, true);
        }
        onComplete();
    };

    // ... (rest of code)

    const handleCompleteStep = async () => {
        const currentStep = subtasks[currentStepIndex];
        // Optimistic Update
        setStreak(prev => prev + 1);
        setState("COMPLETING_STEP");

        // Server Action
        if (!currentStep.id.startsWith("temp")) {
            await completeSubtask(currentStep.id);
        }

        // Dopamine Delay
        setTimeout(() => {
            if (currentStepIndex < subtasks.length - 1) {
                setCurrentStepIndex(prev => prev + 1);
                setState("ACTIVE_SESSION");
            } else {
                handleFinishTask();
            }
        }, 1500); // 1.5s celebration
    };

    const handleSkipStep = async (reason: string) => {
        const currentStep = subtasks[currentStepIndex];
        setStreak(0); // Reset streak on skip
        await logSkip(task.id, currentStep.id.startsWith("temp") ? null : currentStep.id, reason);

        // Move Next
        if (currentStepIndex < subtasks.length - 1) {
            setCurrentStepIndex(prev => prev + 1);
        } else {
            handleFinishTask();
        }
    };

    // ...

    if (state === "COMPLETING_STEP") {
        return (
            <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-2xl flex flex-col items-center justify-center text-foreground animate-in zoom-in-95 duration-300">
                <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center shadow-2xl shadow-green-500/30 mb-8 animate-[bounce_1s_infinite]">
                    <Check className="w-10 h-10 text-white stroke-[3]" />
                </div>
                <h2 className="text-4xl font-bold tracking-tight mb-2">Well Done!</h2>
                <div className="flex flex-col items-center gap-2 mt-4">
                    <span className="text-xl text-muted-foreground font-medium">
                        Step {currentStepIndex + 1} of {subtasks.length} Completed
                    </span>
                    {streak > 1 && (
                        <div className="flex items-center gap-2 bg-orange-500/10 text-orange-600 px-4 py-2 rounded-full border border-orange-500/20 animate-in slide-in-from-bottom-2 fade-in duration-500">
                            <Trophy className="w-5 h-5 fill-current" />
                            <span className="font-bold tracking-wide">MOMENTUM STREAK: +{streak}</span>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[100] bg-background flex flex-col">
            {/* Minimal Header */}
            <header className="px-6 py-6 flex justify-between items-center relative z-10">
                <div className="flex items-center gap-2 text-muted-foreground/50 hover:text-muted-foreground transition-colors cursor-default">
                    <Leaf className="w-4 h-4" />
                    <span className="text-sm font-medium tracking-wide uppercase">Focus Mode</span>
                </div>
                <div className="text-[10px] font-bold tracking-widest text-muted-foreground/30 uppercase">
                    Press ESC to Pause
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-2xl mx-auto w-full relative z-0">

                {/* Timer Display - iOS Lockscreen Style */}
                <div className="mb-12 relative">
                    <span className="text-7xl md:text-9xl font-light tracking-tighter tabular-nums text-foreground/10 select-none">
                        {new Date(timer * 1000).toISOString().substr(14, 5)}
                    </span>
                </div>

                {/* Atomic Step Card */}
                <div className="space-y-6 mb-16 relative w-full">
                    <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold tracking-wider uppercase mb-2">
                        Step {currentStepIndex + 1} of {subtasks.length}
                    </span>
                    <h2 className="text-3xl md:text-5xl font-bold leading-tight tracking-tight text-foreground drop-shadow-sm">
                        {subtasks[currentStepIndex]?.title}
                    </h2>
                </div>

                {/* Outcome Actions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-lg">
                    <Button
                        size="lg"
                        onClick={handleCompleteStep}
                        className="h-20 text-xl font-semibold rounded-3xl bg-primary hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 shadow-xl shadow-primary/20"
                    >
                        <Check className="w-7 h-7 mr-2.5 stroke-[3]" />
                        DONE
                    </Button>

                    <Button
                        variant="ghost"
                        onClick={() => setShowSkipModal(true)}
                        className="h-20 text-xl font-medium rounded-3xl border border-border/50 bg-secondary/30 backdrop-blur-md hover:bg-secondary/50 text-muted-foreground transition-all hover:scale-105 active:scale-95"
                    >
                        <SkipForward className="w-7 h-7 mr-2.5 opacity-50" />
                        SKIP
                    </Button>
                </div>

                <SkipController
                    isOpen={showSkipModal}
                    taskId={task.id}
                    onClose={() => setShowSkipModal(false)}
                    onConfirm={(reason) => {
                        handleSkipStep(reason);
                        setShowSkipModal(false);
                    }}
                />
            </main>

            {/* Progress Bar - Slim & Bottom */}
            <div className="absolute bottom-0 left-0 w-full h-1.5 bg-secondary">
                <div
                    className="h-full bg-primary shadow-[0_0_10px_2px_rgba(var(--primary),0.5)] transition-all duration-700 ease-out"
                    style={{ width: `${((currentStepIndex) / subtasks.length) * 100}%` }}
                />
            </div>
        </div>
    );
}
