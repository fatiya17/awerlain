import { FocusCard } from "@/components/FocusCard";
import { Suspense } from "react";
import { prisma } from "@/lib/db";

async function getUserData() {
  // MVP: Fetch demo user or first user
  return await prisma.user.findFirst();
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
