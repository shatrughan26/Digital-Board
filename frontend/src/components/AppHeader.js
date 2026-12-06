"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Monitor, Megaphone, LogOut, UserRound } from "lucide-react";
import {
  getSavedUserSnapshot,
  logout,
  subscribeToSavedUser,
} from "@/lib/api";
import { useState, useSyncExternalStore } from "react";

export default function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [profileOpen, setProfileOpen] = useState(false);
  const savedUser = useSyncExternalStore(
    subscribeToSavedUser,
    getSavedUserSnapshot,
    () => null,
  );
  let user = null;
  try {
    user = savedUser ? JSON.parse(savedUser) : null;
  } catch {
    user = null;
  }
  const username = user?.username || user?.email || "Profile";

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  const links = [
    { href: "/board", label: "Notice board", icon: Megaphone },
    { href: "/display", label: "Display", icon: Monitor },
  ];
  if (user?.role && ["Super Admin", "Administrator", "Admin", "Faculty"].includes(user.role)) {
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
            <>
              <div className="relative ml-1">
                <button
                  type="button"
                  onClick={() => setProfileOpen((open) => !open)}
                  className="flex h-9 max-w-40 items-center gap-2 rounded-lg bg-slate-100 px-3 text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                  aria-label={`Profile for ${username}`}
                  aria-expanded={profileOpen}
                  aria-haspopup="true"
                >
                  <UserRound size={17} className="shrink-0" />
                  <span className="truncate">{username}</span>
                </button>
                {profileOpen ? (
                  <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Signed in as
                    </p>
                    <p className="mt-1 break-words font-bold text-slate-900">
                      {username}
                    </p>
                    {user.role ? (
                      <p className="mt-1 text-sm text-slate-500">{user.role}</p>
                    ) : null}
                  </div>
                ) : null}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="ml-1 grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"
                aria-label="Logout"
              >
                <LogOut size={17} />
              </button>
            </>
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
