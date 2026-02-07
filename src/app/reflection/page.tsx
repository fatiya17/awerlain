"use client";

import { useEffect, useState } from "react";
import { getWeeklyInsights, getMomentumStats } from "@/actions/reflectionActions";
// import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
// import { Progress } from "@/components/ui/progress";
import { AlertTriangle, TrendingUp, CheckCircle2, Brain, Zap, Clock, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ReflectionPage() {
    const [insightsData, setInsightsData] = useState<any>(null);
    const [momentumStats, setMomentumStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            setLoading(true);
            const [insights, stats] = await Promise.all([
                getWeeklyInsights(),
                getMomentumStats()
            ]);
            setInsightsData(insights);
            setMomentumStats(stats);
            setLoading(false);
        }
        loadData();
    }, []);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                <p className="text-muted-foreground animate-pulse">Analyzing your performance...</p>
            </div>
        );
    }

    const { stats, insights } = insightsData || {};

    return (
        <div className="max-w-md md:max-w-4xl mx-auto pt-10 pb-24 px-6 space-y-8 animate-in fade-in duration-700">
            {/* Header */}
            <div className="space-y-1 text-center md:text-left">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Weekly Reflection</h1>
                <p className="text-muted-foreground">Data-driven feedback on your execution patterns</p>
            </div>

            {/* 1. METRICS GRID */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <MetricCard
                    label="Completion Rate"
                    value={`${stats?.completionRate || 0}%`}
                    icon={<CheckCircle2 className="h-4 w-4 text-green-500" />}
                />
                <MetricCard
                    label="Focus Hours"
                    value={`${stats?.focusHours || 0}h`}
                    icon={<Clock className="h-4 w-4 text-blue-500" />}
                />
                <MetricCard
                    label="Deep Work Ratio"
                    value={`${stats?.deepWorkRatio || 0}%`}
                    icon={<Brain className="h-4 w-4 text-purple-500" />}
                />
                <MetricCard
                    label="Tasks Skipped"
                    value={stats?.skipCount || 0}
                    icon={<AlertTriangle className="h-4 w-4 text-orange-500" />}
                    trend={stats?.skipCount > 5 ? "High Impulsivity" : "Good Focus"}
                />
            </div>

            {/* 2. ADAPTIVE STRATEGY & PATTERNS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* Left: Strategy (Wide) */}
                <div className="md:col-span-3">
                    {insights?.strategy ? (
                        <div className="bg-gradient-to-r from-primary/10 to-transparent p-6 rounded-3xl border border-primary/20 relative overflow-hidden">
                            <Zap className="absolute top-0 right-0 h-24 w-24 text-primary/5 -mr-4 -mt-4 rotate-12" />
                            <h3 className="text-sm font-bold text-primary uppercase tracking-wider mb-2 flex items-center gap-2">
                                <Zap className="h-4 w-4" /> Next Week's Strategy
                            </h3>
                            <p className="text-lg md:text-xl font-medium text-foreground leading-relaxed">
                                "{insights.strategy}"
                            </p>
                        </div>
                    ) : (
                        <div className="p-8 text-center border border-dashed border-border/50 rounded-3xl bg-secondary/20">
                            <p className="text-muted-foreground">Not enough data to generate strategy yet.</p>
                        </div>
                    )}
                </div>

                {/* Left: Behavioral Patterns */}
                <div className="md:col-span-2 space-y-4">
                    <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider px-1">Detected Patterns</h2>

                    {insights?.patterns?.length > 0 ? (
                        <div className="space-y-3">
                            {insights.patterns.map((pattern: any, i: number) => (
                                <div key={i} className="group p-5 rounded-2xl border border-border/50 bg-card hover:border-primary/30 transition-all">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className={cn(
                                                    "w-2 h-2 rounded-full",
                                                    pattern.type === 'positive' ? "bg-green-500" :
                                                        pattern.type === 'warning' ? "bg-orange-500" : "bg-blue-500"
                                                )} />
                                                <h3 className="font-semibold text-foreground">{pattern.title}</h3>
                                            </div>
                                            <p className="text-sm text-muted-foreground">{pattern.description}</p>
                                        </div>
                                    </div>

                                    {/* Actionable Fix */}
                                    {pattern.action && (
                                        <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between">
                                            <p className="text-xs font-medium text-primary flex items-center gap-1.5">
                                                <TrendingUp className="h-3.5 w-3.5" />
                                                Suggestion: {pattern.action}
                                            </p>
                                            <button className="text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-lg font-medium hover:bg-primary hover:text-primary-foreground transition-colors">
                                                Apply
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground italic px-1">No strong patterns detected yet.</p>
                    )}
                </div>

                {/* Right: Execution Flags */}
                <div className="space-y-6">
                    {/* Top Blockers */}
                    <div>
                        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-1">Top Blockers</h2>
                        <div className="bg-card rounded-2xl border border-border/50 p-4 space-y-3">
                            {insights?.flags?.topBlockers?.length > 0 ? (
                                insights.flags.topBlockers.map((blocker: string, i: number) => (
                                    <div key={i} className="flex items-center gap-3 text-sm">
                                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center text-xs font-bold">
                                            {i + 1}
                                        </span>
                                        <span className="text-foreground/80">{blocker}</span>
                                    </div>
                                ))
                            ) : (
                                <p className="text-xs text-muted-foreground">No blockers recorded.</p>
                            )}
                        </div>
                    </div>

                    {/* Estimation Gaps */}
                    <div>
                        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-1">Estimation Gaps</h2>
                        <div className="space-y-2">
                            {insights?.flags?.overestimated?.map((task: string, i: number) => (
                                <div key={i} className="bg-yellow-500/5 border border-yellow-500/20 p-3 rounded-xl">
                                    <p className="text-xs font-bold text-yellow-600 mb-0.5">Overestimated (Fear?)</p>
                                    <p className="text-xs text-foreground/80 line-clamp-1">{task}</p>
                                </div>
                            ))}
                            {insights?.flags?.underestimated?.map((task: string, i: number) => (
                                <div key={i} className="bg-blue-500/5 border border-blue-500/20 p-3 rounded-xl">
                                    <p className="text-xs font-bold text-blue-600 mb-0.5">Underestimated (Optimism?)</p>
                                    <p className="text-xs text-foreground/80 line-clamp-1">{task}</p>
                                </div>
                            ))}
                            {(!insights?.flags?.overestimated?.length && !insights?.flags?.underestimated?.length) && (
                                <p className="text-xs text-muted-foreground px-1">Your estimations are spot on.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function MetricCard({ label, value, icon, trend }: { label: string, value: string | number, icon: any, trend?: string }) {
    return (
        <div className="bg-card p-4 rounded-2xl border border-border/50 flex flex-col justify-between h-28">
            <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-full bg-secondary text-foreground/70">
                    {icon}
                </div>
                <span className="text-[10px] md:text-xs text-muted-foreground font-medium uppercase tracking-wider">{label}</span>
            </div>
            <div>
                <p className="text-2xl md:text-3xl font-bold text-foreground">{value}</p>
                {trend && <p className="text-[10px] text-muted-foreground mt-1">{trend}</p>}
            </div>
        </div>
    )
}
