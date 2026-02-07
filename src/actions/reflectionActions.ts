"use server";

import { prisma } from "@/lib/db";
import { model } from "@/lib/ai";
import { revalidatePath } from "next/cache";

/**
 * Logs when a user starts working on a task
 */
export async function logTaskStart(taskId: string) {
    try {
        await prisma.executionLog.create({
            data: {
                taskId,
                startTime: new Date()
            }
        });
        return { success: true };
    } catch (error) {
        console.error("Failed to log task start:", error);
        return { success: false };
    }
}

/**
 * Logs when a user completes a task with quality metrics
 */
export async function logTaskComplete(
    taskId: string,
    actualEffort?: number,
    quality?: number
) {
    try {
        // Find the most recent execution log for this task
        const log = await prisma.executionLog.findFirst({
            where: {
                taskId,
                endTime: null
            },
            orderBy: {
                startTime: 'desc'
            }
        });

        if (log) {
            await prisma.executionLog.update({
                where: { id: log.id },
                data: {
                    endTime: new Date()
                }
            });
        }

        revalidatePath("/insights");
        return { success: true };
    } catch (error) {
        console.error("Failed to log task completion:", error);
        return { success: false };
    }
}

/**
 * Gets weekly insights using AI analysis of execution patterns
 */
/**
 * Gets weekly insights using AI analysis of execution patterns
 */
export async function getWeeklyInsights(userId: string = "demo-user") {
    try {
        const user = await prisma.user.findFirst();
        if (!user) return null;

        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

        // 1. DATA GATHERING
        const [
            completedTasks,
            allTasksFn,
            focusSessions,
            skipLogs
        ] = await Promise.all([
            // Completed in last 7 days
            prisma.task.findMany({
                where: { userId: user.id, status: "DONE", updatedAt: { gte: oneWeekAgo } },
                include: { focusSessions: true }
            }),
            // All active/done in last 7 days
            prisma.task.findMany({
                where: { userId: user.id, updatedAt: { gte: oneWeekAgo } }
            }),
            // Focus Sessions (for accurate time tracking)
            (prisma as any).focusSession.findMany({
                where: {
                    task: { userId: user.id },
                    startTime: { gte: oneWeekAgo },
                    endTime: { not: null }
                },
                include: { task: true }
            }),
            // Skip Logs
            (prisma as any).skipLog.findMany({
                where: {
                    task: { userId: user.id },
                    createdAt: { gte: oneWeekAgo }
                },
                include: { task: true }
            })
        ]);

        // 2. CALCULATE METRICS
        const deepWorkCount = completedTasks.filter(t => t.category === "DEEP_WORK").length;
        const shallowWorkCount = completedTasks.filter(t => t.category === "SHALLOW_WORK").length;

        // Focus Hours (from Sessions)
        const totalFocusMinutes = focusSessions.reduce((sum: number, s: any) => sum + (s.duration || 0), 0) / 60; // Duration is in seconds? Wait, schema says Int? in seconds. 
        // Let's verify schema: duration Int? // in seconds.
        // So sum + duration / 60 = minutes.
        const focusHours = Math.round((focusSessions.reduce((sum: number, s: any) => sum + (s.duration || 0), 0) / 3600) * 10) / 10;

        // Skip Count
        const skipCount = skipLogs.length;

        // Blockers (Frequency Map)
        const blockerMap: Record<string, number> = {};
        skipLogs.forEach((log: any) => {
            blockerMap[log.reason] = (blockerMap[log.reason] || 0) + 1;
        });
        const topBlockers = Object.entries(blockerMap)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 3)
            .map(([reason]) => reason);

        // Estimation Accuracy (Focus Session check)
        const underestimatedTasks: string[] = [];
        const overestimatedTasks: string[] = [];

        focusSessions.forEach((session: any) => {
            if (!session.task || !session.duration) return;
            const minutes = session.duration / 60;
            const effort = session.task.effortScore;

            // Underestimated: Low Effort (1-2) but > 45 mins
            if (effort <= 2 && minutes > 45) {
                underestimatedTasks.push(session.task.title);
            }
            // Overestimated: High Effort (4-5) but < 15 mins
            if (effort >= 4 && minutes < 15) {
                overestimatedTasks.push(session.task.title);
            }
        });

        // Stats Object
        const stats = {
            totalTasks: allTasksFn.length,
            completedTasks: completedTasks.length,
            completionRate: allTasksFn.length > 0
                ? Math.round((completedTasks.length / allTasksFn.length) * 100)
                : 0,
            averageEffort: allTasksFn.length > 0
                ? Math.round(allTasksFn.reduce((sum: number, t: any) => sum + t.effortScore, 0) / allTasksFn.length)
                : 0,
            focusHours,
            skipCount,
            deepWorkRatio: completedTasks.length > 0 ? Math.round((deepWorkCount / completedTasks.length) * 100) : 0,
            categoryBreakdown: {
                deepWork: deepWorkCount,
                shallowWork: shallowWorkCount,
                chore: completedTasks.filter(t => t.category === "CHORE").length
            }
        };

        // 3. AI ANALYSIS
        const prompt = `
            You are an elite productivity coach analyzing a user's execution data.
            
            METRICS:
            - Focus Hours: ${focusHours}h
            - Completed Tasks: ${completedTasks.length}
            - Skip Count: ${skipCount}
            - Top Blockers: ${topBlockers.join(", ")}
            - Deep Work Ratio: ${stats.deepWorkRatio}%
            - Overestimated Tasks (Fear?): ${overestimatedTasks.length}
            - Underestimated Tasks (Optimism?): ${underestimatedTasks.length}
            
            GOAL: Give specific, behavioral course corrections. 
            
            OUTPUT JSON STRICTLY:
            {
              "patterns": [
                { "title": "Pattern Name", "description": "e.g. You avoid deep work in the afternoon", "type": "warning" | "neutral" | "positive", "action": "Specific fix" }
              ],
              "nextWeekStrategy": "One powerful sentence for next week."
            }
            
            Make sure "action" is a concrete step (e.g., "Schedule deep work at 9am").
        `;

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const jsonStr = text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1);
        const rawData = JSON.parse(jsonStr);

        return {
            success: true,
            insights: {
                strategy: rawData.nextWeekStrategy,
                patterns: rawData.patterns || [],
                flags: {
                    overestimated: Array.from(new Set(overestimatedTasks)).slice(0, 3), // De-dupe
                    underestimated: Array.from(new Set(underestimatedTasks)).slice(0, 3),
                    topBlockers
                }
            },
            stats,
            tasks: completedTasks.slice(0, 5)
        };

    } catch (error) {
        console.error("Reflection Error:", error);
        return { success: false, stats: null, insights: null };
    }
}

