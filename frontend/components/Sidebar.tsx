"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import {
    LayoutDashboard,
    MessageSquare,
    Settings,
    LogOut,
    User,
    FileText
} from "lucide-react";
import clsx from "clsx";
import { ModeToggle } from "./mode-toggle";

export default function Sidebar() {
    const pathname = usePathname();
    const { logout, user } = useAuth();

    const navigation = [
        { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
        { name: "Research", href: "/dashboard/research", icon: MessageSquare },
        { name: "History", href: "/dashboard/history", icon: FileText },
        { name: "Settings", href: "/dashboard/settings", icon: Settings },
    ];

    return (
        <div className="flex h-full w-64 flex-col bg-gray-900 text-white">
            <div className="flex h-16 items-center justify-center border-b border-gray-800">
                <h1 className="text-xl font-bold">ResearchAI</h1>
            </div>

            <div className="flex flex-1 flex-col overflow-y-auto pt-5 pb-4">
                <nav className="mt-5 flex-1 space-y-1 px-2">
                    {navigation.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={clsx(
                                    isActive
                                        ? "bg-gray-800 text-white"
                                        : "text-gray-300 hover:bg-gray-800 hover:text-white",
                                    "group flex items-center rounded-md px-2 py-2 text-sm font-medium transition-colors"
                                )}
                            >
                                <item.icon
                                    className={clsx(
                                        isActive ? "text-white" : "text-gray-400 group-hover:text-white",
                                        "mr-3 h-5 w-5 flex-shrink-0"
                                    )}
                                    aria-hidden="true"
                                />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="border-t border-gray-800 p-4">
                <div className="flex items-center">
                    <div className="ml-3">
                        <p className="text-sm font-medium text-white">{user?.full_name || "User"}</p>
                        <p className="text-xs font-medium text-gray-400">{user?.email}</p>
                    </div>
                </div>
                <div className="mt-4 flex flex-col space-y-2">
                    <div className="px-1">
                        <ModeToggle />
                    </div>
                    <button
                        onClick={logout}
                        className="flex w-full items-center justify-center rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none"
                    >
                        <LogOut className="mr-2 h-4 w-4" />
                        Sign out
                    </button>
                </div>
            </div>
        </div>
    );
}
