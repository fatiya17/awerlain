"use server";

import { prisma } from "@/lib/db";
import { DecisionEngine } from "@/lib/logic";
import { Persona } from "@/lib/types";
import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/session";

export async function updateUserPersona(newPersona: Persona) {
    try {
        // 1. Get Session User
        const user = await getSessionUser();

        // 2. Update User
        await prisma.user.update({
            where: { id: user.id },
            data: { persona: newPersona },
        });

        // 3. Fetch all incomplete tasks
        const tasks = await prisma.task.findMany({
            where: {
                userId: user.id,
                status: { not: "DONE" }
            }
        });

        // 4. Re-score all tasks based on new Persona weights
        for (const task of tasks) {
            const newScore = DecisionEngine.calculateScore(task, { ...user, persona: newPersona });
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

export async function getUser() {
    return await getSessionUser();
}


export async function updateUserEnergy(energyLevel: number) {
    try {
        const user = await getSessionUser();

        await prisma.user.update({
            where: { id: user.id },
            data: { energyLevel }
        });

        const tasks = await prisma.task.findMany({
            where: { userId: user.id, status: { not: "DONE" } }
        });

        for (const task of tasks) {
            const newScore = DecisionEngine.calculateScore(task, { ...user, energyLevel });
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

export async function resetUserAccount() {
    try {
        const user = await getSessionUser();

        // Delete all related data in order of dependency
        await prisma.subtask.deleteMany({ where: { task: { userId: user.id } } });
        await prisma.focusSession.deleteMany({ where: { task: { userId: user.id } } });
        await prisma.skipLog.deleteMany({ where: { task: { userId: user.id } } });
        await prisma.executionLog.deleteMany({ where: { task: { userId: user.id } } });

        // Finally delete the tasks
        await prisma.task.deleteMany({
            where: { userId: user.id }
        });

        // Reset User Defaults
        await prisma.user.update({
            where: { id: user.id },
            data: {
                energyLevel: 5,
                persona: Persona.STUDENT
            }
        });

        revalidatePath("/");
        return { success: true };
    } catch (error) {
        console.error("Failed to reset account:", error);
        return { success: false, error: "Failed to reset account" };
    }
}
