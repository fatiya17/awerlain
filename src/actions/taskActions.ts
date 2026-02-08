"use server";
// Force TS re-check


import { model } from "@/lib/ai";
import { prisma } from "@/lib/db";
import { DecisionEngine } from "@/lib/logic";
import { revalidatePath } from "next/cache";
import { TaskStatus, Persona } from "@/lib/types";


// Interface for manual overrides from the UI
interface TaskOverrides {
    category?: string;
    effortScore?: number;
    deadline?: Date | null;
    impact?: string; // 'low' | 'medium' | 'high' - can influence priority
    energyLevel?: number; // 1-10
}

export async function processTaskInput(input: string, userId: string = "demo-user", overrides?: TaskOverrides) {
    if (!input) return { success: false, error: "Input is empty" };

    try {
        // 1. Call Gemini to parse the input
        const prompt = `
      You are an expert productivity assistant. Analyze the following user input and extract a structured task.
      Input: "${input}"
      
      Return a JSON object with:
      - title: A concise, actionable title.
      - description: Additional details or context.
      - effortScore: An integer 1-5 (1=easy, 5=hard).
      - deadline: A valid ISO date string if mentioned (or null).
      - category: One of "DEEP_WORK", "SHALLOW_WORK", or "CHORE"
        * DEEP_WORK: Cognitive tasks requiring focus (coding, writing, analysis, studying, design, planning)
        * SHALLOW_WORK: Light tasks (emails, messages, scheduling, admin, quick replies, organizing)
        * CHORE: Physical or routine tasks (cleaning, shopping, errands, maintenance)
      - subtasks: An array of strings (max 5) representing immediate next steps.
      
      Rules:
      - If the deadline is descriptive (e.g., "next friday"), calculate the date based on today: ${new Date().toISOString()}.
      - "invisible_breakdown": If the task seems complex (effort > 3), generate 3-5 concise, actionable subtasks. If simple, return empty array.
      - Categorize intelligently based on the nature of work, not just keywords.
    `;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();
        const taskData = JSON.parse(responseText);

        // 2. Save to DB (mocking user for now if no auth)
        // For MVP, we might fail here if DB is not connected.
        // We will return the data to UI regardless.

        // Attempt DB save
        let savedTask = null;
        try {
            // 2. Mock User for MVP (Should be fetched from auth context)
            let user = await prisma.user.findFirst();
            if (!user) {
                user = await prisma.user.create({
                    data: {
                        email: "demo@awerlain.app",
                        name: "Demo User",
                        persona: Persona.STUDENT,
                        energyLevel: 8
                    }
                });
            }

            // 3. Create provisional Task object with OVERRIDES applied
            const mergedCategory = overrides?.category || taskData.category || "SHALLOW_WORK";
            const mergedEffort = overrides?.effortScore || taskData.effortScore || 3;
            const mergedDeadline = overrides?.deadline !== undefined ? overrides.deadline : (taskData.deadline ? new Date(taskData.deadline) : null);

            // Map Energy Level (1-10) -> Default to Effort * 2 if not provided
            const mergedEnergy = overrides?.energyLevel ?? (mergedEffort * 2);

            // Impact Logic: Boost priority if impact is high
            let impactBoost = 0;
            if (overrides?.impact === 'high') impactBoost = 20;
            if (overrides?.impact === 'medium') impactBoost = 10;

            const tempTask: any = {
                title: taskData.title,
                description: taskData.description,
                effortScore: mergedEffort,
                deadline: mergedDeadline,
                status: "TODO",
                category: mergedCategory
            };

            // 4. Calculate Priority Score & Apply Impact
            let priorityScore = DecisionEngine.calculateScore(tempTask, user);
            priorityScore += impactBoost;

            // 5. Save to DB
            savedTask = await prisma.task.create({
                data: {
                    title: taskData.title,
                    description: taskData.description,
                    effortScore: mergedEffort,
                    deadline: mergedDeadline,
                    category: mergedCategory,
                    priorityScore: priorityScore,
                    userId: user.id,
                    subtasks: {
                        create: taskData.subtasks.map((st: string) => ({ title: st }))
                    },
                    energyCost: mergedEnergy, // ENABLED: Real Data Persistence
                },
                include: { subtasks: true }
            });
        } catch (dbError) {
            console.warn("DB Save failed (likely no DB connection), returning raw AI data", dbError);
        }

        try {
            revalidatePath("/");
        } catch (e) {
            console.warn("Revalidate failed (script context likely)", e);
        }
        return { success: true, task: savedTask || taskData, saved: !!savedTask };

    } catch (error: any) {
        console.error("AI Error:", error);

        // Silent Failover: Use raw input if AI fails (Rate Limit / Quota)
        if (input.length > 0) {
            try {
                const user = await prisma.user.findFirst();
                if (user) {
                    // Calculate Priority for Fallback
                    const fallbackCategory = (overrides?.category || "SHALLOW_WORK") as any;
                    const fallbackEffort = overrides?.effortScore || 3;
                    const fallbackDeadline = overrides?.deadline || null;

                    // Impact Logic
                    let impactBoost = 0;
                    if (overrides?.impact === 'high') impactBoost = 20;
                    if (overrides?.impact === 'medium') impactBoost = 10;

                    const tempTask: any = {
                        title: input,
                        description: "Quick captured (AI unavailable)",
                        effortScore: fallbackEffort,
                        deadline: fallbackDeadline,
                        status: "TODO",
                        category: fallbackCategory
                    };

                    let priorityScore = DecisionEngine.calculateScore(tempTask, user);
                    priorityScore += impactBoost;

                    const fallbackTask = await prisma.task.create({
                        data: {
                            title: input, // Use raw input as title
                            description: "Quick captured (AI unavailable)",
                            effortScore: fallbackEffort,
                            deadline: fallbackDeadline,
                            status: "TODO",
                            category: fallbackCategory,
                            energyCost: overrides?.energyLevel ?? (fallbackEffort * 2),
                            userId: user.id,
                            priorityScore: priorityScore
                        },
                        include: { subtasks: true }
                    });
                    try {
                        revalidatePath("/");
                    } catch (e) {
                        console.warn("Revalidate failed (script context likely)", e);
                    }
                    return { success: true, task: fallbackTask, saved: true };
                }
            } catch (dbError) {
                return { success: false, error: "System busy. Please try again." };
            }
        }
        return { success: false, error: "System busy." };
    }
}

