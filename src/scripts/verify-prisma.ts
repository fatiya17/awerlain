
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    console.log("Connecting to Prisma...");
    try {
        const count = await prisma.task.count();
        console.log("Successfully connected! Task count:", count);

        // Check FocusSession
        try {
            // @ts-ignore
            if (prisma.focusSession) {
                // @ts-ignore
                const focusCount = await prisma.focusSession.count();
                console.log("FocusSession model exists. Count:", focusCount);
            } else {
                console.error("CRITICAL: prisma.focusSession is undefined on client!");
            }
        } catch (e) {
            console.error("Error accessing FocusSession:", e);
        }

    } catch (e) {
        console.error("Connection failed:", e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
