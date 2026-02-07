
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function check() {
    await prisma.task.create({
        data: {
            title: "Test Task",
            effortScore: 1,
            userId: "test-user",
            energyCost: 5 // This should be valid now
        }
    });
}