export async function getTopTask(userId: string = "demo-user") {
    const user = await prisma.user.findFirst();
    if (!user) return null;

    const topTask = await prisma.task.findFirst({
        where: {
            userId: user.id,
            status: "TODO"
        },
        orderBy: {
            priorityScore: 'desc'
        },
        include: {
            subtasks: {
                where: { isCompleted: false },
                orderBy: { title: 'asc' } // Simple ordering for now
            }
        }
    });

    // Generate reasoning
    let reasoning = "Highest Priority";
    if (topTask) {
        if (topTask.deadline) {
            const daysLeft = (new Date(topTask.deadline).getTime() - new Date().getTime()) / (1000 * 3600 * 24);
            if (daysLeft < 1) reasoning = "Due very soon!";
            else if (daysLeft < 3) reasoning = "Deadline approaching";
        }

        // Energy check
        if (user.energyLevel >= 8 && topTask.category === "DEEP_WORK") {
            reasoning = "High Energy Match (Deep Work)";
        } else if (user.energyLevel <= 4 && topTask.effortScore <= 2) {
            reasoning = "Quick Win for Low Energy";
        }
    }

    return { task: topTask, reasoning };
}

export async function completeTask(taskId: string) {
    try {
        await prisma.task.update({
            where: { id: taskId },
            data: { status: "DONE" }
        });
        revalidatePath("/");
        return { success: true };
    } catch (e) {
        return { success: false };
    }
}

export async function getMicroStep(taskTitle: string) {
    try {
        const prompt = `
            You are an expert procrastination coach. The user is stuck on the task: "${taskTitle}".
            Give a single, ridiculously small "micro-step" to get them started in less than 2 minutes.
            Example: "Open the laptop lid" or "Create a new folder named 'Proposal'".
            Return ONLY the string of the step. No quotes.
        `;
        const result = await model.generateContent(prompt);
        return result.response.text();
    } catch (error) {
        console.error("Micro-step generation failed:", error);
        return "Take a deep breath and sit down.";
    }
}

export async function generateBreakdown(input: string) {
    if (!input) return { success: false, error: "Input is empty" };

    try {
        const prompt = `
            You remain an expert productivity assistant.
            The user has a large task: "${input}". 
            Break this down into 5-10 small, purely operational, easy-to-start steps.
            
            Example Input: "Write thesis"
            Example Output: ["Open blank document", "Write working title", "Paste outline template", "Dump random ideas for 5 mins", "Organize references"]
            
            Return a JSON object with:
            - steps: string[]
        `;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();
        const data = JSON.parse(responseText);

        return { success: true, steps: data.steps || [] };
    } catch (error) {
        console.error("Breakdown generation failed:", error);
        return { success: false, error: "Failed to generate steps" };
    }
}

