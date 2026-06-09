"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useSession } from "next-auth/react";
import {
  LayoutDashboard,
  BookOpen,
  Calendar,
  ClipboardList,
  BarChart3,
  Dumbbell,
  Weight,
  LogOut,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

// ── Individual nav link ────────────────────────────────────────────────────
function NavLink({ item }: { item: NavItem }) {
  const pathname = usePathname();
  const isActive =
    item.href === "/dashboard"
      ? pathname === "/dashboard"
      : pathname.startsWith(item.href);

  return (
    <Link
      href={item.href}
      className={`
        relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
        transition-all duration-200 group
        ${isActive
          ? "bg-amber-500/10 text-amber-400"
          : "text-neutral-500 hover:text-neutral-200 hover:bg-white/[0.04]"
        }
      `}
    >
      {/* Active bar */}
      {isActive && <div className="nav-active-bar" />}

      {/* Icon */}
      <span
        className={`shrink-0 transition-colors duration-200 ${
          isActive ? "text-amber-500" : "text-neutral-600 group-hover:text-neutral-400"
        }`}
      >
        {item.icon}
      </span>

      {/* Label */}
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

// ── Nav section header ─────────────────────────────────────────────────────
function NavSection({ label, items }: { label: string; items: NavItem[] }) {
  return (
    <div className="mb-5">
      <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-neutral-700 px-3 mb-2">
        {label}
      </p>
      <div className="space-y-0.5">
        {items.map((item) => (
          <NavLink key={item.href} item={item} />
        ))}
      </div>
    </div>
  );
}

// ── User avatar (initials) ─────────────────────────────────────────────────
function UserAvatar({ name }: { name: string }) {
  const initials = name
    .split(/[\s_]/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shrink-0">
      <span className="text-xs font-bold text-black">{initials || "?"}</span>
    </div>
  );
}

// ── Sidebar ────────────────────────────────────────────────────────────────
export default function DashboardSidebar() {
  const { data: session } = useSession();
  const user = session?.user;

  const baseNav: NavItem[] = [
    {
      href: "/dashboard",
      label: "Overview",
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
  ];

  const academicsNav: NavItem[] = [
    { href: "/dashboard/courses",     label: "Courses",     icon: <BookOpen      className="w-4 h-4" /> },
    { href: "/dashboard/schedule",    label: "Schedule",    icon: <Calendar      className="w-4 h-4" /> },
    { href: "/dashboard/assignments", label: "Assignments", icon: <ClipboardList className="w-4 h-4" /> },
    { href: "/dashboard/grades",      label: "Grades",      icon: <BarChart3     className="w-4 h-4" /> },
  ];

  const gymNav: NavItem[] = [
    { href: "/dashboard/workouts",   label: "Workouts",   icon: <Dumbbell className="w-4 h-4" /> },
    { href: "/dashboard/weight-log", label: "Weight Log", icon: <Weight   className="w-4 h-4" /> },
  ];

  return (
    <aside className="w-56 shrink-0 bg-neutral-950 border-r border-neutral-900 flex flex-col h-screen sticky top-0">

      {/* ── Brand ─────────────────────────────────────────────────────── */}
      <div className="px-5 pt-6 pb-5 border-b border-neutral-900">
        <h1 className="text-lg font-bold tracking-tight">
          <span className="text-white">Life</span>
          <span className="gold-text">OS</span>
        </h1>
        <p className="text-[11px] text-neutral-700 mt-0.5 font-medium">
          Personal OS
        </p>
      </div>

      {/* ── Nav ───────────────────────────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
        <NavSection label="General" items={baseNav} />

        {user?.tracksAcademics && (
          <NavSection label="Academics" items={academicsNav} />
        )}

        {user?.tracksGym && (
          <NavSection label="Gym" items={gymNav} />
        )}
      </nav>

      {/* ── Footer ────────────────────────────────────────────────────── */}
      <div className="px-3 py-4 border-t border-neutral-900">

        {/* User row */}
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-xl mb-2">
          <UserAvatar name={user?.username ?? "?"} />
          <div className="min-w-0">
            <p className="text-sm font-medium text-neutral-300 truncate">
              {user?.username ?? "…"}
            </p>
            <p className="text-[10px] text-neutral-700">Active</p>
          </div>
        </div>

        {/* Sign out */}
        <button
          id="sidebar-signout"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium
                     text-neutral-600 hover:text-red-400 hover:bg-red-950/25
                     transition-all duration-200 group"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
