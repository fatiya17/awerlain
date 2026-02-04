"use client";

import { Check, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { getTopTask, completeTask } from "@/actions/taskActions"; // We need to export these
import { Task } from "@prisma/client"; // Use generated type from node_modules
import { TwoMinuteStarter } from "@/components/TwoMinuteStarter";
import { EnergySelector } from "@/components/EnergySelector";

export function FocusCard() {
    const [complete, setComplete] = useState(false);
    const [task, setTask] = useState<Task | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadTopTask();
    }, []);

    const loadTopTask = async () => {
        try {
            const t = await getTopTask();
            setTask(t);
        } catch (e) {
            console.error(e)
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
                loadTopTask(); // Load next
            }, 2000);
        }
    };

    if (loading) {
        return <div className="flex justify-center items-center h-[50vh] text-muted-foreground animate-pulse">Finding your focus...</div>
    }

    if (complete) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] animate-in zoom-in duration-500">
                <div className="bg-green-100 dark:bg-green-900/30 p-4 rounded-full mb-4">
                    <Check className="h-12 w-12 text-green-600 dark:text-green-400" />
                </div>
                <h2 className="text-2xl font-semibold text-foreground">All Clear!</h2>
                <p className="text-muted-foreground mt-2">Take a breath. You're doing great.</p>
            </div>
        )
    }

    if (!task) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
                <h2 className="text-xl font-medium text-foreground">No tasks specifically for now.</h2>
                <p className="text-muted-foreground mt-2">Capture something new or take a break.</p>
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full justify-center max-w-md mx-auto px-4 w-full pt-10 pb-24">

            <div className="mb-8 text-center space-y-1 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex justify-center mb-6">
                    <EnergySelector />
                </div>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-secondary text-secondary-foreground border border-border/50">
                    <Sparkles className="w-3 h-3 mr-1 text-yellow-500" />
                    Focus Recommendation
                </span>
                <h1 className="text-4xl font-bold tracking-tight text-foreground mt-4">
                    {task.title}
                </h1>
                <p className="text-lg text-muted-foreground mt-4 leading-relaxed">
                    {task.description || "No specific details provided."}
                </p>
            </div>

            <div className="bg-card border border-border/50 shadow-sm rounded-3xl p-6 sm:p-8 space-y-6 relative overflow-hidden group hover:shadow-md transition-all duration-300">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent" />

                <div className="flex justify-between items-center text-sm font-medium text-muted-foreground">
                    <div className="flex gap-2">
                        <span className="flex items-center text-sm font-medium text-muted-foreground bg-secondary/50 px-3 py-1 rounded-full border border-border/50">
                            🔥 {task.priorityScore}
                        </span>
                        <TwoMinuteStarter taskTitle={task.title} />
                    </div>
                    <span className="uppercase tracking-widest text-[10px] bg-secondary px-2 py-1 rounded-md">
                        Effort: {task.effortScore}/5
                    </span>
                </div>

                <div className="pt-4 flex flex-col gap-3">
                    <Button
                        size="lg"
                        className="w-full rounded-2xl h-14 text-lg font-medium shadow-none hover:translate-y-[-2px] transition-transform"
                        onClick={handleComplete}
                    >
                        <Check className="mr-2 h-5 w-5" /> Mark Complete
                    </Button>

                    <Button variant="ghost" className="w-full rounded-2xl text-muted-foreground hover:text-foreground">
                        Skip for Now <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            </div>

        </div>
    );
}
