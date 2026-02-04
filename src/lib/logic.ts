import { Task, User, Persona } from "@prisma/client";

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

export class DecisionEngine {

    /**
     * Calculates the priority score for a task.
     * Higher score = Higher priority.
     */
    static calculateScore(task: Task, user: User): number {
        const weights = PERSONA_WEIGHTS[user.persona];

        // 1. Calculate Urgency (Days until deadline)
        let urgencyScore = 0;
        if (task.deadline) {
            const now = new Date().getTime();
            const due = new Date(task.deadline).getTime();
            const diffDays = (due - now) / (1000 * 3600 * 24);

            if (diffDays <= 0) urgencyScore = 100; // Overdue!
            else if (diffDays <= 1) urgencyScore = 90;
            else if (diffDays <= 3) urgencyScore = 70;
            else if (diffDays <= 7) urgencyScore = 40;
            else urgencyScore = 10;
        } else {
            // No deadline tasks drift to the bottom unless effort is low
            urgencyScore = 5;
        }

        // 2. Effort Score (User inputs 1-5, where 5 is Hard)
        // We want to prioritize quick wins (Low Effort) BUT also Big Rocks (High Effort) depending on strategy.
        // Standard Strategy: Weighted Shortest Job First (WSJF)ish approach.
        // For now: Invert effort. Low effort (1) = High Score (5). 
        // This promotes momentum ("Snowball method").
        // UNLESS it's a Developer, who might want to tackle Hardest First (Eat the Frog).

        let effortComponent = 0;
        if (user.persona === 'DEVELOPER') {
            // Devs might prioritize standard effort 
            effortComponent = task.effortScore * 10;
        } else {
            // Others prefer quick wins
            effortComponent = (6 - task.effortScore) * 10;
        }

        // 3. Energy Fit
        // If Task Effort matches User Energy, boost it.
        // High Energy (8-10) should match High Effort (4-5).
        // Low Energy (1-3) should match Low Effort (1-2).
        let energyFitScore = 0;
        const userHighEnergy = user.energyLevel >= 7;
        const taskHighEffort = task.effortScore >= 4;

        if (userHighEnergy && taskHighEffort) energyFitScore = 20; // Flow state candidate
        if (!userHighEnergy && !taskHighEffort) energyFitScore = 15; // Easy win for tired user
        if (!userHighEnergy && taskHighEffort) energyFitScore = -20; // Avoid burnout

        // Final Calculation
        const totalScore =
            (urgencyScore * weights.urgency) +
            (urgencyScore * weights.deadline) + // Deadline modifies urgency impact
            (effortComponent * weights.effort) +
            (energyFitScore * weights.energyFit);

        return parseFloat(totalScore.toFixed(2));
    }
}
