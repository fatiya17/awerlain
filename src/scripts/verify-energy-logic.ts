
// @ts-nocheck
import { DecisionEngine } from "../lib/logic";

const mockUser = (energy: number) => ({
    id: "user-1",
    persona: "STUDENT",
    energyLevel: energy,
    dailyExecutionScore: 0,
    createdAt: new Date(),
    updatedAt: new Date()
});

const mockTask = (effort: number, category: string) => ({
    id: "task-1",
    title: "Test Task",
    status: "TODO",
    effortScore: effort,
    category: category,
    deadline: null,
    priorityScore: 0,
    resistanceScore: 0,
    skipCount: 0,
    isBrokenDown: false,
    energyCost: 0,
    impact: 5,
    strategicValue: 3,
    createdAt: new Date(),
    updatedAt: new Date(),
    userId: "user-1"
});

function test(name: string, energy: number, effort: number, category: string) {
    const user = mockUser(energy);
    const task = mockTask(effort, category);
    const score = DecisionEngine.calculateScore(task, user);
    console.log(`[${name}] Energy: ${energy}, Effort: ${effort}, Cat: ${category} -> Score: ${score}`);
}

console.log("--- VERIFYING ENERGY MATCHING LOGIC ---");

// 1. High Energy Matches
test("High Energy + Deep Work", 9, 5, "DEEP_WORK"); // Should be very high
test("High Energy + Admin", 9, 1, "SHALLOW_WORK");    // Should be penalized/lower

// 2. Low Energy Matches
test("Low Energy + Deep Work", 2, 5, "DEEP_WORK");   // Should be penalized heavily
test("Low Energy + Admin", 2, 1, "SHALLOW_WORK");      // Should be boosted

// 3. Medium Energy
test("Med Energy + Medium Task", 5, 3, "SHALLOW_WORK");
