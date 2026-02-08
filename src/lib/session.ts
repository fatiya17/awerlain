import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { User } from "@prisma/client";

const COOKIE_NAME = "x-device-id";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

/**
 * Getting the current user based on the device cookies.
 * If no cookie exists, it creates a new one.
 * If user does not exist in DB for that cookie, it creates a new User.
 */
export async function getSessionUser(): Promise<User> {
    const cookieStore = await cookies();
    let deviceId = cookieStore.get(COOKIE_NAME)?.value;

    // 1. If no cookie, generate a new Device ID
    if (!deviceId) {
        // Use Node.js built-in randomUUID to avoid external dependencies
        deviceId = crypto.randomUUID();

        // Set the cookie for future requests
        cookieStore.set(COOKIE_NAME, deviceId, {
            path: "/",
            maxAge: COOKIE_MAX_AGE,
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
        });
    }

    // 2. Find User in DB
    // We utilize the 'email' field to identify the device.
    // Format: {deviceId}@awerlain.session
    const sessionEmail = `${deviceId}@awerlain.session`;

    let user = await prisma.user.findUnique({
        where: { email: sessionEmail },
    });

    // 3. If User doesn't exist, Create it
    if (!user) {
        try {
            user = await prisma.user.create({
                data: {
                    email: sessionEmail,
                    name: "Guest User",
                    persona: "STUDENT", // Default
                    energyLevel: 5,
                },
            });
        } catch (error) {
            // Race condition fallback: try finding again
            user = await prisma.user.findUnique({
                where: { email: sessionEmail },
            });

            if (!user) throw new Error("Failed to create session user");
        }
    }

    return user;
}
