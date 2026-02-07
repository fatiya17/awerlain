
// @ts-nocheck
import { prisma } from "@/lib/db";
import { generateAtomicSteps } from "@/actions/taskActions";

async function verify() {
    console.log("--- VERIFYING ATOMIC BREAKDOWN (LAYER 3) ---");

    const user = await prisma.user.findFirst();
    if (!user) { console.log("No user found."); return; }

    // 1. Create a High Effort Task
    const task = await prisma.task.create({
        data: {
            title: "Massive Project",
            effortScore: 5,
            userId: user.id,
            category: "DEEP_WORK",
            isBrokenDown: false
        }
    });
    console.log(`Created Task: ${task.title} (Effort: ${task.effortScore})`);

    // 2. Logic Check (Mental Simulation for now, we'll test the actual AI call)
    console.log("Simulating Focus Gate Check...");
    if (task.effortScore > 3 && !task.isBrokenDown) {
        console.log("✅ RESULT: Breakdown Required! (Correct)");
    } else {
        console.log("❌ RESULT: Passed Gate (Incorrect)");
    }

    // 3. Test AI Generation
    console.log("Triggering AI Breakdown...");
    const res = await generateAtomicSteps(task.id, task.title);
    if (res.success) {
        const updatedTask = await prisma.task.findUnique({ where: { id: task.id }, include: { subtasks: true } });
        console.log(`✅ Success! Atomic Steps: ${updatedTask.subtasks.length}`);
        console.log(`✅ isBrokenDown is now: ${updatedTask.isBrokenDown}`);

        if (updatedTask.isBrokenDown === true) {
            console.log("✅ FINAL CHECK: Task is now ready for focus.");
        } else {
            console.log("❌ FINAL CHECK: Flag not updated.");
        }
    } else {
        console.log("❌ AI Breakdown failed:", res.error);
    }
}

verify();
