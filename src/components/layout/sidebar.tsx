"use client";

import { LayoutDashboardIcon, ListTodoIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const menus = [
  { href: "/dashboard", label: "개요", icon: LayoutDashboardIcon },
  { href: "/dashboard/tasks", label: "할 일", icon: ListTodoIcon },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 border-b p-2 md:w-52 md:flex-col md:border-r md:border-b-0 md:p-3">
      {menus.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className={cn(
            "flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted",
            pathname === href && "bg-muted font-medium",
          )}
        >
          <Icon className="size-4" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
