import { User, Task } from "@prisma/client";
import { Persona } from "./types";

// Scoring Weights Interface
interface ScoringWeights {
    deadline: number;
    effort: number;
    urgency: number; // Proximity to due date
    energyFit: number; // Matches user's current energy
}

// Default Weights per Persona
const PERSONA_WEIGHTS: Record<Persona, ScoringWeights> = {
    STUDENT: {
        deadline: 0.5, // Deadlines are everything for students
        effort: 0.3,
        urgency: 0.2, // Derived from deadline, extra boost
        energyFit: 0.0,
    },
    WORKER: {
        deadline: 0.3,
        effort: 0.2,
        urgency: 0.4, // Meetings/Deliverables usually have high urgency
        energyFit: 0.1,
    },
    DEVELOPER: {
        deadline: 0.2,
        effort: 0.4, // Complexity management
        urgency: 0.1,
        energyFit: 0.3, // Deep work requires energy alignment

    },
    FREELANCER: {
        deadline: 0.6, // "Client is king"
        effort: 0.2,
        urgency: 0.2,
        energyFit: 0.0,
    }
};

export const PERSONA_CONFIGS: Record<Persona, { label: string, description: string, key: Persona }> = {
    STUDENT: {
        key: Persona.STUDENT,
        label: "Student",
        description: "Optimized for exam prep and deadline-driven tasks."
    },
    WORKER: {
        key: Persona.WORKER,
        label: "Knowledge Worker",
        description: "Focus on meetings, communication, and project delivery."
    },
    DEVELOPER: {
        key: Persona.DEVELOPER,
        label: "Software Developer",
        description: "Prioritizes flow state and deep work for complex tasks."
    },
    FREELANCER: {
        key: Persona.FREELANCER,
        label: "Freelancer",
        description: "Maximized for client deadlines and project flexibility."
    }
};


export class DecisionEngine {

