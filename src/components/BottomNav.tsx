"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CirclePlus, Home, ListTodo, Settings, Lightbulb, Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav() {
    const pathname = usePathname();

    const routes = [
        {
            label: "Focus",
            icon: Home,
            href: "/",
        },
        {
            label: "Capture",
            icon: CirclePlus,
            href: "/capture",
        },
        {
            label: "Tasks",
            icon: ListTodo,
            href: "/tasks",
        },
        {
            label: "Insights",
            icon: Lightbulb,
            href: "/insights",
        },
        {
            label: "Reflection",
            icon: Leaf,
            href: "/reflection",
        },
        {
            label: "Profile",
            icon: Settings,
            href: "/settings",
        },
    ];

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 p-4 pb-6 lg:hidden">
            <nav className="mx-auto max-w-md bg-card/80 backdrop-blur-xl border border-border shadow-lg rounded-full px-6 py-3 flex justify-between items-center transition-all duration-300">
                {routes.map((route) => (
                    <Link
                        key={route.href}
                        href={route.href}
                        className={cn(
                            "flex flex-col items-center justify-center space-y-1 transition-colors relative group w-16",
                            pathname === route.href
                                ? "text-primary font-medium"
                                : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <route.icon
                            className={cn(
                                "h-6 w-6 transition-transform duration-300",
                                pathname === route.href ? "scale-110" : "group-hover:scale-110"
                            )}
                            strokeWidth={pathname === route.href ? 2.5 : 2}
                        />
                        {pathname === route.href && (
                            <span className="absolute -bottom-2 w-1 h-1 bg-primary rounded-full animate-in fade-in zoom-in" />
                        )}
                    </Link>
                ))}
            </nav>
        </div>
    );
}
