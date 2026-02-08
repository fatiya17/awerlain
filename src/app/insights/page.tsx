import { getWeeklyInsights } from "@/actions/reflectionActions";
import { TrendingUp, CheckCircle2, AlertCircle, Lightbulb, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

export const dynamic = 'force-dynamic';

async function getInsights() {
    const data = await getWeeklyInsights();
    return data;
}

export default async function InsightsPage() {
    const data = await getInsights();

    if (!data) {
        return (
            <div className="max-w-md mx-auto pt-10 pb-24 px-6">
                <h1 className="text-3xl font-bold tracking-tight text-foreground mb-6">Insights</h1>
                <p className="text-muted-foreground">No data available yet. Complete some tasks to see your insights!</p>
            </div>
        );
    }

    const { insights, tasks = [] } = data;
    const stats = data.stats || {
        totalTasks: 0,
        completedTasks: 0,
        completionRate: 0,
        averageEffort: 0,
        categoryBreakdown: { deepWork: 0, shallowWork: 0, chore: 0 }
    };

    const getInsightIcon = (type: string) => {
        switch (type) {
            case "positive": return <CheckCircle2 className="h-5 w-5 text-green-500" />;
            case "warning": return <AlertCircle className="h-5 w-5 text-yellow-500" />;
            default: return <Lightbulb className="h-5 w-5 text-blue-500" />;
        }
    };

    return (
        <div className="max-w-md md:max-w-5xl mx-auto pt-10 pb-24 px-6 space-y-8">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Weekly Insights</h1>
                <p className="text-muted-foreground">Your productivity patterns</p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <MetricCard
                    label="Total Tasks"
                    value={stats.totalTasks}
                    icon={<BarChart3 className="h-4 w-4 text-primary" />}
                />
                <MetricCard
                    label="Completed"
                    value={stats.completedTasks}
                    icon={<CheckCircle2 className="h-4 w-4 text-green-500" />}
                />
                <MetricCard
                    label="Completion Rate"
                    value={`${stats.completionRate}%`}
                    icon={<TrendingUp className="h-4 w-4 text-blue-500" />}
                />
                <MetricCard
                    label="Avg Effort"
                    value={`${stats.averageEffort}/5`}
                    icon={<Lightbulb className="h-4 w-4 text-orange-500" />}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Left Column: Categories & Recent Wins */}
                <div className="md:col-span-5 space-y-6">
                    {/* Category Breakdown */}
                    <div className="bg-card p-6 rounded-2xl border border-border/50 space-y-4">
                        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Task Categories</h2>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-foreground">Deep Work</span>
                                <div className="flex items-center gap-2">
                                    <div className="w-32 h-2 bg-secondary rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-purple-500"
                                            style={{ width: `${stats.totalTasks > 0 ? (stats.categoryBreakdown.deepWork / stats.totalTasks) * 100 : 0}%` }}
                                        />
                                    </div>
                                    <span className="text-sm font-medium text-muted-foreground w-8 text-right">
                                        {stats.categoryBreakdown.deepWork}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm text-foreground">Shallow Work</span>
                                <div className="flex items-center gap-2">
                                    <div className="w-32 h-2 bg-secondary rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-blue-500"
                                            style={{ width: `${stats.totalTasks > 0 ? (stats.categoryBreakdown.shallowWork / stats.totalTasks) * 100 : 0}%` }}
                                        />
                                    </div>
                                    <span className="text-sm font-medium text-muted-foreground w-8 text-right">
                                        {stats.categoryBreakdown.shallowWork}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-sm text-foreground">Chores</span>
                                <div className="flex items-center gap-2">
                                    <div className="w-32 h-2 bg-secondary rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gray-500"
                                            style={{ width: `${stats.totalTasks > 0 ? (stats.categoryBreakdown.chore / stats.totalTasks) * 100 : 0}%` }}
                                        />
                                    </div>
                                    <span className="text-sm font-medium text-muted-foreground w-8 text-right">
                                        {stats.categoryBreakdown.chore}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Recent Completed Tasks */}
                    {tasks.length > 0 && (
                        <div className="space-y-4">
                            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Recent Wins</h2>
                            <div className="space-y-2">
                                {tasks.map((task: any) => (
                                    <div key={task.id} className="flex items-center gap-3 p-3 bg-secondary/30 rounded-xl">
                                        <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                                        <span className="text-sm text-foreground line-through opacity-75">{task.title}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column: AI Insights */}
                <div className="md:col-span-7 space-y-4">
                    <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">AI Insights</h2>

                    {insights?.patterns && insights.patterns.length > 0 ? (
                        <div className="space-y-3">
                            {insights.patterns.map((insight: any, index: number) => (
                                <div
                                    key={index}
                                    className="group p-5 rounded-2xl border border-border/50 bg-card hover:border-primary/30 transition-all"
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="space-y-1 w-full">
                                            <div className="flex items-center gap-2">
                                                <span className={cn(
                                                    "w-2 h-2 rounded-full",
                                                    insight.type === 'positive' ? "bg-green-500" :
                                                        insight.type === 'warning' ? "bg-orange-500" : "bg-blue-500"
                                                )} />
                                                <h3 className="font-semibold text-foreground">{insight.title}</h3>
                                            </div>
                                            <p className="text-sm text-muted-foreground leading-relaxed">{insight.description}</p>

                                            {/* Actionable Fix */}
                                            {insight.actionable && (
                                                <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between">
                                                    <p className="text-xs font-medium text-primary flex items-center gap-1.5">
                                                        <TrendingUp className="h-3.5 w-3.5" />
                                                        Suggestion: {insight.action}
                                                    </p>
                                                    <button className="text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-lg font-medium hover:bg-primary hover:text-primary-foreground transition-colors">
                                                        Apply
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-8 text-center border border-dashed border-border/50 rounded-2xl">
                            <p className="text-muted-foreground">No specific patterns detected yet.</p>
                        </div>
                    )}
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
