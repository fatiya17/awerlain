"use client";

import { useState, useEffect } from "react";
import { User, Briefcase, Code2, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getUser, updateUserPersona, resetUserAccount } from "@/actions/userActions";
import { Persona } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { PERSONA_CONFIGS } from "@/lib/logic";

const PERSONAS = [
    {
        id: Persona.DEVELOPER,
        label: "Software Developer",
        icon: Code2,
        description: "Optimized for deep work, complexity management, and flow state."
    },
    {
        id: Persona.WORKER,
        label: "Knowledge Worker",
        icon: Briefcase,
        description: "Balanced for meetings, emails, and project management."
    },
    {
        id: Persona.FREELANCER,
        label: "Freelancer / Creator",
        icon: GraduationCap, // Placeholder icon
        description: "Focus on deadlines, client deliverables, and flexibility."
    }
];

export default function SettingsPage() {
    const { toast } = useToast();
    const [currentPersona, setCurrentPersona] = useState<Persona>(Persona.STUDENT);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Mock fetch user for MVP or implementation of getCurrent user logic
        // For now, default to STUDENT or stored state. 
        // We'll trust the server action to update.
    }, []);

    const handlePersonaChange = async (persona: Persona) => {
        setLoading(true);

        toast({
            title: `Identity Updated: ${PERSONA_CONFIGS[persona].label}`,
            description: "Your productivity engine has been recalibrated.",
        });

        const demoUser = await getUser();

        await updateUserPersona(persona);
        setCurrentPersona(persona);
        setLoading(false);
    };

    const handleReset = async () => {
        if (confirm("Are you sure? This will wipe all your tasks and stats!")) {
            setLoading(true);
            await resetUserAccount();
            toast({ title: "Account Reset", description: "You have a fresh start." });
            window.location.reload();
        }
    };

    return (
        <div className="max-w-2xl mx-auto pt-10 px-6 pb-24 space-y-8 animate-in fade-in duration-500">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Identity</h1>
                <p className="text-muted-foreground">Who are you being today?</p>
            </div>

            <div className="grid gap-4">
                {PERSONAS.map((p) => {
                    const Icon = p.icon;
                    const isActive = currentPersona === p.id;

                    return (
                        <button
                            key={p.id}
                            onClick={() => handlePersonaChange(p.id as Persona)}
                            disabled={loading}
                            className={cn(
                                "flex items-start gap-4 p-4 rounded-2xl border transition-all text-left relative overflow-hidden",
                                isActive
                                    ? "bg-primary/5 border-primary shadow-sm"
                                    : "bg-card border-border/50 hover:border-border hover:bg-secondary/50"
                            )}
                        >
                            <div className={cn(
                                "p-3 rounded-full mt-0.5",
                                isActive ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                            )}>
                                <Icon className="h-5 w-5" />
                            </div>

                            <div className="space-y-1">
                                <h3 className={cn("font-medium", isActive ? "text-primary" : "text-foreground")}>
                                    {p.label}
                                </h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    {p.description}
                                </p>
                            </div>

                            {isActive && (
                                <div className="absolute top-4 right-4 h-2 w-2 rounded-full bg-primary animate-pulse" />
                            )}
                        </button>
                    )
                })}
            </div>

            <div className="pt-8 border-t border-border/50">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Danger Zone</h2>
                <Button
                    variant="outline"
                    onClick={handleReset}
                    disabled={loading}
                    className="w-full text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 border-red-200 dark:border-red-900/30"
                >
                    Reset All Data
                </Button>
            </div>
        </div>
    );
}
