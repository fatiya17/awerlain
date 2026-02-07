
// @ts-nocheck
import { prisma } from "@/lib/db";

async function cleanup() {
    console.log("Cleaning up test tasks...");
    try {
        const result = await prisma.task.deleteMany({
            where: {
                title: {
                    in: [
                        "Control Task",
                        "High Impact Task",
                        "Urgent Task",
                        "Energy Test Task"
                    ]
                }
            }
        });
        console.log(`Deleted ${result.count} test tasks.`);
    } catch (e) {
        console.error("Error cleaning up:", e);
    }
}

cleanup();
