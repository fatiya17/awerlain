
import { cn } from "@/lib/utils";
import { TrendingUp, AlertCircle, Clock, Diamond, ArrowDown } from "lucide-react";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

interface PriorityBadgeProps {
    score: number;
    breakdown?: {
        urgency: number;
        impact: number;
        strategy: number;
        staleness: number;
        effortPenalty: number;
    };
    showLabel?: boolean;
}

export function PriorityBadge({ score, breakdown, showLabel = false }: PriorityBadgeProps) {
    let colorClass = "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300";
    let Icon = Clock;
    let label = "Low";

    if (score >= 80) {
        colorClass = "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300";
        Icon = AlertCircle;
        label = "Critical";
    } else if (score >= 50) {
        colorClass = "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300";
        Icon = TrendingUp;
        label = "High";
    } else if (score >= 30) {
        colorClass = "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300";
        Icon = Clock;
        label = "Medium";
    }

    return (
        <TooltipProvider>
            <Tooltip delayDuration={300}>
                <TooltipTrigger asChild>
                    <div className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border cursor-help transition-all", colorClass)}>
                        <Icon className="w-3.5 h-3.5" />
                        {(showLabel || score >= 80) && <span>{label}</span>}
                        <span className="opacity-70 text-[10px] ml-0.5">{score.toFixed(0)}</span>
                    </div>
                </TooltipTrigger>
                <TooltipContent className="p-3 text-xs max-w-[200px]">
                    <div className="font-semibold mb-2 border-b pb-1">Priority Score: {score.toFixed(0)}</div>
                    <div className="space-y-1">
                        {breakdown ? (
                            <>
                                <div className="flex justify-between w-full gap-4"><span>🔥 Urgency</span> <span>+{breakdown.urgency}</span></div>
                                <div className="flex justify-between w-full gap-4"><span>💎 Impact</span> <span>+{breakdown.impact}</span></div>
                                <div className="flex justify-between w-full gap-4"><span>♟️ Strategy</span> <span>+{breakdown.strategy}</span></div>
                                {breakdown.staleness > 0 && <div className="flex justify-between w-full gap-4 text-amber-500"><span>⏳ Staleness</span> <span>+{breakdown.staleness}</span></div>}
                                {breakdown.effortPenalty > 0 && <div className="flex justify-between w-full gap-4 text-red-400"><span>🐘 Effort</span> <span>-{breakdown.effortPenalty}</span></div>}
                            </>
                        ) : (
                            <p>Calculated based on deadline, impact, and strategy.</p>
                        )}
                    </div>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
}
