"use client";

import { useState, useTransition } from "react";
import { completeOnboarding } from "@/app/actions/auth";
import { useSession } from "next-auth/react";
import { BookOpen, Dumbbell, CheckCircle2 } from "lucide-react";

type Track = "academics" | "gym";

const cards: {
  id: Track;
  label: string;
  desc: string;
  icon: React.ReactNode;
  detail: string;
}[] = [
  {
    id: "academics",
    label: "Academics",
    desc: "Courses · Schedule · Assignments · GPA",
    icon: <BookOpen className="w-9 h-9" />,
    detail: "Plan your semester, manage deadlines, and watch your GPA climb.",
  },
  {
    id: "gym",
    label: "Gym",
    desc: "Workouts · Sets & Reps · Body Weight",
    icon: <Dumbbell className="w-9 h-9" />,
    detail: "Log every session, track progression, and own your physique.",
  },
];

export default function SetupPage() {
  const { data: session } = useSession();
  const [selected, setSelected] = useState<Set<Track>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function toggle(track: Track) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(track)) next.delete(track);
      else next.add(track);
      return next;
    });
  }

  async function handleSubmit() {
    if (selected.size === 0) {
      setError("Please select at least one area to track.");
      return;
    }
    setError(null);
    const userId = session?.user?.id ? Number(session.user.id) : null;
    if (!userId) {
      setError("Session error. Please sign in again.");
      return;
    }
    startTransition(async () => {
      const result = await completeOnboarding(
        userId,
        selected.has("academics"),
        selected.has("gym"),
      );
      if (result?.error) setError(result.error);
    });
  }

  return (
    <main className="min-h-screen bg-neutral-950 flex items-center justify-center p-4 relative overflow-hidden">

      {/* Ambient glow */}
      <div className="glow-gold animate-glow-pulse absolute w-[800px] h-[800px] rounded-full top-[-20%] left-1/2 -translate-x-1/2 pointer-events-none" />

      <div className="w-full max-w-xl relative z-10">

        {/* Header */}
        <div className="text-center mb-10 animate-fade-up">
          <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-500 bg-amber-500/10 border border-amber-500/20 rounded-full px-4 py-1.5 mb-5">
            Setup · Step 1 of 1
          </span>
          <h1 className="text-4xl font-bold text-white leading-tight">
            What are you tracking?
          </h1>
          <p className="mt-3 text-neutral-500 text-sm">
            Select one or both. You can change this anytime in settings.
          </p>
        </div>

        {/* Track cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 animate-fade-up-delay">
          {cards.map((card) => {
            const isSelected = selected.has(card.id);
            return (
              <button
                key={card.id}
                id={`track-${card.id}`}
                onClick={() => toggle(card.id)}
                className={`
                  relative flex flex-col items-start gap-4 rounded-2xl p-6 text-left
                  transition-all duration-300
                  focus:outline-none
                  ${isSelected
                    ? "bg-amber-500/10 border-2 border-amber-500/60 shadow-lg shadow-amber-500/10"
                    : "glass border-2 border-transparent hover:border-white/10 hover:bg-white/[0.04]"
                  }
                `}
              >
                {/* Checkmark */}
                <div
                  className={`absolute top-4 right-4 transition-all duration-300 ${
                    isSelected ? "opacity-100 scale-100" : "opacity-0 scale-75"
                  }`}
                >
                  <CheckCircle2 className="w-5 h-5 text-amber-500" />
                </div>

                {/* Icon */}
                <div
                  className={`p-3 rounded-xl transition-all duration-300 ${
                    isSelected
                      ? "bg-amber-500/20 text-amber-400"
                      : "bg-neutral-800 text-neutral-500"
                  }`}
                >
                  {card.icon}
                </div>

                {/* Text */}
                <div>
                  <p
                    className={`font-semibold text-lg transition-colors duration-200 ${
                      isSelected ? "text-white" : "text-neutral-300"
                    }`}
                  >
                    {card.label}
                  </p>
                  <p className="text-xs text-neutral-600 mt-1 leading-relaxed">
                    {card.desc}
                  </p>
                  <p
                    className={`text-xs mt-3 leading-relaxed transition-colors duration-200 ${
                      isSelected ? "text-amber-500/80" : "text-neutral-700"
                    }`}
                  >
                    {card.detail}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-3 bg-red-950/30 border border-red-900/50 rounded-xl px-4 py-3 mb-5 animate-fade-in">
            <span className="text-red-500 text-xs shrink-0">✕</span>
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* CTA */}
        <button
          id="setup-continue"
          onClick={handleSubmit}
          disabled={isPending || selected.size === 0}
          className="btn-gold"
        >
          {isPending ? (
            <>
              <span className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin-slow mr-2" />
              Setting up your space…
            </>
          ) : (
            <>
              Continue to Dashboard
              <span className="ml-2 text-black/60">→</span>
            </>
          )}
        </button>
      </div>
    </main>
  );
}
