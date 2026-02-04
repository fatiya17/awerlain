"use client";

import { useState } from "react";
import { Battery, BatteryCharging, BatteryLow, BatteryMedium, BatteryFull } from "lucide-react";
import { Button } from "@/components/ui/button";
import { updateUserEnergy } from "@/actions/userActions";
import { cn } from "@/lib/utils";

export function EnergySelector() {
    const [energy, setEnergy] = useState(5);
    const [loading, setLoading] = useState(false);

    // In real app, we fetch initial energy from user context

    const handleSetEnergy = async (level: number) => {
        setEnergy(level);
        setLoading(true);
        await updateUserEnergy("demo", level);
        setLoading(false);
    };

    // UI for Energy Levels
    const levels = [
        { val: 2, icon: BatteryLow, label: "Low", color: "text-red-500 bg-red-50" },
        { val: 5, icon: BatteryMedium, label: "Medium", color: "text-yellow-500 bg-yellow-50" },
        { val: 8, icon: BatteryFull, label: "High", color: "text-green-500 bg-green-50" },
    ];

    return (
        <div className="flex items-center gap-2 p-1 bg-secondary/30 rounded-full border border-border/50 backdrop-blur-sm">
            {levels.map((l) => {
                const Icon = l.icon;
                const isActive = (energy >= l.val - 1 && energy <= l.val + 1);

                return (
                    <button
                        key={l.val}
                        onClick={() => handleSetEnergy(l.val)}
                        className={cn(
                            "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all",
                            isActive ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:bg-background/50"
                        )}
                    >
                        <Icon className={cn("w-3 h-3", isActive ? l.color.split(" ")[0] : "text-muted-foreground")} />
                        {l.label}
                    </button>
                )
            })}
        </div>
    );
}
