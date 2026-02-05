"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Layout, Zap, Sun, Settings, LogOut, Lightbulb, Leaf, Home, CirclePlus, ListTodo } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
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
        <aside className="hidden lg:block fixed left-4 top-1/2 -translate-y-1/2 z-50">
            <nav className="bg-card/80 backdrop-blur-xl border border-border shadow-lg rounded-full px-3 py-6 flex flex-col items-center gap-7 transition-all duration-300">
                {routes.map((route) => (
                    <Link
                        key={route.href}
                        href={route.href}
                        className={cn(
                            "flex flex-col items-center justify-center transition-all relative group w-12 h-12 rounded-full",
                            pathname === route.href
                                ? "text-primary font-medium bg-primary/10"
                                : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                        )}
                        title={route.label}
                    >
                        <route.icon
                            className={cn(
                                "h-6 w-6 transition-transform duration-300",
                                pathname === route.href ? "scale-110" : "group-hover:scale-110"
                            )}
                            strokeWidth={pathname === route.href ? 2.5 : 2}
                        />
                    </Link>
                ))}
            </nav>
        </aside>
    );
}
