"use client";

export default function Greeting({ username }: { username: string }) {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  // Pick a relevant emoji based on time of day
  const emoji = hour < 12 ? "☀️" : hour < 17 ? "⚡" : "🌙";

  return (
    <div className="mb-10">
      <p className="text-amber-500/80 text-sm font-medium tracking-wide mb-1.5">
        {emoji} {greeting}
      </p>
      <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
        {username}
        <span className="text-neutral-700 font-light ml-2">—</span>
      </h1>
      <p className="text-neutral-600 mt-1.5 text-sm">
        Here&apos;s your Life OS overview.
      </p>
    </div>
  );
}
