"use server";

import { prisma } from "@/lib/db";
import { DecisionEngine } from "@/lib/logic";
import { Persona } from "@/lib/types";
import { revalidatePath } from "next/cache";

export async function updateUserPersona(userId: string, newPersona: Persona) {
    try {
        // 1. Update User
        const user = await prisma.user.update({
            where: { id: userId },
            data: { persona: newPersona },
        });

        // 2. Fetch all incomplete tasks
        const tasks = await prisma.task.findMany({
            where: {
                userId: userId,
                status: { not: "DONE" }
            }
        });

        // 3. Re-score all tasks based on new Persona weights
        // Ideally this would be a batch job, but for MVP we do it inline.
        for (const task of tasks) {
            const newScore = DecisionEngine.calculateScore(task, user);
            await prisma.task.update({
                where: { id: task.id },
                data: { priorityScore: newScore }
            });
        }

        revalidatePath("/");
        return { success: true, persona: newPersona };
    } catch (error) {
        console.error("Failed to update persona:", error);
        return { success: false, error: "Failed to update persona" };
    }
}

export async function getUser(userId: string) {
    if (userId === "demo-user" || userId === "demo") {
        return await prisma.user.findFirst();
    }
    return await prisma.user.findUnique({
        where: { id: userId }
    });
}


export async function updateUserEnergy(userId: string, energyLevel: number) {
    try {
        // MVP Hack: specific string triggers lookup
        let targetId = userId;
        if (userId === "demo" || userId === "demo-user-id") {
            const u = await prisma.user.findFirst();
            if (u) targetId = u.id;
        }

        const user = await prisma.user.update({
            where: { id: targetId },
            data: { energyLevel }
        });

        const tasks = await prisma.task.findMany({
            where: { userId: targetId, status: { not: "DONE" } }
        });

        for (const task of tasks) {
            const newScore = DecisionEngine.calculateScore(task, user);
            await prisma.task.update({
                where: { id: task.id },
                data: { priorityScore: newScore }
            });
        }

        try {
            revalidatePath("/");
        } catch (err) {
            // Ignored in script context
        }
        return { success: true };
    } catch (e) {
        console.error("updateUserEnergy failed:", e);
        return { success: false };
    }
}