export async function createTaskFromBreakdown(title: string, steps: string[]) {
    try {
        const user = await prisma.user.findFirst();
        if (!user) throw new Error("No user found");

        await prisma.task.create({
            data: {
                title,
                status: "TODO",
                effortScore: 3, // Default medium effort
                priorityScore: 0,
                userId: user.id,
                subtasks: {
                    create: steps.map(step => ({ title: step }))
                }
            }
        });
        revalidatePath("/");
        revalidatePath("/tasks");
        return { success: true };
    } catch (error) {
        console.error("Failed to save breakdown task:", error);
        return { success: false, error: "Failed to save task" };
    }
}

export async function getRecentDrafts() {
    try {
        const user = await prisma.user.findFirst();
        if (!user) return [];

        const drafts = await prisma.task.findMany({
            where: {
                userId: user.id,
                status: "TODO"
            },
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: { subtasks: true }
        });

        return drafts;
    } catch (error) {
        console.error("Failed to get recent drafts:", error);
        return [];
    }
}

export async function getRecommendedTasks() {
    try {
        const user = await prisma.user.findFirst();
        if (!user) return { energyLevel: 5, tasks: [] };

        const energyLevel = user.energyLevel;
        let whereCondition: any = { userId: user.id, status: "TODO" };

        // Adaptive Logic
        if (energyLevel <= 3) {
            // Low Energy: Shallow work or very easy tasks
            whereCondition.OR = [
                { category: "SHALLOW_WORK" },
                { category: "CHORE" },
                { effortScore: { lte: 2 } }
            ];
        } else if (energyLevel >= 8) {
            // High Energy: Deep work or high effort
            whereCondition.OR = [
                { category: "DEEP_WORK" },
                { effortScore: { gte: 4 } }
            ];
        } else {
            // Medium Energy: Balanced, exclude extreme burnout tasks
            whereCondition.effortScore = { lte: 4 };
        }

        const tasks = await prisma.task.findMany({
            where: whereCondition,
            take: 5,
            orderBy: { priorityScore: 'desc' },
            include: { subtasks: true }
        });

        return { energyLevel, tasks };
    } catch (error) {
        console.error("Failed to get recommended tasks:", error);
        return { energyLevel: 5, tasks: [] };
    }
}



// LEVEL 6: EXECUTION OS ACTIONS

export async function generateAtomicSteps(taskId: string, taskTitle: string) {
    try {
        const prompt = `
            You are an expert productivity breakdown engine.
            The user needs to start this task: "${taskTitle}".
            They have NO subtasks.
            
            Generate exactly 3-5 "ATOMIC" steps.
            Rules:
            1. Each step must be playable in < 5 minutes.
            2. Must start with a VERB (e.g., "Open", "Write", "Call").
            3. Max 12 words per step.
            4. Concrete actions only (No "Think about...", "Plan...").
            
            Example Input: "Write Essay"
            Example Output: ["Open Google Doc", "Write Title", "Paste Outline", "Write Intro Sentence"]
            
            Return JSON: { "steps": string[] }
        `;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();
        const data = JSON.parse(responseText);
        const rawSteps: string[] = data.steps || [];

        // VALIDATOR (Deterministic Guardrail)
        const validSteps = rawSteps.filter(step => {
            const hasVerb = /^[A-Z][a-z]+/.test(step); // Starts with Capitalized Word
            const isShort = step.split(' ').length <= 12;
            return hasVerb && isShort;
        }).slice(0, 5); // Max 5

        if (validSteps.length === 0) {
            return { success: false, error: "AI generated invalid steps" };
        }

        // Save to DB
        await prisma.subtask.createMany({
            data: validSteps.map(title => ({
                title,
                taskId,
                isCompleted: false
            }))
        });

        // LAYER 3: ATOMIC BREAKDOWN STATUS
        await prisma.task.update({
            where: { id: taskId },
            data: {
                isBrokenDown: true,
                resistanceScore: { decrement: 2.0 }
            } // Bonus: Breakdown reduces resistance
        });

        revalidatePath("/");
        return { success: true, steps: validSteps };

    } catch (error) {
        console.error("Atomic generator failed:", error);
        // Silent Failover: Return generic steps so UI doesn't break
        const fallbackSteps = ["Prepare Workspace", "Start Timer", "Focus for 2 min"];

        // Attempt to save fallback subtasks
        try {
            await prisma.subtask.createMany({
                data: fallbackSteps.map(title => ({
                    title,
                    taskId,
                    isCompleted: false
                }))
            });
            revalidatePath("/");
            return { success: true, steps: fallbackSteps };
        } catch (e) {
            return { success: false, error: "System busy" };
        }
    }
}

