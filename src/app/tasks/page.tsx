import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import { CheckCircle2, Circle, Trash2 } from "lucide-react";
import { deleteTask } from "@/actions/taskActions";
import { cn } from "@/lib/utils";
import { TaskStatus } from "@/lib/types";
import { TaskItem } from "@/components/TaskItem";
import { DeleteTaskButton } from "@/components/DeleteTaskButton";

export const dynamic = 'force-dynamic';

async function getTasks() {
    const user = await getSessionUser();

    // Determine 'Today' vs 'Upcoming' vs 'Done'
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const tasks = await prisma.task.findMany({
        where: { userId: user.id },
        orderBy: { priorityScore: 'desc' },
        include: { subtasks: { orderBy: { title: 'asc' } } }
    });

    return {
        // Simple filter for MVP
        todo: tasks.filter(t => t.status === 'TODO'),
        done: tasks.filter(t => t.status === 'DONE')
    };
}

export default async function TasksPage() {
    const { todo, done } = await getTasks();

    return (
        <div className="max-w-md md:max-w-5xl mx-auto pt-10 pb-24 px-6 space-y-8 animate-in fade-in duration-500">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Tasks</h1>
                <p className="text-muted-foreground">Manage your flow.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Active Tasks - Main Focus (Left/Larger on Insights is usually right, but here List is key)
                    Insights: Left (Chart 5), Right (Cards 7).
                    Let's do: Left (Active 7), Right (Completed 5) to prioritize active work.
                */}
                <section className="md:col-span-7 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Up Next</h2>
                        <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">{todo.length}</span>
                    </div>

                    <div className="space-y-3">
                        {todo.length === 0 && (
                            <div className="p-8 text-center border border-dashed border-border/50 rounded-2xl bg-secondary/20">
                                <p className="text-muted-foreground italic">No active tasks. Enjoy the silence.</p>
                            </div>
                        )}
                        {todo.map(task => (
                            <TaskItem key={task.id} task={task} />
                        ))}
                    </div>
                </section>

                {/* Completed Tasks - Secondary (Right Sidebar style) */}
                <section className="md:col-span-5 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Completed</h2>
                        <span className="text-xs bg-secondary text-muted-foreground px-2 py-1 rounded-full">{done.length}</span>
                    </div>

                    <div className="space-y-3">
                        {done.length === 0 && (
                            <p className="text-xs text-muted-foreground italic">No completed tasks yet.</p>
                        )}
                        {done.map(task => (
                            <div key={task.id} className="group relative flex items-center justify-between p-3.5 rounded-2xl border border-transparent bg-secondary/30 hover:bg-card hover:border-green-500/20 hover:shadow-sm transition-all duration-300 cursor-default">
                                <div className="flex items-center gap-4 overflow-hidden w-full">
                                    <div className="flex-shrink-0 p-2 bg-green-500/10 text-green-600 dark:text-green-400 rounded-full group-hover:bg-green-500 group-hover:text-white transition-colors duration-300">
                                        <CheckCircle2 className="h-4 w-4" />
                                    </div>
                                    <div className="flex flex-col gap-0.5 overflow-hidden flex-1">
                                        <span className="text-sm font-medium text-muted-foreground/70 line-through decoration-border group-hover:text-foreground group-hover:decoration-green-500/50 transition-colors truncate">
                                            {task.title}
                                        </span>
                                    </div>
                                    <DeleteTaskButton
                                        taskId={task.id}
                                        taskTitle={task.title}
                                        className="opacity-0 group-hover:opacity-100"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}
