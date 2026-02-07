"use client";

import { useState, useEffect } from "react";
import { Play, RotateCcw, X, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { getMicroStep } from "@/actions/taskActions";

interface StarterModalProps {
    taskTitle: string;
}

export function TwoMinuteStarter({ taskTitle }: StarterModalProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [microStep, setMicroStep] = useState<string>("");
    const [timer, setTimer] = useState(120); // 2 minutes
    const [isActive, setIsActive] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && !microStep && !loading) {
            setLoading(true);
            getMicroStep(taskTitle).then(step => {
                setMicroStep(step);
                setLoading(false);
            });
        }
    }, [isOpen, taskTitle, microStep, loading]);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isActive && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => {
                    if (prev <= 1) {
                        setIsActive(false);
                        setIsFinished(true);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isActive, timer]);

    const toggleTimer = () => setIsActive(!isActive);
    const resetTimer = () => {
        setIsActive(false);
        setTimer(120);
        setIsFinished(false);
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
                    className="rounded-xl px-4 h-10 font-medium shadow-sm hover:shadow-md transition-all"
                >
                    <Play className="mr-2 h-4 w-4" />
                    Start Timer
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md bg-card/95 backdrop-blur-xl border-none shadow-2xl">
                <DialogHeader>
                    <DialogTitle className="text-center text-muted-foreground font-normal">Anti-Procrastination Mode</DialogTitle>
                </DialogHeader>

                <div className="flex flex-col items-center justify-center space-y-8 py-8">
                    {loading ? (
                        <div className="animate-pulse text-xl font-medium text-muted-foreground">Generating micro-step...</div>
                    ) : (
                        <div className="text-center space-y-2 animate-in fade-in duration-500">
                            <h3 className="text-sm text-muted-foreground uppercase tracking-widest">Your First Step</h3>
                            <p className="text-2xl font-bold text-foreground leading-tight px-4">"{microStep}"</p>
                        </div>
                    )}

                    {!isFinished ? (
                        <div className="relative flex items-center justify-center w-48 h-48">
                            <svg className="w-full h-full transform -rotate-90">
                                <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-muted/20" />
                                <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="4" fill="transparent"
                                    className="text-primary transition-all duration-1000 ease-linear"
                                    strokeDasharray={553}
                                    strokeDashoffset={553 - (553 * (120 - timer)) / 120} // Circumference calculation
                                />
                            </svg>
                            <span className="absolute text-5xl font-mono font-medium tabular-nums tracking-tighter">
                                {formatTime(timer)}
                            </span>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center animate-in zoom-in duration-300">
                            <CheckCircle2 className="w-24 h-24 text-green-500 mb-4" />
                            <h3 className="text-xl font-bold">Momentum Started!</h3>
                            <p className="text-muted-foreground">Keep going?</p>
                        </div>
                    )}

                    <div className="flex gap-4">
                        {!isFinished && (
                            <Button size="lg" className="rounded-full px-8 h-12 text-lg" onClick={toggleTimer}>
                                {isActive ? "Pause" : "Start Now"}
                            </Button>
                        )}
                        <Button
                            variant="ghost"
                            size="icon"
                            className="rounded-full h-12 w-12"
                            onClick={isFinished ? () => setIsOpen(false) : resetTimer}
                        >
                            {isFinished ? <X className="h-5 w-5" /> : <RotateCcw className="h-5 w-5" />}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
