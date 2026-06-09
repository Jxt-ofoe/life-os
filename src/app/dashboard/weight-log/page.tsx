import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { weightLog } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { addWeightEntry, deleteWeightEntry } from "@/app/actions/dashboard";
import Link from "next/link";

export default async function WeightLogPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const userId = Number(session.user.id);

  // Query all weight entries
  const userWeights = await db
    .select()
    .from(weightLog)
    .where(eq(weightLog.userId, userId))
    .orderBy(desc(weightLog.date), desc(weightLog.id));

  async function handleAddWeight(formData: FormData) {
    "use server";
    const weight = parseFloat(formData.get("weight") as string);
    const unit = formData.get("unit") as "kg" | "lbs" || "kg";
    const date = formData.get("date") as string;
    const notes = formData.get("notes") as string;

    if (!isNaN(weight) && date) {
      await addWeightEntry(userId, weight, unit, date, notes);
    }
  }

  async function handleDeleteWeight(formData: FormData) {
    "use server";
    const entryId = parseInt(formData.get("entryId") as string);
    if (entryId) {
      await deleteWeightEntry(entryId);
    }
  }

  return (
    <div className="p-6 sm:p-8 lg:p-10 max-w-5xl mx-auto animate-fade-up">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Weight Log</h1>
          <p className="text-neutral-500 text-sm mt-1">Log and monitor your body weight goals over time.</p>
        </div>
        <Link
          href="/dashboard"
          className="text-neutral-500 hover:text-white text-sm transition-colors"
        >
          ← Back to Overview
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Add log entry */}
        <div className="glass-card rounded-2xl p-6 h-fit">
          <h2 className="text-lg font-semibold text-white mb-4">Log Weight</h2>
          <form action={handleAddWeight} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                  Weight Value
                </label>
                <input
                  type="number"
                  name="weight"
                  step="0.1"
                  required
                  placeholder="e.g. 78.5"
                  className="input-base"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                  Weight Unit
                </label>
                <select name="unit" required className="input-base">
                  <option value="kg">kg (Kilograms)</option>
                  <option value="lbs">lbs (Pounds)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                Date
              </label>
              <input
                type="date"
                name="date"
                defaultValue={new Date().toISOString().split("T")[0]}
                required
                className="input-base"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                Notes / Context (optional)
              </label>
              <input
                type="text"
                name="notes"
                placeholder="Morning weight, fasted, post-workout..."
                className="input-base"
              />
            </div>

            <button type="submit" className="btn-gold mt-2">
              Log Record
            </button>
          </form>
        </div>

        {/* Right: History log list */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-600">
              Weight Entry History
            </span>
            <div className="flex-1 h-px bg-neutral-800" />
          </div>

          {userWeights.length === 0 ? (
            <div className="glass rounded-2xl p-12 text-center border border-white/5">
              <p className="text-neutral-500 text-sm">No weight records logged yet. Enter your current weight on the left!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {userWeights.map((entry) => (
                <div key={entry.id} className="glass-card rounded-2xl p-4 border border-white/5 flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-xs text-neutral-500 block">{entry.date}</span>
                    <span className="text-xl font-bold text-white">
                      {entry.weight}
                      <span className="text-xs font-semibold text-amber-500 ml-1">
                        {entry.unit}
                      </span>
                    </span>
                    {entry.notes && (
                      <p className="text-neutral-500 text-xs mt-1 italic">{entry.notes}</p>
                    )}
                  </div>
                  <form action={handleDeleteWeight}>
                    <input type="hidden" name="entryId" value={entry.id} />
                    <button
                      type="submit"
                      className="text-red-500/80 hover:text-red-400 text-xs transition-colors p-2"
                    >
                      Delete
                    </button>
                  </form>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