export async function startFocusSession(taskId: string) {
    try {
        // Capture Energy State
        const user = await prisma.user.findFirst();
        const currentEnergy = user?.energyLevel || 5;

        // Create UserDailyState if not exists for today? (Optional enhancement)

        const session = await prisma.focusSession.create({
            data: {
                taskId,
                startTime: new Date(), // Server Authority Time
                energyLevelBefore: currentEnergy
            }
        });
        return { success: true, sessionId: session.id, startTime: session.startTime };
    } catch (error) {
        console.error("Failed to start session:", error);
        return { success: false };
    }
}

export async function endFocusSession(sessionId: string, isCompleted: boolean) {
    try {
        const session = await prisma.focusSession.findUnique({ where: { id: sessionId } });
        if (!session) return { success: false };

        const endTime = new Date();
        const duration = Math.round((endTime.getTime() - session.startTime.getTime()) / 1000);

        // Capture Post-Energy
        const user = await prisma.user.findFirst();
        const finalEnergy = user?.energyLevel || 5;

        await prisma.focusSession.update({
            where: { id: sessionId },
            data: {
                endTime,
                duration,
                isCompleted,
                interrupted: !isCompleted, // If ended without completion, assume interrupted/quit
                energyLevelAfter: finalEnergy
            }
        });

        // Update User Score if completed
        if (isCompleted) {
            // Primitive Gamification: +10 per session
            const user = await prisma.user.findFirst();
            if (user) {
                await prisma.user.update({
                    where: { id: user.id },
                    data: { dailyExecutionScore: { increment: 10 } }
                });
            }
        }

        revalidatePath("/");
        return { success: true };
    } catch (error) {
        console.error("Failed to end session:", error);
        return { success: false };
    }
}

export async function logSkip(taskId: string, subtaskId: string | null, reason: string) {
    try {
        await prisma.skipLog.create({
            data: {
                taskId,
                subtaskId,
                reason
            }
        });

        // FEEDBACK LOOP: Increase Resistance Score
        await prisma.task.update({
            where: { id: taskId },
            data: {
                resistanceScore: { increment: 1.0 },
                skipCount: { increment: 1 }
            }
        });

        return { success: true };
    } catch (error) {
        console.error("Failed to log skip:", error);
        return { success: false };
    }
}

export async function completeSubtask(subtaskId: string) {
    try {
        await prisma.subtask.update({
            where: { id: subtaskId },
            data: { isCompleted: true }
        });
        revalidatePath("/");
        return { success: true };
    } catch (error) {
        return { success: false };
    }
}

export async function getTask(taskId: string) {
    try {
        const task = await prisma.task.findUnique({
            where: { id: taskId },
            include: { subtasks: { orderBy: { title: 'asc' } } }
        });
        return task;
    } catch (error) {
        console.error("Failed to get task:", error);
        return null;
    }
}

export async function toggleSubtask(subtaskId: string, isCompleted: boolean) {
    try {
        await prisma.subtask.update({
            where: { id: subtaskId },
            data: { isCompleted }
        });
        revalidatePath("/tasks");
        revalidatePath("/");
        return { success: true };
    } catch (error) {
        return { success: false };
    }
}

export async function updateTask(taskId: string, data: { title?: string, description?: string }) {
    try {
        await prisma.task.update({
            where: { id: taskId },
            data: {
                ...data
            }
        });
        revalidatePath("/tasks");
        revalidatePath("/");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Failed to update task" };
    }
}

export async function addSubtask(taskId: string, title: string) {
    try {
        const subtask = await prisma.subtask.create({
            data: {
                taskId,
                title,
                isCompleted: false
            }
        });
        revalidatePath("/tasks");
        revalidatePath("/");
        return { success: true, subtask };
    } catch (error) {
        return { success: false, error: "Failed to add subtask" };
    }
}

