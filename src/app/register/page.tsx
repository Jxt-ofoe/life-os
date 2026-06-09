"use client";

import { useState, useTransition } from "react";
import { registerUser } from "@/app/actions/auth";
import Link from "next/link";

export default function RegisterPage() {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await registerUser(formData);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <main className="min-h-screen bg-neutral-950 flex items-center justify-center p-4 relative overflow-hidden">

      {/* Ambient glow blobs */}
      <div className="glow-gold animate-glow-pulse absolute w-[700px] h-[700px] rounded-full top-[-10%] left-1/2 -translate-x-1/2 pointer-events-none" />
      <div className="glow-gold-sm absolute w-[350px] h-[350px] rounded-full bottom-0 left-0 pointer-events-none" />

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
            Build your system. Own your progress.
          </p>
        </div>

        {/* Card */}
        <div className="glass-card rounded-2xl p-8 animate-fade-up-delay">

          <div className="mb-7">
            <h2 className="text-xl font-semibold text-white">Create account</h2>
            <p className="text-sm text-neutral-500 mt-1">Start tracking what matters.</p>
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
              <p className="mt-1.5 text-[11px] text-neutral-700">
                Letters, numbers, and underscores only.
              </p>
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
                autoComplete="new-password"
                required
                className="input-base"
                placeholder="At least 8 characters"
              />
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirm"
                className="block text-[11px] font-semibold text-neutral-500 uppercase tracking-widest mb-2"
              >
                Confirm Password
              </label>
              <input
                id="confirm"
                name="confirm"
                type="password"
                autoComplete="new-password"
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
                  Creating account…
                </>
              ) : (
                "Create account"
              )}
            </button>
          </form>

          {/* Divider + footer link */}
          <div className="mt-7 pt-6 border-t border-white/5 text-center">
            <p className="text-sm text-neutral-600">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-amber-500 hover:text-amber-300 font-medium transition-colors duration-200"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
