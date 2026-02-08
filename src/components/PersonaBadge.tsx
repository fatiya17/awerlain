"use client";
import { Persona } from "@/lib/types";
import { PERSONA_CONFIGS } from "@/lib/logic";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Settings2 } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { updateUserPersona } from "@/actions/userActions";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

export function PersonaBadge({ currentPersona }: { currentPersona: Persona }) {
    const { toast } = useToast();
    // Safety check if persona is invalid
    const config = PERSONA_CONFIGS[currentPersona] || PERSONA_CONFIGS[Persona.STUDENT];
    const router = useRouter();

    const handleSelect = async (persona: Persona) => {
        const newConfig = PERSONA_CONFIGS[persona];

        // Immediate Feedback
        toast({
            title: `Mode Switched: ${newConfig.label}`,
            description: "Re-ranking your tasks based on this identity...",
        });

        await updateUserPersona("demo-user", persona);
        router.refresh(); // Refresh to update logic/UI
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Badge variant="outline" className="cursor-pointer hover:bg-muted gap-1.5 pr-2 pl-2 py-1 h-7 border-border/60 bg-background/50 backdrop-blur-sm transition-colors">
                    <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider hidden sm:inline-block">Mode</span>
                    <span className="text-xs font-semibold text-foreground line-clamp-1 max-w-[100px]">{config.label}</span>
                    <Settings2 className="w-3 h-3 text-muted-foreground ml-0.5 opacity-50" />
                </Badge>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 p-1">
                <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider border-b border-border/50 mb-1">
                    Select Persona
                </div>
                {Object.values(PERSONA_CONFIGS).map((p) => (
                    <DropdownMenuItem
                        key={p.key}
                        onClick={() => handleSelect(p.key)}
                        className={cn("gap-2 cursor-pointer py-2", currentPersona === p.key && "bg-accent text-accent-foreground")}
                    >
                        <div className="flex flex-col gap-0.5">
                            <span className="text-sm font-medium">{p.label}</span>
                            <span className="text-[10px] text-muted-foreground line-clamp-1 opacity-80">{p.description}</span>
                        </div>
                        {currentPersona === p.key && <span className="ml-auto text-xs font-bold text-primary">✓</span>}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