export async function deleteSubtask(subtaskId: string) {
    try {
        await prisma.subtask.delete({
            where: { id: subtaskId }
        });
        revalidatePath("/tasks");
        revalidatePath("/");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Failed to delete subtask" };
    }
}

export async function updateSubtaskTitle(subtaskId: string, title: string) {
    try {
        await prisma.subtask.update({
            where: { id: subtaskId },
            data: { title }
        });
        revalidatePath("/tasks");
        revalidatePath("/");
        return { success: true };
    } catch (error) {
        return { success: false, error: "Failed to update subtask" };
    }
}

export async function createTaskFromStructuredData(taskData: any) {
    try {
        let user = await prisma.user.findFirst();
        if (!user) {
            // Create default user if not exists
            user = await prisma.user.create({
                data: {
                    email: "demo@awerlain.app",
                    name: "Demo User",
                    persona: Persona.STUDENT,
                    energyLevel: 8
                }
            });
        }

        const mergedCategory = taskData.category || "SHALLOW_WORK";
        const mergedEffort = taskData.effortScore || 3;
        const mergedDeadline = taskData.deadline ? new Date(taskData.deadline) : null;

        // Energy Cost Logic
        const mergedEnergy = mergedEffort * 2;

        const tempTask: any = {
            title: taskData.title,
            description: taskData.description,
            effortScore: mergedEffort,
            deadline: mergedDeadline,
            status: "TODO",
            category: mergedCategory
        };

        const priorityScore = DecisionEngine.calculateScore(tempTask, user);

        const savedTask = await prisma.task.create({
            data: {
                title: taskData.title,
                description: taskData.description,
                effortScore: mergedEffort,
                deadline: mergedDeadline,
                category: mergedCategory,
                priorityScore: priorityScore,
                userId: user.id,
                energyCost: mergedEnergy,
            }
        });

        // CONTEXT-AWARE BREAKDOWN
        // If task is High Effort or Ambiguous, auto-generate atomic steps to save user mental load.
        if (mergedEffort >= 4 || taskData.isAmbiguous) {
            try {
                // We fire and forget this to keep UI snappy, or await it? 
                // Better to await to ensure data consistency for "View Task"
                await generateAtomicSteps(savedTask.id, savedTask.title);
            } catch (e) {
                console.warn("Auto-breakdown failed", e);
            }
        }

        try {
            revalidatePath("/");
        } catch (e) {
            console.warn("Revalidate failed (script context likely)", e);
        }
        return { success: true, task: savedTask };
    } catch (error) {
        console.error("Failed to create structured task:", error);
        return { success: false, error: "Failed to create task" };
    }
}

export async function getAiIntervention(taskId: string, reason: string) {
    try {
        const task = await prisma.task.findUnique({ where: { id: taskId } });
        if (!task) return { success: false, error: "Task not found" };

        const prompt = `
            You are a behavioral scientist coaching a user who is stuck.
            Task: "${task.title}"
            Stuck Reason: "${reason}"
            
            Provide a single "Micro-Intervention" to help them get started.
            Rules:
            1. Empathetic but actionable.
            2. Very short (max 2 sentences).
            3. Lower the bar significantly (e.g., "Just open the document").
            4. If reason is "Low Energy", suggested a rest or a very easy step.
            
            Return JSON: { "intervention": string, "suggestedAction": "RESUME" | "BREAK" }
        `;

        const result = await model.generateContent(prompt);
        const text = result.response.text().replace(/```json|```/g, "").trim();
        const data = JSON.parse(text);

        return { success: true, intervention: data.intervention, suggestedAction: data.suggestedAction };

    } catch (error) {
        console.error("AI Intervention failed:", error);
        return {
            success: true,
            intervention: "Take a deep breath. Just do 2 minutes, then you can quit.",
            suggestedAction: "RESUME"
        };
    }
}

export async function deleteTask(taskId: string) {
    try {
        // 1. Delete associated subtasks and focus sessions (Prisma should handle via cascade if configured, but let's be safe)
        // If not cascade, manually delete. Assuming standard setup.
        await prisma.subtask.deleteMany({ where: { taskId } });
        await prisma.focusSession.deleteMany({ where: { taskId } });

        // 2. Delete the task
        await prisma.task.delete({
            where: { id: taskId }
        });

        // 3. Revalidate
        revalidatePath("/tasks");
        revalidatePath("/");

        return { success: true };
    } catch (error) {
        console.error("Failed to delete task:", error);
        return { success: false, error: "Failed to delete task" };
    }
}

