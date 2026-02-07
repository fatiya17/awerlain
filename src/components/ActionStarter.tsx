"use client";

import { useState, useEffect } from "react";
import { Play, RotateCcw, X, CheckCircle2, ArrowRight, Brain, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { getMicroStep } from "@/actions/taskActions";

interface ActionStarterProps {
    taskTitle: string;
    suggestedStep?: string;
    subtaskId?: string;
    onSubtaskComplete?: (id: string) => void;
}

type Phase = 'diagnosis' | 'resistance' | 'microstep' | 'timer' | 'momentum';

export function ActionStarter({ taskTitle, suggestedStep, subtaskId, onSubtaskComplete }: ActionStarterProps) {
    const [isOpen, setIsOpen] = useState(false);

    const [phase, setPhase] = useState<Phase>('diagnosis');
    const [microStep, setMicroStep] = useState<string>("");
    const [loadingStep, setLoadingStep] = useState(false);

    // Timer state
    const [selectedDuration, setSelectedDuration] = useState(120); // Default 2 mins
    const [timer, setTimer] = useState(120);
    const [isActive, setIsActive] = useState(false);
    const [isFinished, setIsFinished] = useState(false);

    // Reset or Initialize loop
    useEffect(() => {
        if (isOpen) {
            if (suggestedStep) {
                setPhase('microstep');
                setMicroStep(suggestedStep);
            } else {
                setPhase('diagnosis');
                setMicroStep("");
            }
            setTimer(selectedDuration);
            setIsActive(false);
            setIsFinished(false);
        } else {
            // Reset state when closed with delay
            const t = setTimeout(() => {
                setPhase('diagnosis');
                setMicroStep("");
                setTimer(120);
                setSelectedDuration(120);
                setIsActive(false);
                setIsFinished(false);
            }, 300);
            return () => clearTimeout(t);
        }
    }, [isOpen, suggestedStep, selectedDuration]);

    // Timer Logic
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isActive && timer > 0) {
            interval = setInterval(() => {
                setTimer((time) => time - 1);
            }, 1000);
        } else if (timer === 0 && isActive) {
            setIsActive(false);
            setIsFinished(true);

            // Auto-complete logic
            if (subtaskId && onSubtaskComplete) {
                onSubtaskComplete(subtaskId);
                setPhase('momentum'); // Show momentum/success screen
            } else {
                setPhase('momentum');
            }
        }
        return () => clearInterval(interval);
    }, [isActive, timer, subtaskId, onSubtaskComplete]);

    const handleStartTimer = () => {
        setTimer(selectedDuration);
        setPhase('timer');
        setIsActive(true);
    };

    const handleGetMicroStep = async () => {
        setLoadingStep(true);
        const step = await getMicroStep(taskTitle);
        setMicroStep(step);
        setLoadingStep(false);
        setPhase('microstep');
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button
                    variant="default"
                    size="default"
                    className="rounded-xl px-4 h-10 font-medium shadow-sm hover:shadow-md transition-all bg-gradient-to-r from-primary to-primary/90"
                >
                    <Play className="mr-2 h-4 w-4" />
                    Start Now
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md bg-card/95 backdrop-blur-xl border-border/50 shadow-2xl overflow-hidden transition-all duration-500">
                <DialogHeader>
                    <DialogTitle className="text-center text-muted-foreground font-normal text-sm uppercase tracking-widest">
                        {phase === 'diagnosis' && "Let's get started"}
                        {phase === 'microstep' && "Unblock Yourself"}
                        {phase === 'timer' && "Focus Mode"}
                        {phase === 'momentum' && "Great Job!"}
                    </DialogTitle>
                </DialogHeader>

                <div className="flex flex-col items-center justify-center min-h-[300px] py-4 transition-all duration-500">

                    {/* PHASE 1: DIAGNOSIS */}
                    {phase === 'diagnosis' && (
                        <div className="space-y-6 text-center animate-in fade-in slide-in-from-bottom-4 duration-500 w-full px-4">
                            <div>
                                <h3 className="text-xl font-bold mb-2">How are you feeling about "{taskTitle}"?</h3>
                                <p className="text-muted-foreground text-sm">Select a duration to start.</p>
                            </div>

                            {/* Duration Selector */}
                            <div className="flex justify-center gap-2 mb-4">
                                {[2, 15, 25, 45].map(mins => (
                                    <button
                                        key={mins}
                                        onClick={() => setSelectedDuration(mins * 60)}
                                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${selectedDuration === mins * 60
                                            ? 'bg-primary text-primary-foreground border-primary'
                                            : 'bg-secondary text-muted-foreground border-transparent hover:border-border'
                                            }`}
                                    >
                                        {mins}m
                                    </button>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 gap-3 w-full max-w-xs mx-auto">
                                <Button size="lg" className="w-full rounded-2xl h-14 text-base relative overflow-hidden group" onClick={handleStartTimer}>
                                    <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <Zap className="mr-2 h-5 w-5 text-green-500" />
                                    Start {selectedDuration / 60}m Session
                                </Button>

                                {/* RESISTANCE MENU TRIGGER */}
                                <Button variant="secondary" size="lg" className="w-full rounded-2xl h-14 text-base bg-secondary/50 hover:bg-secondary" onClick={() => setPhase('resistance')}>
                                    <Brain className="mr-2 h-5 w-5 text-orange-500" />
                                    I'm Stuck / Overwhelmed
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* PHASE 1.5: RESISTANCE MENU (The "Start Gate" Intercept) */}
                    {phase === 'resistance' && (
                        <div className="space-y-4 text-center animate-in fade-in zoom-in duration-300 w-full px-4 max-w-xs">
                            <div className="mb-4">
                                <h3 className="text-lg font-bold">What's holding you back?</h3>
                                <p className="text-xs text-muted-foreground">We'll adapt the task to you.</p>
                            </div>

                            <div className="grid gap-3">
                                <Button variant="outline" className="justify-start h-auto py-3 px-4 text-left hover:bg-orange-50 dark:hover:bg-orange-900/10 border-muted/40"
                                    onClick={async () => {
                                        // TRIGGER LAYER 3: ATOMIC BREAKDOWN
                                        setLoadingStep(true);
                                        // Using generateAtomicSteps (need to import or pass ID, using handleGetMicroStep logic for now)
                                        // If we don't have task ID here, we fallback to microstep text
                                        // Note: ActionStarter might need taskId prop update
                                        // For MVP, we use the existing handleGetMicroStep but rename the UI intent
                                        handleGetMicroStep();
                                    }}
                                >
                                    <div className="flex flex-col items-start gap-1">
                                        <span className="font-semibold text-foreground">Task is too big</span>
                                        <span className="text-xs text-muted-foreground">Break it down into 2min steps</span>
                                    </div>
                                </Button>

                                <Button variant="outline" className="justify-start h-auto py-3 px-4 text-left hover:bg-blue-50 dark:hover:bg-blue-900/10 border-muted/40"
                                    onClick={() => {
                                        // LOW ENERGY -> 2 Min Commit
                                        setSelectedDuration(120);
                                        handleStartTimer();
                                    }}
                                >
                                    <div className="flex flex-col items-start gap-1">
                                        <span className="font-semibold text-foreground">Low Energy / Tired</span>
                                        <span className="text-xs text-muted-foreground">Just do 2 minutes then quit</span>
                                    </div>
                                </Button>

                                <Button variant="ghost" className="text-muted-foreground hover:text-foreground" onClick={() => setPhase('diagnosis')}>
                                    <RotateCcw className="mr-2 h-4 w-4" /> Back
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* PHASE 2: MICRO STEP */}
                    {phase === 'microstep' && (
                        <div className="text-center space-y-8 animate-in fade-in slide-in-from-right-8 duration-500 max-w-xs">
                            <div className="space-y-4">
                                <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Brain className="w-8 h-8 text-orange-500" />
                                </div>
                                <h3 className="text-lg font-medium text-muted-foreground">Focus on this next point:</h3>
                                {loadingStep ? (
                                    <div className="animate-pulse h-8 bg-secondary rounded w-3/4 mx-auto" />
                                ) : (
                                    <p className="text-2xl font-bold text-foreground leading-tight">"{microStep}"</p>
                                )}
                            </div>

                            {/* Duration Selector in Microstep Phrase too for convenience */}
                            <div className="flex justify-center gap-2">
                                {[2, 15, 25].map(mins => (
                                    <button
                                        key={mins}
                                        onClick={() => setSelectedDuration(mins * 60)}
                                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${selectedDuration === mins * 60
                                            ? 'bg-primary text-primary-foreground border-primary'
                                            : 'bg-secondary text-muted-foreground border-transparent hover:border-border'
                                            }`}
                                    >
                                        {mins}m
                                    </button>
                                ))}
                            </div>

                            <Button size="lg" className="w-full rounded-full h-12" onClick={handleStartTimer}>
                                Start {selectedDuration / 60}m Timer <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </div>
                    )}

                    {/* PHASE 3: TIMER */}
                    {phase === 'timer' && (
                        <div className="flex flex-col items-center animate-in zoom-in duration-500">
                            <div className="relative flex items-center justify-center w-56 h-56 mb-8">
                                <svg className="w-full h-full transform -rotate-90">
                                    <circle cx="112" cy="112" r="100" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-muted/10" />
                                    <circle cx="112" cy="112" r="100" stroke="currentColor" strokeWidth="6" fill="transparent"
                                        className="text-primary transition-all duration-1000 ease-linear"
                                        strokeDasharray={628}
                                        strokeDashoffset={628 - (628 * (selectedDuration - timer)) / selectedDuration}
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <div className="absolute flex flex-col items-center">
                                    <span className="text-6xl font-mono font-bold tracking-tighter tabular-nums">
                                        {formatTime(timer)}
                                    </span>
                                    <span className="text-xs text-muted-foreground font-medium uppercase tracking-widest mt-2">{isActive ? "Focusing..." : "Paused"}</span>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <Button size="lg" className="rounded-full px-8 h-12 w-32" onClick={() => setIsActive(!isActive)}>
                                    {isActive ? "Pause" : "Resume"}
                                </Button>
                                <Button variant="outline" size="icon" className="rounded-full h-12 w-12" onClick={() => { setIsActive(false); setPhase('diagnosis'); }}>
                                    <X className="h-5 w-5" />
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* PHASE 4: MOMENTUM */}
                    {phase === 'momentum' && (
                        <div className="flex flex-col items-center animate-in zoom-in duration-500 text-center space-y-6">
                            <div className="w-24 h-24 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mb-2">
                                <CheckCircle2 className="w-12 h-12 text-green-600 dark:text-green-500" />
                            </div>

                            <div>
                                <h3 className="text-2xl font-bold">
                                    {subtaskId ? "Subtask Complete! 🎉" : "Session Finished!"}
                                </h3>
                                <p className="text-muted-foreground mt-2 max-w-xs mx-auto">
                                    {subtaskId ? "Moving to the next step..." : "Great momentum. Keep going?"}
                                </p>
                            </div>

                            <Button size="lg" className="rounded-full px-8 h-12 w-full max-w-xs" onClick={() => {
                                // If there was a subtask, we might want to auto-close or allow user to start next immediately.
                                // If we close, the parent FocusCard will refresh and ideally show the new next step if the user opens it again
                                // OR if we stay open, we need to handle the props change.
                                // For now, let's close to simple reset.
                                setIsOpen(false);
                            }}>
                                {subtaskId ? "Continue Flow" : "Done"}
                            </Button>
                        </div>
                    )}

                </div>
            </DialogContent>
        </Dialog>
    );
}
