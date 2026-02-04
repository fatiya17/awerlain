import { prisma } from "@/lib/db";
import { CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

async function getTasks() {
    // Determine 'Today' vs 'Upcoming' vs 'Done'
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const tasks = await prisma.task.findMany({
        orderBy: { priorityScore: 'desc' }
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
        <div className="max-w-md mx-auto pt-10 pb-24 px-6 space-y-8">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Tasks</h1>

            <section className="space-y-4">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Up Next</h2>
                <div className="space-y-3">
                    {todo.length === 0 && (
                        <p className="text-muted-foreground italic text-sm">Nothing here. You're free!</p>
                    )}
                    {todo.map(task => (
                        <div key={task.id} className="group flex items-start p-4 bg-card rounded-2xl border border-border/50 hover:shadow-sm transition-all">
                            <Circle className="h-5 w-5 text-muted-foreground mt-1 mr-3 group-hover:text-primary transition-colors cursor-pointer" />
                            <div>
                                <h3 className="font-medium text-foreground">{task.title}</h3>
                                {task.description && <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">{task.description}</p>}
                                <div className="flex gap-2 mt-2">
                                    <span className="text-[10px] bg-secondary px-2 py-0.5 rounded-full text-secondary-foreground">
                                        Score: {task.priorityScore}
                                    </span>
                                    {task.deadline && (
                                        <span className="text-[10px] bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full">
                                            {new Date(task.deadline).toLocaleDateString()}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="space-y-4 opacity-75">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Completed</h2>
                <div className="space-y-3">
                    {done.map(task => (
                        <div key={task.id} className="flex items-center p-4 bg-secondary/30 rounded-2xl">
                            <CheckCircle2 className="h-5 w-5 text-green-500 mr-3" />
                            <span className="text-muted-foreground line-through">{task.title}</span>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
