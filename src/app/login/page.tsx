"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const DASHBOARD: Record<string, string> = {
  investor: "/investor",
  startup: "/startup",
  bank: "/bank",
  admin: "/admin",
};

const DEMO_PASSWORD = "$2b$10$ObgflOubAEViPnfbuvbC2eZ6zGzGWUMLvP2YRYbFSx3qiTRcnAVAy";
const DEMO_ACCOUNTS = [
  { role: "Admin", email: "admin@growthlens.ai" },
  { role: "Investor", email: "investor@growthlens.ai" },
  { role: "Bank", email: "bank@growthlens.ai" },
  { role: "Startup", email: "startup@growthlens.ai" },
];

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Enter email and password");
      return;
    }
    const loggedInUser = await login(email, password);
    if (!loggedInUser) {
      setError("Invalid email or password");
      return;
    }
    router.push(DASHBOARD[loggedInUser.role ?? "investor"] ?? "/investor");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-8 shadow-2xl shadow-black/40"
      >
        <h1 className="mb-6 text-2xl font-bold text-white">Login</h1>
        {error && (
          <div className="mb-4 rounded-lg border border-red-500/40 bg-red-900/40 p-3 text-sm text-red-200">{error}</div>
        )}
        <div className="mb-4">
          <label className="mb-1.5 block text-sm font-medium text-slate-300">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div className="mb-6">
          <label className="mb-1.5 block text-sm font-medium text-slate-300">Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 pr-12 text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-700 hover:text-white"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        <button
          type="submit"
          className="w-full rounded-lg bg-emerald-600 py-2 font-semibold text-white transition hover:bg-emerald-500"
        >
          Login
        </button>
        <div className="mt-5 rounded-lg border border-slate-700 bg-slate-800 p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-300">Demo Accounts</p>
          {/* <p className="mb-2 text-xs text-slate-300">Password for all: <span className="font-semibold text-emerald-300">{DEMO_PASSWORD}</span></p> */}
          <div className="space-y-1.5">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => {
                  setEmail(account.email);
                  setPassword(DEMO_PASSWORD);
                }}
                className="flex w-full items-center justify-between rounded border border-slate-600 px-2.5 py-1.5 text-left text-xs text-slate-200 transition hover:bg-slate-700"
              >
                <span className="font-medium">{account.role}</span>
                {/* <span className="text-slate-300">{account.email}</span> */}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-4 text-center text-sm text-slate-300">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-emerald-400 hover:underline">
            Sign Up
          </Link>
        </p>
      </form>
    </div>
  );
}
