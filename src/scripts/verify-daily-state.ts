
// @ts-nocheck
import { prisma } from "@/lib/db";

async function verify() {
    console.log("Verifying UserDailyState Creation...");

    const user = await prisma.user.findFirst();
    if (!user) { console.log("No user found."); return; }

    try {
        const dailyState = await prisma.userDailyState.create({
            data: {
                userId: user.id,
                energyLevel: "HIGH",
                source: "MANUAL"
            }
        });
        console.log("✅ Created UserDailyState:", dailyState);
    } catch (e) {
        console.error("❌ Failed to create UserDailyState:", e);
    }
}

verify();
