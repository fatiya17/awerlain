
"use client";

import { useState } from "react";
import { Zap, Coffee, Battery } from "lucide-react";
import { cn } from "@/lib/utils";
import { updateUserEnergy } from "@/actions/userActions";

interface EnergyPickerProps {
    currentEnergy: number;
    onEnergyChange?: (level: number) => void;
    compact?: boolean;
}

export function EnergyPicker({ currentEnergy, onEnergyChange, compact = false }: EnergyPickerProps) {
    const [loading, setLoading] = useState(false);

    const handleSelect = async (level: number) => {
        setLoading(true);
        // Optimistic update
        if (onEnergyChange) onEnergyChange(level);

        try {
            await updateUserEnergy("demo", level);
        } catch (e) {
            console.error("Failed to set energy");
        } finally {
            setLoading(false);
        }
    };

    const options = [
        { level: 2, label: "Low", icon: Battery, color: "text-orange-500", bg: "bg-orange-500/10", border: "border-orange-500/20" },
        { level: 5, label: "Medium", icon: Coffee, color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20" },
        { level: 8, label: "High", icon: Zap, color: "text-green-500", bg: "bg-green-500/10", border: "border-green-500/20" },
    ];

    const getEnergyState = (level: number) => {
        if (level <= 3) return options[0];
        if (level >= 7) return options[2];
        return options[1];
    };

    const activeState = getEnergyState(currentEnergy);

    return (
        <div className={cn("flex items-center gap-1 p-1 bg-secondary/30 rounded-full border border-border/50 backdrop-blur-sm", compact ? "scale-90" : "")}>
            {options.map((opt) => {
                const isActive = activeState.label === opt.label;
                return (
                    <button
                        key={opt.label}
                        onClick={() => handleSelect(opt.level)}
                        className={cn(
                            "relative flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all duration-300 text-xs font-medium",
                            isActive
                                ? `${opt.bg} ${opt.color} shadow-sm ring-1 ring-inset ${opt.border}`
                                : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                        )}
                    >
                        <opt.icon className={cn("w-3.5 h-3.5", isActive && "animate-pulse")} />
                        <span>{opt.label}</span>
                    </button>
                )
            })}
        </div>
    );
}
