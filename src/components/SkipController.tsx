"use client";

import { useState } from "react";
import { X, AlertCircle, BatteryWarning, HelpCircle, Layers, CalendarClock, Ban, ArrowRight, Sparkles, Loader2, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { getAiIntervention } from "@/actions/taskActions";

interface SkipControllerProps {
    isOpen: boolean;
    taskId: string;
    onClose: () => void;
    onConfirm: (reason: string) => void;
}

const REASONS = [
    { id: "TOO_BIG", label: "Too big / Overwhelming", icon: Layers, color: "text-orange-500" },
    { id: "NOT_CLEAR", label: "Not clear what to do", icon: HelpCircle, color: "text-yellow-500" },
    { id: "NEED_INFO", label: "Missing information", icon: AlertCircle, color: "text-blue-500" },
    { id: "WRONG_CONTEXT", label: "Not in right context", icon: CalendarClock, color: "text-purple-500" },
    { id: "LOW_ENERGY", label: "Too low energy", icon: BatteryWarning, color: "text-red-500" },
    { id: "WRONG_PRIORITY", label: "Wrong priority now", icon: ArrowRight, color: "text-slate-500" },
    { id: "BLOCKED", label: "Blocked by external dependency", icon: Ban, color: "text-red-600" },
];

export function SkipController({ isOpen, taskId, onClose, onConfirm }: SkipControllerProps) {
    const [selected, setSelected] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [intervention, setIntervention] = useState<{ text: string, action: string } | null>(null);

    if (!isOpen) return null;

    const handleGetHelp = async () => {
        if (!selected) return;
        setIsLoading(true);

        try {
            const reasonLabel = REASONS.find(r => r.id === selected)?.label || selected;
            const result = await getAiIntervention(taskId, reasonLabel);

            if (result.success && result.intervention) {
                setIntervention({
                    text: result.intervention,
                    action: result.suggestedAction
                });
            } else {
                // Fallback
                onConfirm(selected);
            }
        } catch (error) {
            onConfirm(selected);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/90 backdrop-blur-md p-6">
                <div className="flex flex-col items-center gap-4 animate-in zoom-in-95 duration-500">
                    <div className="relative">
                        <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
                        <Sparkles className="w-12 h-12 text-primary animate-spin-slow" />
                    </div>
                    <p className="text-lg font-medium text-foreground">Consulting your AI Coach...</p>
                </div>
            </div>
        );
    }

    if (intervention) {
        return (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/90 backdrop-blur-md p-6 animate-in fade-in duration-300">
                <div className="max-w-md w-full bg-card border border-primary/20 shadow-2xl rounded-3xl p-6 md:p-8 space-y-6 animate-in slide-in-from-bottom-8 duration-500 relative overflow-hidden">
                    {/* Background decoration */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-10 -mt-10" />

                    <div className="flex items-center gap-3 text-primary">
                        <Sparkles className="w-6 h-6" />
                        <h3 className="text-lg font-bold uppercase tracking-wider">Micro-Intervention</h3>
                    </div>

                    <div className="py-2">
                        <p className="text-2xl md:text-3xl font-medium text-foreground leading-relaxed font-serif italic">
                            "{intervention.text}"
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 pt-4">
                        <Button
                            size="lg"
                            className="w-full text-lg h-14 rounded-xl shadow-lg shadow-primary/20"
                            onClick={onClose} // Resume = Close modal
                        >
                            <Play className="w-5 h-5 mr-2" />
                            Okay, I'll try this
                        </Button>

                        <Button
                            variant="ghost"
                            size="lg"
                            className="w-full text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-12"
                            onClick={() => onConfirm(selected!)}
                        >
                            No, I really need to skip
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-card w-full max-w-md rounded-3xl border border-border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="p-6 space-y-6">
                    <div className="space-y-2 text-center">
                        <h2 className="text-xl font-bold tracking-tight">Stuck? Let's fix it.</h2>
                        <p className="text-sm text-muted-foreground">
                            Tell me what's blocking you.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-2 max-h-[60vh] overflow-y-auto">
                        {REASONS.map((reason) => {
                            const Icon = reason.icon;
                            const isSelected = selected === reason.id;

                            return (
                                <button
                                    key={reason.id}
                                    onClick={() => setSelected(reason.id)}
                                    className={cn(
                                        "flex items-center gap-3 p-3 rounded-xl border text-left transition-all",
                                        isSelected
                                            ? "bg-primary/5 border-primary ring-1 ring-primary"
                                            : "bg-secondary/20 border-transparent hover:bg-secondary/40"
                                    )}
                                >
                                    <div className={cn("p-2 rounded-full bg-background", reason.color)}>
                                        <Icon className="w-4 h-4" />
                                    </div>
                                    <span className={cn("text-sm font-medium", isSelected ? "text-foreground" : "text-muted-foreground")}>
                                        {reason.label}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex gap-3 pt-2">
                        <Button variant="ghost" className="flex-1" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button
                            className="flex-1"
                            disabled={!selected}
                            onClick={handleGetHelp}
                        >
                            {selected === "LOW_ENERGY" ? "Confirm Skip" : "Get Help 🧠"}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