    /**
     * Calculates the priority score for a task.
     * Higher score = Higher priority.
     */
    static calculateScore(task: Task, user: User): number {
        const weights = PERSONA_WEIGHTS[user.persona as Persona];

        // --- 1. URGENCY (Deadline Proximity) ---
        let urgencyScore = 0;
        if (task.deadline) {
            const now = new Date().getTime();
            const due = new Date(task.deadline).getTime();
            const diffDays = (due - now) / (1000 * 3600 * 24);

            if (diffDays <= 0) urgencyScore = 100; // Overdue!
            else if (diffDays <= 1) urgencyScore = 95;
            else if (diffDays <= 3) urgencyScore = 80;
            else if (diffDays <= 7) urgencyScore = 60;
            else if (diffDays <= 14) urgencyScore = 30;
            else urgencyScore = 10;
        } else {
            urgencyScore = 15; // Baseline for no-deadline
        }

        // --- 2. IMPACT (User Defined or AI Inferred) ---
        // Impact is 1-10. We scale it to 0-100 relative importance.
        // High impact tasks (8-10) get massive boost.
        const impactScore = ((task as any).impact || 5) * 10; // Max 100

        // --- 3. STRATEGIC VALUE (Long term gain) ---
        // Strategic tasks (8-10) prevent "urgent but not important" trap.
        const strategyScore = ((task as any).strategicValue || 3) * 8; // Max 80

        // --- 4. EFFORT (Penalty/Bonus) ---
        // High effort tasks usually get a penalty to encourage breakdown, unless user is a "Developer".
        let effortPenalty = 0;
        if (user.persona !== 'DEVELOPER') {
            // If task is too big (Effort > 7), penalize to encourage subtasks
            if (task.effortScore > 7) effortPenalty = 20;
            if (task.effortScore > 9) effortPenalty = 40;
        }

        // --- 7. ENERGY MATCHING ENGINE (Refined) ---
        // Rule: Match Energy to Task Demand to avoid burnout or boredom.
        // Levels: Low (1-3), Medium (4-6), High (7-10)
        let energyMatchBoost = 0;
        let energyMismatchPenalty = 0;

        const energyLevel = user.energyLevel;
        const effort = task.effortScore; // 1-5

        // Define Energy States
        const isLowEnergy = energyLevel <= 3;
        const isHighEnergy = energyLevel >= 7;
        const isMedEnergy = !isLowEnergy && !isHighEnergy;

        // Define Task Demands
        const isHighDemand = effort >= 4 || task.category === 'DEEP_WORK';
        const isLowDemand = effort <= 2 || task.category === 'SHALLOW_WORK';

        // 1. HIGH ENERGY SCENARIOS
        if (isHighEnergy) {
            if (isHighDemand) {
                energyMatchBoost = 30; // 🚀 FLOW STATE: Strike while hot!
            } else if (isLowDemand) {
                energyMismatchPenalty = 10; // 📉 WASTE: Don't waste peak energy on admin
            }
        }
        // 2. LOW ENERGY SCENARIOS
        else if (isLowEnergy) {
            if (isHighDemand) {
                energyMismatchPenalty = 40; // 🛑 BURNOUT RISK: Avoid hard tasks
            } else if (isLowDemand) {
                energyMatchBoost = 20; // ✅ RECOVERY: Do easy tasks to keep momentum
            }
        }
        // 3. MEDIUM ENERGY SCENARIOS
        else {
            // Medium energy is flexible, slight boost for medium tasks
            if (!isHighDemand && !isLowDemand) { // Effort 3
                energyMatchBoost = 10;
            }
        }

        const energyFitScore = energyMatchBoost - energyMismatchPenalty;

        // 4. Category-Based Scoring (NEW)
        // DEEP_WORK tasks need high energy and focus time
        // SHALLOW_WORK tasks are good for low energy
        const taskCategory = task.category || "SHALLOW_WORK";
        let categoryBoost = 0;

        if (taskCategory === "DEEP_WORK") {
            if (isHighEnergy) categoryBoost = 25; // Perfect match
            else categoryBoost = -15; // Don't do deep work when tired
        } else if (taskCategory === "SHALLOW_WORK") {
            if (!isHighEnergy) categoryBoost = 15; // Good for low energy
            else categoryBoost = 5; // Still okay, just not optimal
        }
        // CHORE gets no boost/penalty

        // 5. Time-of-Day Awareness (NEW)
        // Morning (6-12): Boost DEEP_WORK
        // Afternoon (12-18): Neutral
        // Evening (18-24): Boost SHALLOW_WORK
        let timeBoost = 0;
        const currentHour = new Date().getHours();

        if (currentHour >= 6 && currentHour < 12 && taskCategory === "DEEP_WORK") {
            timeBoost = 10; // Morning is for deep work
        } else if (currentHour >= 18 && taskCategory === "SHALLOW_WORK") {
            timeBoost = 8; // Evening is for light tasks
        }

        // 6. Resistance & Behavioral Signals (LAYER 2 - INNOVATION)
        let behaviorScore = 0;

        // A. Skip Penalty: If skipped often, it loses appeal unless critical
        /*
        if (task.skipCount > 0) {
            behaviorScore -= (task.skipCount * 5); // -5 per skip
        }
        */

        // B. Breakdown Bonus: If recently broken down, it's "Ready to Go"
        // This fights inertia. User did the thinking, now do the doing.
        /*
        if (task.isBrokenDown) {
            behaviorScore += 20;
        }
        */

        // C. Resistance Drag: High resistance makes task "heavy"
        // If resistance is high (>3), we deprioritize it slightly to favor momentum
        // UNLESS urgency is extreme.
        /*
        if (task.resistanceScore > 3) {
            behaviorScore -= task.resistanceScore * 2;
        }
        */

        // --- 5. STALENESS (Anti-Procrastination) ---
        // If a task is skipped or delayed repeatedly, it creeps up in priority
        // to force a decision: Do it or Delete it.
        let stalenessBonus = 0;
        if ((task as any).lastDelayedAt) {
            const daysDelayed = (Date.now() - new Date((task as any).lastDelayedAt).getTime()) / (1000 * 3600 * 24);
            stalenessBonus = Math.min(daysDelayed * 5, 30); // Cap at +30
        }

        // --- 6. DEPENDENCIES ---
        // If blocked by another task, this task should drop to 0 effectively.
        let dependencyPenalty = 0;
        if ((task as any).dependencyId) {
            // We assume if dependencyId exists, it's not done (checking isDone requires DB query not avail here)
            // For now, simple penalty.
            dependencyPenalty = 50;
        }

        // --- FINAL CALCULATION ---
        // We use weighted sum plus explicit bonuses
        // --- FINAL CALCULATION ---
        // Refined Formula: Uses Persona Weights to Shift Priorities
        let totalScore =
            (urgencyScore * weights.deadline) +      // Persona-specific Deadline sensitivity
            (impactScore * 0.4) +                    // Impact remains a baseline (40%)
            (strategyScore * 0.2) +                  // Strategy baseline
            (stalenessBonus * 0.5) +                 // Anti-procrastination
            (energyFitScore * weights.energyFit) +   // Persona-specific Energy alignment
            (categoryBoost * 0.2) +                  // Category preference
            (timeBoost * 0.1) +                      // Time of day optimization
            behaviorScore -
            (effortPenalty * weights.effort) -       // Persona-specific Effort aversion
            dependencyPenalty;

        // Clamp 0-100
        totalScore = Math.max(0, Math.min(100, totalScore));

        return parseFloat(totalScore.toFixed(2));
    }
}
