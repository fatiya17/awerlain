
// @ts-nocheck
import { prisma } from "@/lib/db";
import { DecisionEngine } from "@/lib/logic";

async function verify() {
    console.log("Verifying Priority Scoring...");

    const user = await prisma.user.findFirst();
    if (!user) { console.log("No user found."); return; }

    const now = new Date();
    const tomorrow = new Date(now); tomorrow.setDate(now.getDate() + 1);

    // 1. Create a High Impact, Urgent Task
    const urgentTask = {
        title: "Test: Urgent & High Impact",
        deadline: tomorrow,
        impact: 9,
        strategicValue: 8,
        effortScore: 4,
        category: "DEEP_WORK",
        status: "TODO",
        userId: user.id
    };

    const score1 = DecisionEngine.calculateScore(urgentTask as any, user);
    console.log(`Task 1 [Urgent+Impact]: Calculated Score = ${score1}`);

    // Expected:
    // Urgency (Due Tmrw) = 95 * 0.5 (Student) = 47.5
    // Impact = 90 * 0.4 = 36
    // Strategy = 64 * 0.3 = 19.2
    // EnergyFit = 15?
    // Total should be > 90 (Cap 100)

    // 2. Create a Stale, Low Priority Task
    const staleTask = {
        title: "Test: Stale Chore",
        deadline: null,
        impact: 2,
        strategicValue: 1,
        effortScore: 2,
        category: "CHORE",
        lastDelayedAt: new Date(now.getTime() - (1000 * 3600 * 24 * 10)), // 10 days ago
        status: "TODO",
        userId: user.id
    };

    const score2 = DecisionEngine.calculateScore(staleTask as any, user);
    console.log(`Task 2 [Stale Chore]: Calculated Score = ${score2}`);

    // Expected:
    // Urgency = 15 * 0.5 = 7.5
    // Impact = 20 * 0.4 = 8
    // Strategy = 8 * 0.3 = 2.4
    // Staleness = 10 * 5 = 50 (Cap 30) -> +30
    // Total approx 48

    console.log("Verification Complete.");
}

verify();