/**
 * Gets today's completed task count for momentum tracking
 */
export async function getTodayCompletedCount(userId: string = "demo-user") {
    try {
        const user = await prisma.user.findFirst();
        if (!user) return 0;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const count = await prisma.task.count({
            where: {
                userId: user.id,
                status: "DONE",
                updatedAt: {
                    gte: today
                }
            }
        });

        return count;
    } catch (error) {
        console.error("Failed to get today's count:", error);
        return 0;
    }
}

/**
 * Gets full momentum stats including focus time and productivity score
 */
export async function getMomentumStats(userId: string = "demo-user") {
    try {
        const user = await prisma.user.findFirst();
        if (!user) return { completedCount: 0, focusMinutes: 0, productivityPercentile: 0 };

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // 1. Get Completed Count
        const completedCount = await prisma.task.count({
            where: {
                userId: user.id,
                status: "DONE",
                updatedAt: { gte: today }
            }
        });

        // 2. Calculate Focus Time from Execution Logs
        const logs = await prisma.executionLog.findMany({
            where: {
                task: { userId: user.id },
                startTime: { gte: today },
                endTime: { not: null }
            }
        });

        let focusMinutes = 0;
        logs.forEach((log: any) => {
            if (log.endTime && log.startTime) {
                const diffMs = new Date(log.endTime).getTime() - new Date(log.startTime).getTime();
                focusMinutes += Math.round(diffMs / 60000);
            }
        });

        // 3. Score (Simple consistency score instead of fake percentile)
        // Score = Completed Tasks * 10 
        const consistencyScore = completedCount * 10;

        return {
            completedCount,
            focusMinutes,
            productivityPercentile: consistencyScore // Renaming variable concept in UI later or just usage
        };
    } catch (error) {
        console.error("Failed to get momentum stats:", error);
        return { completedCount: 0, focusMinutes: 0, productivityPercentile: 0 };
    }
}
