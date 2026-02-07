
// @ts-nocheck
import { prisma } from "@/lib/db";
import { updateUserEnergy } from "@/actions/userActions";

async function verify() {
    console.log("Verifying Energy Persistence...");

    const user = await prisma.user.findFirst();
    if (!user) { console.log("No user found."); return; }

    console.log(`Current Energy: ${user.energyLevel}`);

    // Simulate User Click (Update to 8 - High Energy)
    console.log("Simulating click: High Energy (8)...");
    const result = await updateUserEnergy(user.id, 8);

    if (result.success) {
        console.log("Update success!");

        // Check DB Persistence
        const updatedUser = await prisma.user.findUnique({ where: { id: user.id } });
        console.log(`New DB Energy Level: ${updatedUser?.energyLevel}`);

        if (updatedUser?.energyLevel === 8) {
            console.log("✅ VERIFIED: Energy level persists in DB.");
        } else {
            console.log("❌ FAILED: Energy level did not update.");
        }

    } else {
        console.log("Update failed.");
    }
}

verify();
