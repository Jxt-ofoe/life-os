import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { workouts, workoutSets } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { deleteWorkout } from "@/app/actions/dashboard";
import WorkoutLogForm from "@/components/WorkoutLogForm";
import Link from "next/link";

export default async function WorkoutsPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const userId = Number(session.user.id);

  // Query all workouts for user
  const userWorkouts = await db
    .select()
    .from(workouts)
    .where(eq(workouts.userId, userId))
    .orderBy(desc(workouts.date), desc(workouts.createdAt));

  // Let's query the sets directly using a select query
  const sets = await db
    .select()
    .from(workoutSets)
    .innerJoin(workouts, eq(workoutSets.workoutId, workouts.id))
    .where(eq(workouts.userId, userId))
    .orderBy(workoutSets.order);

  async function handleDeleteWorkout(formData: FormData) {
    "use server";
    const workoutId = parseInt(formData.get("workoutId") as string);
    if (workoutId) {
      await deleteWorkout(workoutId);
    }
  }

  return (
    <div className="p-6 sm:p-8 lg:p-10 max-w-5xl mx-auto animate-fade-up">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Workouts</h1>
          <p className="text-neutral-500 text-sm mt-1">Track your training routines, exercises, and sets progression.</p>
        </div>
        <Link
          href="/dashboard"
          className="text-neutral-500 hover:text-white text-sm transition-colors"
        >
          ← Back to Overview
        </Link>
      </div>

      {/* Interactive log form component */}
      <WorkoutLogForm userId={userId} />

      {/* Log list */}
      <div className="mt-8 space-y-6">
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-600">
            Training History
          </span>
          <div className="flex-1 h-px bg-neutral-800" />
        </div>

        {userWorkouts.length === 0 ? (
          <div className="glass rounded-2xl p-12 text-center border border-white/5">
            <p className="text-neutral-500 text-sm">No workout sessions logged yet. Log your first routine above!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {userWorkouts.map((workout) => {
              const workoutSetsList = sets.filter((s) => s.workout_sets.workoutId === workout.id);

              return (
                <div key={workout.id} className="glass-card rounded-2xl p-5 border border-white/5 flex flex-col justify-between">
                  <div className="flex items-start justify-between border-b border-white/5 pb-3">
                    <div>
                      <h3 className="font-semibold text-white text-base">{workout.routineName}</h3>
                      <p className="text-neutral-500 text-xs mt-1">{workout.date}</p>
                    </div>
                    <form action={handleDeleteWorkout}>
                      <input type="hidden" name="workoutId" value={workout.id} />
                      <button
                        type="submit"
                        className="text-red-500/80 hover:text-red-400 text-xs transition-colors"
                      >
                        Delete Session
                      </button>
                    </form>
                  </div>

                  {workout.notes && (
                    <p className="text-neutral-400 text-xs mt-3 bg-white/[0.01] border border-white/5 p-3 rounded-lg leading-relaxed">
                      <span className="font-semibold text-neutral-500 mr-2">Notes:</span>
                      {workout.notes}
                    </p>
                  )}

                  {/* Workout sets display */}
                  <div className="mt-4 space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                      Exercise Breakdown
                    </p>
                    {workoutSetsList.length === 0 ? (
                      <p className="text-neutral-600 text-xs">No exercise sets logged.</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {workoutSetsList.map((s) => (
                          <div key={s.workout_sets.id} className="flex justify-between items-center p-2.5 rounded-lg bg-white/[0.01] border border-white/5 text-xs text-neutral-300">
                            <span className="font-semibold text-white">{s.workout_sets.exercise}</span>
                            <span className="text-neutral-500 text-[11px]">
                              {s.workout_sets.sets} sets × {s.workout_sets.reps} reps @ {s.workout_sets.weightKg} kg
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
