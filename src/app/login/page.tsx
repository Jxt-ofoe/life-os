"use client";

import { useState, useTransition } from "react";
import { loginUser } from "@/app/actions/auth";
import Link from "next/link";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await loginUser(formData);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <main className="min-h-screen bg-neutral-950 flex items-center justify-center p-4 relative overflow-hidden">

      {/* Ambient glow blobs */}
      <div className="glow-gold animate-glow-pulse absolute w-[700px] h-[700px] rounded-full top-[-10%] left-1/2 -translate-x-1/2 pointer-events-none" />
      <div className="glow-gold-sm absolute w-[400px] h-[400px] rounded-full bottom-[-5%] right-[-5%] pointer-events-none" />

      <div className="w-full max-w-[420px] relative z-10">

        {/* Brand */}
        <div className="text-center mb-10 animate-fade-up">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 mb-5">
            <span className="text-xl">⚡</span>
          </div>
          <h1 className="text-5xl font-bold tracking-tight leading-none">
            <span className="text-white">Life</span>
            <span className="gold-shimmer">OS</span>
          </h1>
          <p className="mt-3 text-neutral-500 text-sm tracking-wide">
            Your personal operating system.
          </p>
        </div>

        {/* Card */}
        <div className="glass-card rounded-2xl p-8 animate-fade-up-delay">

          <div className="mb-7">
            <h2 className="text-xl font-semibold text-white">Welcome back</h2>
            <p className="text-sm text-neutral-500 mt-1">Sign in to continue your journey.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Username */}
            <div>
              <label
                htmlFor="username"
                className="block text-[11px] font-semibold text-neutral-500 uppercase tracking-widest mb-2"
              >
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                className="input-base"
                placeholder="your_username"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-[11px] font-semibold text-neutral-500 uppercase tracking-widest mb-2"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="input-base"
                placeholder="••••••••"
              />
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-3 bg-red-950/30 border border-red-900/50 rounded-xl px-4 py-3 animate-fade-in">
                <span className="text-red-500 text-xs mt-0.5 shrink-0">✕</span>
                <p className="text-red-400 text-sm leading-snug">{error}</p>
              </div>
            )}

            {/* Submit */}
            <button type="submit" disabled={isPending} className="btn-gold mt-1">
              {isPending ? (
                <>
                  <span className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin-slow mr-2" />
                  Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          {/* Divider + footer link */}
          <div className="mt-7 pt-6 border-t border-white/5 text-center">
            <p className="text-sm text-neutral-600">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="text-amber-500 hover:text-amber-300 font-medium transition-colors duration-200"
              >
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
