"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, SendHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { processTaskInput } from "@/actions/taskActions";

export function CaptureForm() {
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    // Auto-resize textarea logic could go here, or use a library. 
    // For MVP, simple textarea.

    const handleSubmit = async () => {
        if (!input.trim()) return;
        setIsLoading(true);

        try {
            await processTaskInput(input);
            setInput("");
            router.push("/"); // Redirect to Focus view after capture
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto h-[80vh] flex flex-col justify-center px-6">
            <div className="space-y-6 animate-in slide-in-from-bottom-8 duration-700">
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Clear your mind.</h1>
                    <p className="text-muted-foreground">What's on your plate?</p>
                </div>

                <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-1000"></div>
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="e.g. Finish the quarterly report by Friday..."
                        className="relative w-full h-40 bg-card p-6 rounded-2xl border-none shadow-sm resize-none text-lg placeholder:text-muted-foreground/50 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                        autoFocus
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSubmit();
                            }
                        }}
                    />
                </div>

                <div className="flex justify-end">
                    <Button
                        onClick={handleSubmit}
                        disabled={isLoading || !input.trim()}
                        size="icon"
                        className="rounded-full h-12 w-12 shadow-lg hover:scale-105 transition-all duration-300"
                    >
                        {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <SendHorizontal className="h-5 w-5" />}
                    </Button>
                </div>
            </div>
        </div>
    );
}
