"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Monitor, Megaphone, LogOut } from "lucide-react";
import { getSavedUser, logout } from "@/lib/api";
import { useState } from "react";

export default function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [user] = useState(() => getSavedUser());

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  const links = [
    { href: "/board", label: "Notice board", icon: Megaphone },
    { href: "/display", label: "Display", icon: Monitor },
  ];
  if (user?.role && ["Administrator", "Admin", "Faculty"].includes(user.role)) {
    links.push({ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/board" className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-700 text-white">
            <Megaphone size={19} />
          </span>
          <span>
            <span className="block text-sm font-extrabold tracking-wide text-slate-900">DIGITAL BOARD</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">Campus updates</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                pathname === href
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon size={17} />
              <span className="hidden sm:inline">{label}</span>
            </Link>
          ))}
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="ml-1 grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"
              aria-label="Logout"
            >
              <LogOut size={17} />
            </button>
          ) : (
            <Link href="/login" className="ml-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white">
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
