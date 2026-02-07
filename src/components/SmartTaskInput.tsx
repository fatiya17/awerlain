"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight, Loader2 } from "lucide-react";
import { processTaskInput } from "@/actions/taskActions";

interface Subtask {
    title: string;
}

interface TaskResult {
    title: string;
    description: string;
    effortScore: number;
    deadline?: string;
    subtasks?: (string | Subtask)[];
}

export function SmartTaskInput() {
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [lastResult, setLastResult] = useState<TaskResult | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        setIsLoading(true);
        setLastResult(null);

        try {
            const result = await processTaskInput(input);
            if (result.success) {
                setLastResult(result.task);
                setInput("");
            } else {
                console.error(result.error);
            }
        } catch (e) {
            console.error("Submission error", e);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto space-y-4">
            <form onSubmit={handleSubmit} className="relative group">
                <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="What do you need to get done? (e.g., 'Finish physics report by Friday')"
                    className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500/50 rounded-2xl p-6 pr-12 shadow-sm hover:shadow-md transition-all resize-none h-32 text-lg text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
                    disabled={isLoading}
                />
                <div className="absolute bottom-4 right-4 flex space-x-2">
                    <Button
                        type="submit"
                        size="icon"
                        disabled={!input.trim() || isLoading}
                        className="rounded-full bg-indigo-600 hover:bg-indigo-700 text-white w-10 h-10 shadow-lg shadow-indigo-500/30 transition-all hover:scale-105"
                    >
                        {isLoading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <ArrowRight className="w-5 h-5" />
                        )}
                        <span className="sr-only">Submit</span>
                    </Button>
                </div>
            </form>

            {/* Result Preview (Temporary MVP) */}
            {lastResult && (
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-emerald-100 dark:border-emerald-900 animate-in fade-in slide-in-from-bottom-4">
                    <div className="flex items-start justify-between mb-4">
                        <div>
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                                {lastResult.title}
                                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 font-medium">
                                    Score: {lastResult.effortScore}/5
                                </span>
                            </h3>
                            <p className="text-slate-500 text-sm mt-1">{lastResult.description}</p>
                        </div>
                        {lastResult.deadline && (
                            <div className="text-xs font-mono text-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1 rounded">
                                {new Date(lastResult.deadline).toLocaleDateString()}
                            </div>
                        )}
                    </div>
                    {lastResult.subtasks && lastResult.subtasks.length > 0 && (
                        <div className="space-y-2">
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Suggested Steps</p>
                            <ul className="space-y-1">
                                {lastResult.subtasks.map((st: any, i: number) => (
                                    <li key={i} className="flex items-center text-sm text-slate-700 dark:text-slate-300">
                                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mr-2" />
                                        {typeof st === 'string' ? st : st.title}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 text-xs text-center text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Task captured and prioritized
                    </div>
                </div>
            )}

            <div className="text-center">
                <p className="text-xs text-slate-400 flex items-center justify-center gap-1">
                    <Sparkles className="w-3 h-3 text-indigo-400" />
                    AI-powered task breakdown & prioritization
                </p>
            </div>
        </div>
    );
}
