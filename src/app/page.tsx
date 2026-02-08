import { FocusCard } from "@/components/FocusCard";
import { Suspense } from "react";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/session";

export const dynamic = 'force-dynamic';

async function getUserData() {
  // Fetch session-isolated user
  return await getSessionUser();
}

export default async function Home() {
  const user = await getUserData();

  return (
    <div className="min-h-screen flex flex-col">
      <Suspense fallback={<div className="flex justify-center items-center h-screen">Loading...</div>}>
        <FocusCard
          initialEnergy={user?.energyLevel || 5}
          userName={user?.name || "Guest"}
          currentPersona={(user?.persona as any) || "STUDENT"}
        />
      </Suspense>
    </div>
  );
}
