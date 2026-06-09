"use server";

import { db } from "@/db";
import { courses, schedule, assignments, grades, weightLog, workouts, workoutSets } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";

// ── Course Actions ────────────────────────────────────────────────────────
export async function addCourse(userId: number, name: string, credits: number, color: string) {
  if (!name.trim()) return { error: "Course name is required." };
  try {
    await db.insert(courses).values({
      userId,
      name: name.trim(),
      credits,
      color,
    });
    revalidatePath("/dashboard/courses");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Failed to add course." };
  }
}

export async function deleteCourse(courseId: number) {
  try {
    await db.delete(courses).where(eq(courses.id, courseId));
    revalidatePath("/dashboard/courses");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Failed to delete course." };
  }
}

// ── Schedule Actions ──────────────────────────────────────────────────────
export async function addScheduleEntry(
  courseId: number,
  dayOfWeek: number,
  startTime: string,
  endTime: string,
  location: string
) {
  if (!startTime || !endTime) return { error: "Start and end times are required." };
  try {
    await db.insert(schedule).values({
      courseId,
      dayOfWeek,
      startTime,
      endTime,
      location: location.trim() || null,
    });
    revalidatePath("/dashboard/schedule");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Failed to add schedule entry." };
  }
}

export async function deleteScheduleEntry(entryId: number) {
  try {
    await db.delete(schedule).where(eq(schedule.id, entryId));
    revalidatePath("/dashboard/schedule");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Failed to delete schedule entry." };
  }
}

// ── Assignment Actions ────────────────────────────────────────────────────
export async function addAssignment(
  courseId: number,
  title: string,
  description: string,
  dueDate: string,
  status: "todo" | "in_progress" | "done"
) {
  if (!title.trim() || !dueDate) return { error: "Title and due date are required." };
  try {
    await db.insert(assignments).values({
      courseId,
      title: title.trim(),
      description: description.trim() || null,
      dueDate,
      status,
    });
    revalidatePath("/dashboard/assignments");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Failed to add assignment." };
  }
}

export async function updateAssignmentStatus(assignmentId: number, status: "todo" | "in_progress" | "done") {
  try {
    await db.update(assignments).set({ status }).where(eq(assignments.id, assignmentId));
    revalidatePath("/dashboard/assignments");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Failed to update assignment." };
  }
}

export async function deleteAssignment(assignmentId: number) {
  try {
    await db.delete(assignments).where(eq(assignments.id, assignmentId));
    revalidatePath("/dashboard/assignments");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Failed to delete assignment." };
  }
}

// ── Grade Actions ─────────────────────────────────────────────────────────
export async function addGrade(
  courseId: number,
  itemName: string,
  score: number,
  maxScore: number,
  weight: number
) {
  if (!itemName.trim()) return { error: "Grade item name is required." };
  try {
    await db.insert(grades).values({
      courseId,
      itemName: itemName.trim(),
      score,
      maxScore,
      weight,
    });
    revalidatePath("/dashboard/grades");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Failed to add grade." };
  }
}

export async function deleteGrade(gradeId: number) {
  try {
    await db.delete(grades).where(eq(grades.id, gradeId));
    revalidatePath("/dashboard/grades");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Failed to delete grade." };
  }
}

// ── Weight Actions ────────────────────────────────────────────────────────
export async function addWeightEntry(userId: number, weight: number, unit: "kg" | "lbs", date: string, notes: string) {
  if (!weight || !date) return { error: "Weight and date are required." };
  try {
    await db.insert(weightLog).values({
      userId,
      weight,
      unit,
      date,
      notes: notes.trim() || null,
    });
    revalidatePath("/dashboard/weight-log");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Failed to add weight entry." };
  }
}

export async function deleteWeightEntry(entryId: number) {
  try {
    await db.delete(weightLog).where(eq(weightLog.id, entryId));
    revalidatePath("/dashboard/weight-log");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Failed to delete weight entry." };
  }
}

// ── Workout Actions ───────────────────────────────────────────────────────
interface SetInput {
  exercise: string;
  sets: number;
  reps: number;
  weightKg: number;
}

export async function addWorkout(userId: number, routineName: string, date: string, notes: string, setsList: SetInput[]) {
  if (!routineName.trim() || !date) return { error: "Routine name and date are required." };
  try {
    const [inserted] = await db.insert(workouts).values({
      userId,
      routineName: routineName.trim(),
      date,
      notes: notes.trim() || null,
    }).returning({ id: workouts.id });

    if (inserted && setsList && setsList.length > 0) {
      const setsToInsert = setsList.map((set, index) => ({
        workoutId: inserted.id,
        exercise: set.exercise.trim(),
        sets: set.sets,
        reps: set.reps,
        weightKg: set.weightKg,
        order: index,
      }));
      await db.insert(workoutSets).values(setsToInsert);
    }

    revalidatePath("/dashboard/workouts");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Failed to add workout." };
  }
}

export async function deleteWorkout(workoutId: number) {
  try {
    await db.delete(workouts).where(eq(workouts.id, workoutId));
    revalidatePath("/dashboard/workouts");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || "Failed to delete workout." };
  }
}
