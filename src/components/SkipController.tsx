"use client";

import { useState } from "react";
import { X, AlertCircle, BatteryWarning, HelpCircle, Layers, CalendarClock, Ban, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface SkipControllerProps {
    isOpen: boolean;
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

const QUOTES: Record<string, string> = {
    TOO_BIG: "The only way to eat an elephant is one bite at a time. 🐘",
    NOT_CLEAR: "Clarity comes from action. Take a tiny step. 💧",
    NEED_INFO: "Gathering intel is part of the mission. 🕵️‍♂️",
    WRONG_CONTEXT: "Timing is everything. Catch you later. ⏳",
    LOW_ENERGY: "Listen to your body. Rest is productive too. 🌿",
    WRONG_PRIORITY: "Focus means saying no. Good call. 🎯",
    BLOCKED: "Patience is a weapon. We'll wait. 🛡️",
};

export function SkipController({ isOpen, onClose, onConfirm }: SkipControllerProps) {
    const [selected, setSelected] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<string | null>(null);

    if (!isOpen) return null;

    const handleConfirm = () => {
        if (selected) {
            const quote = QUOTES[selected] || "Onwards. 🚀";
            setFeedback(quote);

            // Show feedback for 4s before confirming
            setTimeout(() => {
                onConfirm(selected);
                setFeedback(null);
                setSelected(null);
            }, 4000);
        }
    };

    if (feedback) {
        return (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/90 backdrop-blur-md p-6 animate-in fade-in duration-300">
                <div className="max-w-md text-center space-y-4 animate-in zoom-in-95 slide-in-from-bottom-4 duration-500">
                    <p className="text-2xl md:text-3xl font-medium text-foreground leading-relaxed">
                        "{feedback}"
                    </p>
                    <p className="text-sm text-muted-foreground uppercase tracking-widest pt-4">
                        Refocusing...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-card w-full max-w-md rounded-3xl border border-border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="p-6 space-y-6">
                    <div className="space-y-2 text-center">
                        <h2 className="text-xl font-bold tracking-tight">Why are you skipping?</h2>
                        <p className="text-sm text-muted-foreground">
                            Honest feedback helps optimize your future flow.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-2">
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
                            onClick={handleConfirm}
                        >
                            Confirm Skip
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
