"use client";

import { useState } from "react";
import { Wand2, ArrowRight, CheckCircle2, Split, Save, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { generateBreakdown, createTaskFromBreakdown } from "@/actions/taskActions";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export default function BreakdownPage() {
    const [input, setInput] = useState("");
    const [isThinking, setIsThinking] = useState(false);
    const [steps, setSteps] = useState<{ text: string; completed: boolean }[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const router = useRouter();

    const handleBreakdown = async () => {
        if (!input.trim()) return;
        setIsThinking(true);
        setSteps([]); // Clear previous

        const result = await generateBreakdown(input);

        if (result.success && result.steps) {
            setSteps(result.steps.map((s: string) => ({ text: s, completed: false })));
        }

        setIsThinking(false);
    };

    const toggleStep = (index: number) => {
        const newSteps = [...steps];
        newSteps[index].completed = !newSteps[index].completed;
        setSteps(newSteps);
    };

    const handleSave = async () => {
        setIsSaving(true);
        const result = await createTaskFromBreakdown(input, steps.map(s => s.text));
        if (result.success) {
            router.push("/tasks");
        }
        setIsSaving(false);
    };

    const progress = steps.length > 0
        ? Math.round((steps.filter(s => s.completed).length / steps.length) * 100)
        : 0;

    return (
        <div className="max-w-2xl mx-auto pt-12 md:pt-16 pb-24 px-4 md:px-6 space-y-8 md:space-y-12 animate-in fade-in duration-700">
            {/* Header */}
            <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center p-4 bg-secondary rounded-full mb-4">
                    <Wand2 className="h-8 w-8 text-primary" />
                </div>
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">Task Decomposer</h1>
                <p className="text-base md:text-lg text-muted-foreground font-light max-w-md mx-auto">
                    Turn "overwhelming" into "done". AI breaks your big goal into tiny, startable steps.
                </p>
            </div>

            {/* Input Section */}
            <div className="space-y-4">
                <div className="flex gap-2">
                    <Input
                        placeholder="What needs to be done? (e.g., 'Finish Intern Report')"
                        className="h-12 md:h-14 text-base md:text-lg px-4 md:px-6 rounded-2xl bg-secondary/30 border-transparent focus:bg-background transition-colors"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleBreakdown()}
                    />
                    <Button
                        size="lg"
                        className="h-12 w-12 md:h-14 md:w-14 rounded-2xl shrink-0"
                        onClick={handleBreakdown}
                        disabled={!input || isThinking}
                    >
                        {isThinking ? <Wand2 className="h-6 w-6 animate-spin" /> : <ArrowRight className="h-6 w-6" />}
                    </Button>
                </div>
            </div>

            {/* Results */}
            {steps.length > 0 && (
                <div className="bg-card border border-border/50 rounded-3xl p-6 md:p-8 space-y-6 md:space-y-8 animate-in slide-in-from-bottom-4 shadow-xl shadow-black/5">

                    {/* Progress Header */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-lg flex items-center gap-2">
                                <Split className="h-5 w-5 text-muted-foreground" />
                                Action Plan
                            </h3>
                            <span className="text-sm font-medium text-primary">{progress}% Complete</span>
                        </div>
                        {/* Progress Bar */}
                        <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                            <div
                                className="h-full bg-primary transition-all duration-500 ease-out"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    </div>

                    {/* Step List */}
                    <div className="space-y-2">
                        {steps.map((step, i) => (
                            <div
                                key={i}
                                onClick={() => toggleStep(i)}
                                className={cn(
                                    "flex items-center gap-4 p-4 rounded-xl transition-all duration-200 cursor-pointer border border-transparent select-none",
                                    step.completed
                                        ? "bg-primary/5 border-primary/10"
                                        : "bg-secondary/20 hover:bg-secondary/40"
                                )}
                            >
                                <div className={cn(
                                    "flex-shrink-0 h-6 w-6 rounded-full border-2 flex items-center justify-center transition-colors",
                                    step.completed
                                        ? "border-primary bg-primary text-primary-foreground"
                                        : "border-muted-foreground/30 text-transparent"
                                )}>
                                    <CheckCircle2 className="h-4 w-4" />
                                </div>
                                <span className={cn(
                                    "text-base font-medium transition-all",
                                    step.completed ? "text-muted-foreground line-through decoration-muted-foreground/50" : "text-foreground"
                                )}>
                                    {step.text}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Action Footer */}
                    <div className="pt-4 border-t border-border/30 flex flex-col-reverse md:flex-row gap-3">
                        <Button
                            variant="outline"
                            className="flex-1 h-12 rounded-xl text-muted-foreground hover:text-foreground"
                            onClick={() => setSteps([])}
                        >
                            Reset
                        </Button>
                        <Button
                            className="flex-[2] h-12 rounded-xl text-base font-medium"
                            onClick={handleSave}
                            disabled={isSaving}
                        >
                            {isSaving ? "Saving..." : (
                                <>
                                    <Save className="mr-2 h-4 w-4" /> Save as Task
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
