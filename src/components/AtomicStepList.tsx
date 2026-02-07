"use client";

import { useState } from "react";
import { Circle, CheckCircle2, Plus, Wand2, Trash2, GripVertical, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addSubtask, deleteSubtask, toggleSubtask, updateSubtaskTitle, generateAtomicSteps } from "@/actions/taskActions";

interface Subtask {
    id: string;
    title: string;
    isCompleted: boolean;
}

interface AtomicStepListProps {
    taskId: string;
    taskTitle: string;
    initialSteps: Subtask[];
    isBrokenDown: boolean;
    onUpdate?: () => void;
}

export function AtomicStepList({ taskId, taskTitle, initialSteps, isBrokenDown, onUpdate }: AtomicStepListProps) {
    const [steps, setSteps] = useState<Subtask[]>(initialSteps);
    const [isGenerating, setIsGenerating] = useState(false);
    const [newStep, setNewStep] = useState("");

    const handleGenerate = async () => {
        setIsGenerating(true);
        const res = await generateAtomicSteps(taskId, taskTitle);
        if (res.success && res.steps) {
            // Re-fetch or refresh parent
            if (onUpdate) onUpdate();
        }
        setIsGenerating(false);
    };

    const handleToggle = async (stepId: string, currentStatus: boolean) => {
        const newStatus = !currentStatus;
        setSteps(steps.map(s => s.id === stepId ? { ...s, isCompleted: newStatus } : s));
        await toggleSubtask(stepId, newStatus);
    };

    const handleDelete = async (stepId: string) => {
        setSteps(steps.filter(s => s.id !== stepId));
        await deleteSubtask(stepId);
    };

    const handleAdd = async () => {
        if (!newStep.trim()) return;
        const res = await addSubtask(taskId, newStep);
        if (res.success && res.subtask) {
            setSteps([...steps, res.subtask as any]);
            setNewStep("");
        }
    };

    const handleTitleUpdate = async (stepId: string, newTitle: string) => {
        setSteps(steps.map(s => s.id === stepId ? { ...s, title: newTitle } : s));
        await updateSubtaskTitle(stepId, newTitle);
    };

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-500">
            <div className="flex items-center justify-between border-b border-border/50 pb-2">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    Atomic Steps
                    <span className="text-[10px] bg-secondary px-1.5 py-0.5 rounded-full lowercase font-normal">
                        5-30 min each
                    </span>
                </h3>

                {steps.length === 0 && !isGenerating && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleGenerate}
                        className="h-8 text-xs text-primary hover:bg-primary/10 gap-1.5 rounded-xl transition-all active:scale-95"
                    >
                        <Wand2 className="w-3 h-3" />
                        AI Breakdown
                    </Button>
                )}

                {isGenerating && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground italic">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Breaking it down...
                    </div>
                )}
            </div>

            <div className="space-y-2">
                {steps.map((step) => (
                    <div
                        key={step.id}
                        className={cn(
                            "group flex items-center gap-3 p-3 rounded-2xl border border-border/50 transition-all hover:border-primary/20",
                            step.isCompleted ? "bg-secondary/20 opacity-60" : "bg-card hover:shadow-sm"
                        )}
                    >
                        <button
                            onClick={() => handleToggle(step.id, step.isCompleted)}
                            className="flex-shrink-0 transition-transform active:scale-90"
                        >
                            {step.isCompleted ? (
                                <CheckCircle2 className="w-5 h-5 text-green-500 fill-green-500/10" />
                            ) : (
                                <Circle className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                            )}
                        </button>

                        <input
                            value={step.title}
                            onChange={(e) => handleTitleUpdate(step.id, e.target.value)}
                            disabled={step.isCompleted}
                            className={cn(
                                "flex-1 bg-transparent border-none p-0 text-sm focus:ring-0 placeholder:text-muted-foreground/50",
                                step.isCompleted && "line-through text-muted-foreground"
                            )}
                        />

                        <button
                            onClick={() => handleDelete(step.id)}
                            className="opacity-0 group-hover:opacity-100 p-1.5 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                        </button>
                    </div>
                ))}

                {/* Add Step Inline (TaskItem Style) */}
                <div className="flex gap-2 items-center mt-2 px-1">
                    <Plus className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <Input
                        value={newStep}
                        onChange={(e) => setNewStep(e.target.value)}
                        placeholder="Add intermediate step..."
                        className="h-8 text-sm"
                        onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                    />
                    <Button size="sm" variant="secondary" onClick={handleAdd} disabled={!newStep}>
                        Add
                    </Button>
                </div>
            </div>

            {steps.length > 0 && (
                <div className="flex items-center justify-between pt-2 px-1">
                    <div className="flex items-center gap-1.5">
                        <div className="flex -space-x-1">
                            {[...Array(Math.min(steps.length, 5))].map((_, i) => (
                                <div key={i} className={cn("w-1.5 h-1.5 rounded-full", i < steps.filter(s => s.isCompleted).length ? "bg-green-500" : "bg-muted")} />
                            ))}
                        </div>
                        <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-tight">
                            {steps.filter(s => s.isCompleted).length} / {steps.length} Complete
                        </span>
                    </div>

                    <p className="text-[10px] text-muted-foreground italic">
                        {steps.every(s => s.isCompleted) ? "Ready for checkout!" : "Keep chopping away."}
                    </p>
                </div>
            )}
        </div>
    );
}
