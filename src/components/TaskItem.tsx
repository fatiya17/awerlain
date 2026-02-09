"use client";

import { useState } from "react";
import { Circle, Play, CheckCircle2, ChevronDown, ChevronUp, Pencil, Trash2, Plus, X, Save, Brain, Zap, FileText, Calendar } from "lucide-react";
import { toggleSubtask, updateTask, addSubtask, deleteSubtask, updateSubtaskTitle, deleteTask } from "@/actions/taskActions";
import { useToast } from "@/hooks/use-toast";
import { DeleteTaskButton } from "@/components/DeleteTaskButton";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface TaskItemProps {
    task: any;
}

export function TaskItem({ task }: TaskItemProps) {
    const { toast } = useToast();
    const [expanded, setExpanded] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [subtasks, setSubtasks] = useState(task.subtasks || []);

    // Edit State
    const [editTitle, setEditTitle] = useState(task.title);
    const [editDesc, setEditDesc] = useState(task.description || "");
    const [newSubtaskTitle, setNewSubtaskTitle] = useState("");

    const handleToggleSubtask = async (subtaskId: string, currentStatus: boolean) => {
        // Optimistic update
        const newStatus = !currentStatus;
        setSubtasks(subtasks.map((st: any) =>
            st.id === subtaskId ? { ...st, isCompleted: newStatus } : st
        ));

        await toggleSubtask(subtaskId, newStatus);
    };

    const handleSaveTask = async () => {
        setIsEditing(false);
        // Optimistic
        task.title = editTitle;
        task.description = editDesc;

        await updateTask(task.id, { title: editTitle, description: editDesc });
    };

    const handleAddSubtask = async () => {
        if (!newSubtaskTitle.trim()) return;

        // Optimistic add (requires a temp ID or wait for server)
        // We'll wait for server for simplicity in this specific action to get the ID back, 
        // or just revalidate. For smoother UX, we can implement purely optimistic if needed.
        // For now, let's call server then update local state with result.
        const res = await addSubtask(task.id, newSubtaskTitle);
        if (res.success && res.subtask) {
            setSubtasks([...subtasks, res.subtask]);
            setNewSubtaskTitle("");
        }
    };

    const handleDeleteSubtask = async (subtaskId: string) => {
        setSubtasks(subtasks.filter((st: any) => st.id !== subtaskId));
        await deleteSubtask(subtaskId);
    };

    if (isEditing) {
        return (
            <div className="flex flex-col p-4 bg-card rounded-2xl border border-primary/50 shadow-md transition-all space-y-4">
                <div className="space-y-3">
                    <Input
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="font-bold text-lg"
                        placeholder="Task Title"
                    />
                    <textarea
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Description..."
                        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-muted-foreground"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase">Subtasks</label>
                    {subtasks.map((st: any) => (
                        <div key={st.id} className="flex items-center gap-2">
                            <Circle className="w-4 h-4 text-muted-foreground" />
                            <span className="flex-1 text-sm">{st.title}</span>
                            <button onClick={() => handleDeleteSubtask(st.id)} className="text-red-500 hover:bg-red-100 p-1 rounded">
                                <Trash2 className="w-3 h-3" />
                            </button>
                        </div>
                    ))}

                    <div className="flex gap-2 items-center mt-2">
                        <Plus className="w-4 h-4 text-muted-foreground" />
                        <Input
                            value={newSubtaskTitle}
                            onChange={(e) => setNewSubtaskTitle(e.target.value)}
                            placeholder="Add new step..."
                            className="h-8 text-sm"
                            onKeyDown={(e) => e.key === 'Enter' && handleAddSubtask()}
                        />
                        <Button size="sm" variant="secondary" onClick={handleAddSubtask} disabled={!newSubtaskTitle}>
                            Add
                        </Button>
                    </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-border/50">
                    <Button size="sm" variant="ghost" onClick={() => setIsEditing(false)}>
                        Cancel
                    </Button>
                    <Button size="sm" onClick={handleSaveTask}>
                        <Save className="w-3 h-3 mr-2" /> Save Changes
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="relative mb-4">
            {/* Mobile Actions Header (Visible on Mobile Only) */}
            <div className="flex lg:hidden justify-end items-center gap-3 mb-2 px-1">
                <button
                    onClick={() => setIsEditing(true)}
                    className="p-1.5 text-muted-foreground/50 hover:text-foreground bg-muted/30 rounded-full h-8 w-8 flex items-center justify-center transition-colors"
                >
                    <Pencil className="w-3.5 h-3.5" />
                </button>
                <DeleteTaskButton
                    taskId={task.id}
                    taskTitle={task.title}
                    className="p-1.5 text-muted-foreground/50 hover:text-red-500 bg-muted/30 rounded-full h-8 w-8 flex items-center justify-center transition-colors hover:bg-red-50"
                />
                <Link href={`/?taskId=${task.id}&focus=true`}>
                    <button className="bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground h-8 px-4 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap active:scale-95 transition-all shadow-sm">
                        <Play className="w-3 h-3 fill-current" /> Focus
                    </button>
                </Link>
            </div>

            <div className="group relative flex flex-col p-4 bg-card rounded-2xl border border-border/50 hover:shadow-sm transition-all overflow-hidden">
                <div className="flex items-start">
                    {/* Desktop Absolute Actions (Hidden on Mobile) */}
                    <div className="hidden lg:flex absolute top-3 right-3 flex-row gap-1 items-center z-10 bg-card/80 backdrop-blur-sm rounded-full p-1 border border-border/10 shadow-sm">
                        {/* Edit Button */}
                        <button
                            onClick={() => setIsEditing(true)}
                            className="transition-opacity p-1.5 text-muted-foreground/50 hover:text-foreground hover:bg-muted/50 rounded-full h-7 w-7 flex items-center justify-center"
                        >
                            <Pencil className="w-3.5 h-3.5" />
                        </button>
                        {/* Delete Button with Toast Confirmation */}
                        <DeleteTaskButton taskId={task.id} taskTitle={task.title} />

                        <Link href={`/?taskId=${task.id}&focus=true`} className="transition-opacity flex">
                            <button className="bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground h-7 px-3 rounded-full text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap active:scale-95 transition-all shadow-sm shadow-primary/5">
                                <Play className="w-3 h-3 fill-current" /> <span className="hidden sm:inline">Focus</span>
                            </button>
                        </Link>
                    </div>

                    <Circle className="h-5 w-5 text-muted-foreground mt-1 mr-3 group-hover:text-primary transition-colors cursor-pointer flex-shrink-0" />
                    <div className="flex-1">
                        <div className="flex justify-between items-start gap-3 lg:pr-[70px] relative">
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                    <h3 className="font-semibold text-sm md:text-[15px] leading-tight text-foreground tracking-tight break-words whitespace-normal min-w-0">
                                        {task.title}
                                    </h3>
                                    {/* Category Icon Row */}
                                    <div className="flex items-center gap-1 flex-shrink-0 mb-0.5">
                                        {task.category === 'DEEP_WORK' && <Brain className="w-3.5 h-3.5 text-purple-500/80" />}
                                        {task.category === 'SHALLOW_WORK' && <Zap className="w-3.5 h-3.5 text-amber-500/80" />}
                                        {task.category === 'CHORE' && <FileText className="w-3.5 h-3.5 text-slate-500/80" />}
                                    </div>
                                </div>
                                {task.description && (
                                    <p className="text-[13px] text-muted-foreground mt-0.5 font-medium opacity-80 line-clamp-3 break-words whitespace-normal">
                                        {task.description}
                                    </p>
                                )}
                            </div>

                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 mt-3">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
                                {/* Effort/Energy Visuals */}
                                <div className="flex items-center gap-0.5" title={`Energy: ${task.energyCost || (task.effortScore * 2)}/10`}>
                                    {[...Array(5)].map((_, i) => {
                                        const energyVal = (task.energyCost || (task.effortScore * 2)) / 2;
                                        return (
                                            <Zap
                                                key={i}
                                                className={cn(
                                                    "w-2.5 h-2.5",
                                                    i < energyVal ? "text-amber-500 fill-amber-500" : "text-muted-foreground/20"
                                                )}
                                            />
                                        );
                                    })}
                                </div>

                                {/* Priority Score - Optimized Pill */}
                                <div className="flex items-center bg-secondary/60 hover:bg-secondary transition-colors px-2 py-0.5 rounded-full border border-border/40 shadow-sm">
                                    <span className="text-[9px] font-medium text-muted-foreground mr-1 uppercase tracking-wider">Score:</span>
                                    <span className="text-[10px] font-bold text-foreground">{Math.round(task.priorityScore)}</span>
                                </div>

                                {/* Deadline Badge - Clean Style */}
                                {task.deadline && (
                                    <div className="flex items-center bg-red-500/5 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full border border-red-500/10 whitespace-nowrap">
                                        <Calendar className="w-2.5 h-2.5 mr-1 opacity-70" />
                                        <span className="text-[10px] font-bold">{new Date(task.deadline).toLocaleDateString()}</span>
                                    </div>
                                )}
                            </div>

                            {subtasks.length > 0 && (
                                <button
                                    onClick={() => setExpanded(!expanded)}
                                    className="text-[10px] flex items-center gap-1.5 text-muted-foreground hover:text-foreground bg-muted/40 hover:bg-muted/60 px-2.5 py-1 rounded-full transition-all border border-transparent hover:border-border/30 whitespace-nowrap"
                                >
                                    <span className="font-bold text-foreground/90 leading-none">
                                        {subtasks.filter((st: any) => st.isCompleted).length}/{subtasks.length}
                                    </span>
                                    <span className="text-[9px] font-semibold uppercase tracking-tighter opacity-70">Steps</span>
                                    {expanded ? <ChevronUp className="w-2.5 h-2.5" /> : <ChevronDown className="w-2.5 h-2.5" />}
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Subtasks Section */}
                {expanded && subtasks.length > 0 && (
                    <div className="mt-4 pl-8 space-y-2 border-l-2 border-border/50 ml-2">
                        {subtasks.map((st: any) => (
                            <div key={st.id} className="flex items-center gap-3 cursor-pointer group/sub" onClick={() => handleToggleSubtask(st.id, st.isCompleted)}>
                                {st.isCompleted ? (
                                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                                ) : (
                                    <Circle className="w-4 h-4 text-muted-foreground group-hover/sub:text-foreground" />
                                )}
                                <span className={cn("text-sm transition-colors", st.isCompleted ? "text-muted-foreground line-through" : "text-foreground")}>
                                    {st.title}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
