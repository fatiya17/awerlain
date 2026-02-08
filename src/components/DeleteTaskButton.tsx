"use client";

import { Trash2 } from "lucide-react";
import { deleteTask } from "@/actions/taskActions";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface DeleteTaskButtonProps {
    taskId: string;
    taskTitle: string;
    className?: string;
    variant?: "icon" | "full";
}

export function DeleteTaskButton({ taskId, taskTitle, className, variant = "icon" }: DeleteTaskButtonProps) {
    const { toast } = useToast();
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        setIsDeleting(true);
        const res = await deleteTask(taskId);
        if (res.success) {
            toast({
                title: "Task Deleted",
                description: `"${taskTitle}" has been removed permanently.`,
            });
        } else {
            toast({
                title: "Error",
                description: "Failed to delete task.",
                variant: "destructive",
            });
            setIsDeleting(false);
        }
    };

    const triggerConfirm = () => {
        toast({
            title: "Are you sure?",
            description: `This will permanently delete "${taskTitle}".`,
            action: (
                <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleDelete}
                    disabled={isDeleting}
                >
                    {isDeleting ? "Deleting..." : "Delete Permanently"}
                </Button>
            ),
        });
    };

    if (variant === "full") {
        return (
            <Button
                variant="destructive"
                size="sm"
                className={cn("w-full", className)}
                onClick={triggerConfirm}
                disabled={isDeleting}
            >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Task
            </Button>
        );
    }

    return (
        <button
            onClick={triggerConfirm}
            disabled={isDeleting}
            className={cn(
                "transition-opacity p-1.5 text-muted-foreground/50 hover:text-red-500 hover:bg-red-50 rounded-full h-7 w-7 flex items-center justify-center",
                className
            )}
            title="Delete Task"
        >
            <Trash2 className="w-3.5 h-3.5" />
        </button>
    );
}
