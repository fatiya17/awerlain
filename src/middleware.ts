import { NextResponse } from "next/server";
import { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
    const response = NextResponse.next();

    // Check for existing device ID cookie
    const deviceId = request.cookies.get("x-device-id")?.value;

    if (!deviceId) {
        // Generate new ID if missing
        const newDeviceId = crypto.randomUUID();

        // Set cookie on the response
        response.cookies.set("x-device-id", newDeviceId, {
            path: "/",
            maxAge: 60 * 60 * 24 * 365, // 1 year
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
        });

        // Also set it on the request header so downstream components can see it immediately
        request.cookies.set("x-device-id", newDeviceId);

        // Note: For Server Actions to see it in the *same* request loop, 
        // passing it via header might be needed if they read headers not cookies.
        // But standard cookies() read should work with response.cookies set? 
        // Actually, Next.js middleware cookie setting is for the *client* to receive.
        // To make it available to the *current* render, we might need to set a header.
        response.headers.set("x-device-id", newDeviceId);
    }

    return response;
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public folder
         */
        "/((?!api|_next/static|_next/image|favicon.ico|assets).*)",
    ],
};
