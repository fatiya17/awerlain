"use server";
// Force TS re-check


import { model } from "@/lib/ai";
import { prisma } from "@/lib/db";
import { DecisionEngine } from "@/lib/logic";
import { revalidatePath } from "next/cache";


export async function processTaskInput(input: string, userId: string = "demo-user") {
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
      - subtasks: An array of strings (max 5) representing immediate next steps.
      
      Rules:
      - If the deadline is descriptive (e.g., "next friday"), calculate the date based on today: ${new Date().toISOString()}.
      - "invisible_breakdown": If the task seems complex (effort > 3), generate 3-5 concise subtasks. If simple, return empty array.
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
                        persona: "STUDENT",
                        energyLevel: 8
                    }
                });
            }

            // 3. Create provisional Task object for scoring (without ID)
            const tempTask: any = {
                title: taskData.title,
                description: taskData.description,
                effortScore: taskData.effortScore,
                deadline: taskData.deadline ? new Date(taskData.deadline) : null,
                status: "TODO"
            };

            // 4. Calculate Priority Score
            const priorityScore = DecisionEngine.calculateScore(tempTask, user);

            // 5. Save to DB
            savedTask = await prisma.task.create({
                data: {
                    title: taskData.title,
                    description: taskData.description,
                    effortScore: taskData.effortScore,
                    deadline: taskData.deadline ? new Date(taskData.deadline) : null,
                    priorityScore: priorityScore,
                    userId: user.id,
                    subtasks: {
                        create: taskData.subtasks.map((st: string) => ({ title: st }))
                    }
                },
                include: { subtasks: true }
            });
        } catch (dbError) {
            console.warn("DB Save failed (likely no DB connection), returning raw AI data", dbError);
        }

        revalidatePath("/");
        return { success: true, task: savedTask || taskData, saved: !!savedTask };

    } catch (error) {
        console.error("AI Error:", error);
        return { success: false, error: "Failed to process task" };
    }
}

export async function getTopTask(userId: string = "demo-user") {
    // For MVP we assume we mock the user lookup or use the single demo user
    const user = await prisma.user.findFirst();
    if (!user) return null;

    const topTask = await prisma.task.findFirst({
        where: {
            userId: user.id,
            status: "TODO"
        },
        orderBy: {
            priorityScore: 'desc'
        }
    });

    return topTask;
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
