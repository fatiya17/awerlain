"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Loader2, SendHorizontal, Brain, Zap, FileText, ChevronDown, ChevronUp, Mic, Trash2, Camera, Image as ImageIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { processTaskInput, createTaskFromStructuredData } from "@/actions/taskActions";
import { extractTasksFromImage } from "@/actions/extractActions";
import { cn } from "@/lib/utils";

// Types matching the backend Action
type Category = 'DEEP_WORK' | 'SHALLOW_WORK' | 'CHORE';
type Impact = 'low' | 'medium' | 'high';
type Duration = '5m' | '15m' | '30m' | '60m+';

export function CaptureForm() {
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [isFocused, setIsFocused] = useState(false);

    // LAYER 1 ATTRIBUTES
    const [category, setCategory] = useState<Category | null>(null);
    const [duration, setDuration] = useState<Duration | null>(null);

    // LAYER 2 ATTRIBUTES
    const [impact, setImpact] = useState<Impact>('medium');
    const [energyLevel, setEnergyLevel] = useState<number | undefined>(undefined); // 1-10
    const [deadline, setDeadline] = useState<string>("");

    // RECORDING & IMAGE STATE
    const [isRecording, setIsRecording] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const clearImage = () => {
        setSelectedFile(null);
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleExtractTasks = async () => {
        if (!input.trim() && !selectedFile) return;
        setIsLoading(true);

        try {
            // CASE 1: IMAGE INPUT (Vision)
            if (selectedFile) {
                const formData = new FormData();
                formData.append("file", selectedFile);

                const result = await extractTasksFromImage(formData);
                if (result.success && result.tasks) {
                    // Create tasks from structured data
                    await Promise.all(result.tasks.map(task => createTaskFromStructuredData(task)));
                }
            }
            // CASE 2: TEXT INPUT (Gemini Parser)
            else {
                // Map Duration to Effort Score (Heuristic)
                let effortScore = 3;
                if (duration === '5m') effortScore = 1;
                if (duration === '15m') effortScore = 2;
                if (duration === '30m') effortScore = 3;
                if (duration === '60m+') effortScore = 5;

                // Prepare Overrides
                const overrides = {
                    category: category || undefined,
                    effortScore: duration ? effortScore : undefined,
                    impact: impact,
                    deadline: deadline ? new Date(deadline) : undefined,
                    energyLevel: energyLevel
                };

                await processTaskInput(input, overrides);
            }

            // RESET
            setInput("");
            setCategory(null);
            setDuration(null);
            setImpact('medium');
            setDeadline("");
            setIsExpanded(false);
            clearImage();

            router.push("/");
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md md:max-w-2xl mx-auto min-h-[80vh] flex flex-col justify-center px-4 md:px-6 py-10 transition-all duration-500">
            <div className="space-y-6 animate-in slide-in-from-bottom-8 duration-700">

                {/* HEADLINE */}
                <div className="space-y-2 text-center md:text-left">
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Smart Capture</h1>
                    <p className="text-muted-foreground">What's the mission?</p>
                </div>

                {/* MAIN INPUT CONTAINER */}
                <div className={cn(
                    "relative group bg-card border rounded-3xl shadow-sm transition-all duration-300 overflow-hidden",
                    // Dynamic Ring Logic: Active if focused OR expanded
                    (isFocused || isExpanded) ? "ring-2 ring-primary/30 border-primary/30 shadow-md" : "hover:border-primary/20 hover:shadow-md"
                )}>
                    {/* IMAGE PREVIEW */}
                    {imagePreview && (
                        <div className="relative w-full h-48 bg-muted/50 border-b border-border">
                            <img src={imagePreview} alt="Preview" className="w-full h-full object-cover opacity-80" />
                            <button
                                onClick={clearImage}
                                className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white p-1.5 rounded-full backdrop-blur-sm transition-all"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    )}

                    {/* LAYER 1: TEXT INPUT & QUICK TAGS */}
                    <div className="p-6 pb-4">
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onFocus={() => setIsFocused(true)}
                            onBlur={() => setIsFocused(false)}
                            placeholder={selectedFile ? "Add context to this image..." : "e.g. Write report for client..."}
                            className="w-full bg-transparent border-none resize-none text-lg placeholder:text-muted-foreground/50 focus:outline-none min-h-[4rem]"
                            rows={2}
                            autoFocus
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleExtractTasks();
                                }
                            }}
                        />

                        {/* QUICK TAGS ROW */}
                        <div className="flex flex-wrap items-center gap-2 mt-4">
                            {/* CATEGORY SELECTORS */}
                            <button
                                onClick={() => setCategory('DEEP_WORK')}
                                className={cn("flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium border transition-all",
                                    category === 'DEEP_WORK' ? "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300" : "bg-muted/30 border-transparent hover:bg-muted")}
                            >
                                <Brain className="w-3.5 h-3.5" /> Deep
                            </button>
                            <button
                                onClick={() => setCategory('SHALLOW_WORK')}
                                className={cn("flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium border transition-all",
                                    category === 'SHALLOW_WORK' ? "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300" : "bg-muted/30 border-transparent hover:bg-muted")}
                            >
                                <Zap className="w-3.5 h-3.5" /> Quick
                            </button>
                            <button
                                onClick={() => setCategory('CHORE')}
                                className={cn("flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium border transition-all",
                                    category === 'CHORE' ? "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300" : "bg-muted/30 border-transparent hover:bg-muted")}
                            >
                                <FileText className="w-3.5 h-3.5" /> Admin
                            </button>

                            <div className="w-px h-6 bg-border mx-2 hidden md:block" />

                            {/* TIME SELECTOR */}
                            {['5m', '15m', '30m', '60m+'].map((t) => (
                                <button
                                    key={t}
                                    onClick={() => setDuration(t as Duration)}
                                    className={cn(
                                        "px-3 py-2 rounded-full text-xs transition-colors",
                                        duration === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted/50"
                                    )}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* LAYER 2: EXPANDABLE ADVANCED ATTRIBUTES */}
                    {isExpanded && (
                        <div className="px-6 pb-6 pt-4 space-y-6 animate-in slide-in-from-top-2 duration-300 border-t border-dashed border-border/60 bg-secondary/5">

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* IMPACT SELECTOR */}
                                <div className="space-y-3">
                                    <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Impact</label>
                                    <div className="flex gap-2">
                                        {(['low', 'medium', 'high'] as Impact[]).map((lvl) => (
                                            <button
                                                key={lvl}
                                                onClick={() => setImpact(lvl)}
                                                className={cn(
                                                    "flex-1 py-2 rounded-lg text-xs font-semibold border transition-all capitalize",
                                                    impact === lvl
                                                        ? "bg-foreground text-background border-foreground shadow-sm"
                                                        : "bg-background border-border hover:bg-muted"
                                                )}
                                            >
                                                {lvl}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* DEADLINE PICKER */}
                                <div className="space-y-3">
                                    <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Deadline</label>
                                    <input
                                        type="date"
                                        className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-primary outline-none h-[34px]"
                                        value={deadline}
                                        onChange={(e) => setDeadline(e.target.value)}
                                    />
                                </div>
                            </div>

                            {/* ENERGY SELECTOR (VISUAL) */}
                            <div className="space-y-3 pt-2">
                                <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                                    <span>Energy Required</span>
                                    <span>{!energyLevel ? "Default" : energyLevel <= 3 ? "Low" : energyLevel <= 7 ? "Medium" : "High"}</span>
                                </div>
                                <div className="flex gap-1 h-10 w-full">
                                    {[1, 2, 3, 4, 5].map((level) => {
                                        // Map 1-5 visual steps to 1-10 actual value (x2)
                                        const actualVal = level * 2;
                                        const isSelected = (energyLevel ?? 0) >= actualVal;

                                        return (
                                            <button
                                                key={level}
                                                onClick={() => setEnergyLevel(actualVal)}
                                                className={cn(
                                                    "flex-1 rounded-md transition-all duration-300 flex items-center justify-center border",
                                                    isSelected
                                                        ? "bg-amber-400 border-amber-500 shadow-[0_0_10px_rgba(251,191,36,0.4)]"
                                                        : "bg-muted/30 border-transparent hover:bg-muted"
                                                )}
                                            >
                                                <Zap className={cn(
                                                    "w-4 h-4 transition-all",
                                                    isSelected ? "text-amber-900 fill-amber-900" : "text-muted-foreground/30"
                                                )} />
                                            </button>
                                        );
                                    })}
                                </div>
                                <div className="flex justify-between text-[10px] text-muted-foreground/60 px-1">
                                    <span>Chill Mode</span>
                                    <span>Beast Mode</span>
                                </div>
                            </div>

                        </div>
                    )}

                    {/* FOOTER ACTIONS - REFINED LAYOUT */}
                    <div className="px-4 py-3 bg-muted/20 border-t border-border flex justify-between items-center gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setIsExpanded(!isExpanded)}
                            className="text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 gap-1.5 h-8 px-2"
                        >
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            <span className="hidden sm:inline">{isExpanded ? "Less Options" : "More Options"}</span>
                            <span className="sm:hidden">Options</span>
                        </Button>

                        <div className="flex items-center gap-2">
                            {/* CAMERA BUTTON */}
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept="image/*"
                                onChange={handleFileSelect}
                            />
                            <Button
                                variant="ghost"
                                size="icon"
                                className={cn("h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-full", selectedFile && "text-primary bg-primary/10")}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Camera className="w-4 h-4" />
                            </Button>

                            {/* MIC BUTTON */}
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-full"
                                onClick={() => { if (!isRecording) { setIsRecording(true); setTimeout(() => setIsRecording(false), 2000); } }}
                            >
                                <Mic className={cn("w-4 h-4", isRecording && "text-red-500 animate-pulse")} />
                            </Button>

                            <div className="w-px h-4 bg-border mx-1" />

                            <Button
                                onClick={handleExtractTasks}
                                disabled={isLoading || (!input.trim() && !selectedFile)}
                                size="sm"
                                className="rounded-lg px-3 md:px-5 h-9 shadow-sm text-xs font-semibold"
                            >
                                {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <SendHorizontal className="h-3.5 w-3.5 md:mr-2" />}
                                <span className="hidden md:inline">{selectedFile ? "Analyze" : "Create Task"}</span>
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="text-center">
                    <p className="text-xs text-muted-foreground/40 font-medium">
                        {selectedFile ? "Gemini Vision Active 👁️" : "Press Enter for AI Auto-Fill"}
                    </p>
                </div>
            </div>
        </div>
    );
}
