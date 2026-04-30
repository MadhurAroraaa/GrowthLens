"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Scale } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const LINKS: Record<string, { href: string; label: string }[]> = {
  investor: [
    { href: "/investor", label: "Dashboard" },
    { href: "/startups", label: "Deals" },
  ],
  startup: [
    { href: "/startup", label: "Workspace" },
    { href: "/startups", label: "Market" },
  ],
  bank: [{ href: "/bank", label: "Credit Desk" }],
  admin: [
    { href: "/admin", label: "Control" },
    { href: "/startups", label: "Deals" },
  ],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const links = user ? LINKS[user.role] ?? [] : [];

  const handleLogout = () => {
    void logout();
    router.push("/");
  };

  return (
    <nav className="sticky top-0 z-30 border-b border-[#d8cfc0] bg-[#f4f0e8]/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link href={user ? `/${user.role}` : "/"} className="flex shrink-0 items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#16211d] text-sm font-black text-[#fffdf7]">
            GL
          </span>
          <span className="hidden sm:block">
            <span className="block text-base font-black leading-none text-[#16211d]">GrowthLens</span>
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#647069]">AI deal room</span>
          </span>
        </Link>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-2 overflow-x-auto">
          <Link
            href="/legal"
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${
              pathname.startsWith("/legal") ? "bg-[#16211d] text-[#fffdf7]" : "text-[#647069] hover:bg-[#ece5d8]"
            }`}
          >
            <Scale size={15} />
            Legal
          </Link>
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                pathname === l.href ? "bg-[#16211d] text-[#fffdf7]" : "text-[#16211d] hover:bg-[#ece5d8]"
              }`}
            >
              {l.label}
            </Link>
          ))}
          {user && (
            <div className="ml-1 flex shrink-0 items-center gap-2 border-l border-[#d8cfc0] pl-3">
              <span className="hidden max-w-40 truncate text-sm font-semibold text-[#647069] md:inline">
                {user.name} / {user.role}
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-lg border border-[#d8cfc0] bg-[#fffdf7] px-3 py-2 text-sm font-semibold text-[#16211d] hover:bg-[#ece5d8]"
              >
                <LogOut size={15} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
