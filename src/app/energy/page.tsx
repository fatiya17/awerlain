"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { EnergySelector } from "@/components/EnergySelector";
import { Battery, Sun, Moon, Sunrise, Zap, ArrowRight, CheckCircle2 } from "lucide-react";
import { getRecommendedTasks, completeTask } from "@/actions/taskActions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function EnergyPage() {
    const router = useRouter();
    const [recommendations, setRecommendations] = useState<any[]>([]);
    const [currentEnergy, setCurrentEnergy] = useState(5);
    const [isLoading, setIsLoading] = useState(true);

    const fetchRecommendations = async () => {
        setIsLoading(true);
        const result = await getRecommendedTasks();
        setCurrentEnergy(result.energyLevel);
        setRecommendations(result.tasks);
        setIsLoading(false);
    };

    useEffect(() => {
        fetchRecommendations();
    }, []);

    // Re-fetch when energy changes (EnergySelector updates DB, but we need to trigger re-fetch)
    // For MVP, we pass this handler down or add a refresh button. 
    // Actually, let's wrap EnergySelector to detect changes, or just rely on a Manual Refresh button for now.
    // Better UX: Pass a callback to EnergySelector if we control it, but it's a separate component.
    // Hack: Add a dedicated "Refresh Suggestions" button or rely on user navigating back/forth.
    // Optimistic re-fetch:
    const handleRefresh = () => {
        setTimeout(fetchRecommendations, 500); // Wait for DB update
    };

    return (
        <div className="max-w-2xl mx-auto pt-12 md:pt-16 pb-24 px-4 md:px-6 space-y-8 md:space-y-12 animate-in fade-in duration-700">
            {/* Header */}
            <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center p-4 bg-secondary rounded-full mb-4">
                    <Battery className="h-8 w-8 text-primary" />
                </div>
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">Energy Adaptive</h1>
                <p className="text-base md:text-lg text-muted-foreground font-light max-w-md mx-auto">
                    Align your work with your biological rhythm. We'll suggest tasks that match your current capacity.
                </p>
            </div>

            {/* Main Selector */}
            <div className="flex flex-col items-center gap-6 md:gap-8">
                <EnergySelector onChange={fetchRecommendations} />
                <p className="text-xs text-muted-foreground text-center max-w-xs">
                    Tap an energy level above to update recommendations.
                </p>
            </div>

            {/* Recommendations Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <Zap className="h-4 w-4 text-yellow-500" />
                        Recommended for You ({recommendations.length})
                    </h2>
                    <Button variant="ghost" size="sm" onClick={fetchRecommendations} disabled={isLoading}>
                        {isLoading ? "Refreshing..." : "Refresh"}
                    </Button>
                </div>

                {recommendations.length === 0 && !isLoading ? (
                    <div className="text-center py-12 bg-secondary/20 rounded-2xl border border-dashed border-border/50">
                        <p className="text-muted-foreground">No tasks match this energy level right now.</p>
                        <p className="text-xs text-muted-foreground mt-1">Maybe take a break?</p>
                    </div>
                ) : (
                    <div className="grid gap-3">
                        {recommendations.map((task) => (
                            <div key={task.id} className="group flex items-start gap-4 p-4 bg-card rounded-2xl border border-border/40 hover:border-primary/20 hover:shadow-md transition-all">
                                <div className="mt-1">
                                    <div className={cn(
                                        "h-2 w-2 rounded-full",
                                        task.effortScore >= 4 ? "bg-red-500" : task.effortScore <= 2 ? "bg-green-500" : "bg-yellow-500"
                                    )} title={`Effort: ${task.effortScore} /5`} />
                                </div >
                                <div className="flex-1 space-y-1">
                                    <h3 className="font-medium text-foreground">{task.title}</h3>
                                    {task.description && (
                                        <p className="text-sm text-muted-foreground line-clamp-1">{task.description}</p>
                                    )}
                                    <div className="flex items-center gap-2 mt-2">
                                        <span className="text-[10px] px-2 py-0.5 bg-secondary rounded-md font-medium text-muted-foreground uppercase tracking-wider">
                                            {task.category?.replace('_', ' ') || 'TASK'}
                                        </span>
                                        {task.deadline && (
                                            <span className="text-[10px] text-muted-foreground">
                                                Due {new Date(task.deadline).toLocaleDateString()}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => router.push(`/?taskId=${task.id}&focus=true`)}
                                >
                                    Start <ArrowRight className="ml-1 h-3 w-3" />
                                </Button>
                            </div >
                        ))}
                    </div >
                )}
            </div >
        </div >
    );
}
