"use client";

import { useState } from "react";
import { addWorkout } from "@/app/actions/dashboard";

interface SetInput {
  exercise: string;
  sets: number;
  reps: number;
  weightKg: number;
}

export default function WorkoutLogForm({ userId }: { userId: number }) {
  const [isOpen, setIsOpen] = useState(false);
  const [routineName, setRoutineName] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");
  const [setsList, setSetsList] = useState<SetInput[]>([
    { exercise: "", sets: 3, reps: 10, weightKg: 60 }
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addSetRow = () => {
    setSetsList([...setsList, { exercise: "", sets: 3, reps: 10, weightKg: 60 }]);
  };

  const removeSetRow = (index: number) => {
    if (setsList.length > 1) {
      setSetsList(setsList.filter((_, i) => i !== index));
    }
  };

  const handleSetChange = (index: number, field: keyof SetInput, value: any) => {
    const list = [...setsList];
    list[index] = { ...list[index], [field]: value };
    setSetsList(list);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!routineName.trim()) {
      setError("Routine name is required.");
      return;
    }
    const invalidSet = setsList.find(s => !s.exercise.trim());
    if (invalidSet) {
      setError("Please fill out exercise names for all rows.");
      return;
    }

    setIsSubmitting(true);
    const result = await addWorkout(userId, routineName, date, notes, setsList);
    setIsSubmitting(false);

    if (result?.error) {
      setError(result.error);
    } else {
      // Clear form and close
      setRoutineName("");
      setNotes("");
      setSetsList([{ exercise: "", sets: 3, reps: 10, weightKg: 60 }]);
      setIsOpen(false);
    }
  };

  return (
    <div className="mb-6">
      {!isOpen ? (
        <button onClick={() => setIsOpen(true)} className="btn-gold max-w-xs">
          + Log New Workout
        </button>
      ) : (
        <div className="glass-card rounded-2xl p-6 border border-white/5 animate-fade-up">
          <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
            <h2 className="text-lg font-semibold text-white">Log Workout Session</h2>
            <button onClick={() => setIsOpen(false)} className="text-neutral-500 hover:text-white text-sm">
              Cancel
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-950/30 border border-red-900/50 rounded-xl px-4 py-3 text-red-400 text-xs">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                  Routine Name
                </label>
                <input
                  type="text"
                  value={routineName}
                  onChange={(e) => setRoutineName(e.target.value)}
                  placeholder="e.g. Push Day, Leg Day A"
                  className="input-base"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="input-base"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                Session Notes (optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="How did you feel? RPE, energy levels..."
                className="input-base"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2 mb-3">
                Exercises & Sets
              </label>

              <div className="space-y-3">
                {setsList.map((set, index) => (
                  <div key={index} className="flex flex-wrap items-center gap-3 bg-white/[0.01] border border-white/5 p-3 rounded-xl">
                    <div className="flex-1 min-w-[200px]">
                      <input
                        type="text"
                        placeholder="Exercise name (e.g. Bench Press)"
                        value={set.exercise}
                        onChange={(e) => handleSetChange(index, "exercise", e.target.value)}
                        className="input-base"
                        required
                      />
                    </div>
                    <div className="w-20">
                      <input
                        type="number"
                        placeholder="Sets"
                        value={set.sets}
                        onChange={(e) => handleSetChange(index, "sets", parseInt(e.target.value) || 0)}
                        className="input-base text-center"
                        title="Sets"
                        min="1"
                      />
                    </div>
                    <div className="w-20">
                      <input
                        type="number"
                        placeholder="Reps"
                        value={set.reps}
                        onChange={(e) => handleSetChange(index, "reps", parseInt(e.target.value) || 0)}
                        className="input-base text-center"
                        title="Reps"
                        min="1"
                      />
                    </div>
                    <div className="w-24">
                      <input
                        type="number"
                        step="0.5"
                        placeholder="Weight (kg)"
                        value={set.weightKg}
                        onChange={(e) => handleSetChange(index, "weightKg", parseFloat(e.target.value) || 0)}
                        className="input-base text-center"
                        title="Weight (kg)"
                        min="0"
                      />
                    </div>
                    {setsList.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSetRow(index)}
                        className="text-red-500 hover:text-red-400 p-1 text-sm transition-colors"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addSetRow}
                className="mt-3 text-xs text-amber-500 hover:text-amber-400 font-medium transition-colors"
              >
                + Add Exercise Row
              </button>
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-gold mt-4">
              {isSubmitting ? "Saving Session..." : "Save Session"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
