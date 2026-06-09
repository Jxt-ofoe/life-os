import {
  sqliteTable,
  text,
  integer,
  real,
} from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// ─────────────────────────────────────────────
// Users
// ─────────────────────────────────────────────
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  onboardingComplete: integer("onboarding_complete", { mode: "boolean" })
    .notNull()
    .default(false),
  tracksAcademics: integer("tracks_academics", { mode: "boolean" })
    .notNull()
    .default(false),
  tracksGym: integer("tracks_gym", { mode: "boolean" })
    .notNull()
    .default(false),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

// ─────────────────────────────────────────────
// Sessions (for NextAuth database strategy)
// ─────────────────────────────────────────────
export const sessions = sqliteTable("sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sessionToken: text("session_token").notNull().unique(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: text("expires").notNull(),
});

// ─────────────────────────────────────────────
// Academics — Courses
// ─────────────────────────────────────────────
export const courses = sqliteTable("courses", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  credits: real("credits").notNull().default(3),
  color: text("color").notNull().default("#f59e0b"), // amber accent
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

// ─────────────────────────────────────────────
// Academics — Schedule
// day_of_week: 0=Monday … 6=Sunday
// ─────────────────────────────────────────────
export const schedule = sqliteTable("schedule", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  courseId: integer("course_id")
    .notNull()
    .references(() => courses.id, { onDelete: "cascade" }),
  dayOfWeek: integer("day_of_week").notNull(), // 0–6
  startTime: text("start_time").notNull(), // HH:MM (24h)
  endTime: text("end_time").notNull(),     // HH:MM (24h)
  location: text("location"),
});

// ─────────────────────────────────────────────
// Academics — Assignments
// status: 'todo' | 'in_progress' | 'done'
// ─────────────────────────────────────────────
export const assignments = sqliteTable("assignments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  courseId: integer("course_id")
    .notNull()
    .references(() => courses.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  dueDate: text("due_date").notNull(), // ISO date string
  status: text("status", { enum: ["todo", "in_progress", "done"] })
    .notNull()
    .default("todo"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

// ─────────────────────────────────────────────
// Academics — Grades
// weight is the percentage weight of this item (0–100)
// ─────────────────────────────────────────────
export const grades = sqliteTable("grades", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  courseId: integer("course_id")
    .notNull()
    .references(() => courses.id, { onDelete: "cascade" }),
  itemName: text("item_name").notNull(),
  score: real("score").notNull(),    // 0–100
  maxScore: real("max_score").notNull().default(100),
  weight: real("weight").notNull(),  // 0–100 (% of final grade)
  gradedAt: text("graded_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

// ─────────────────────────────────────────────
// Gym — Weight Log
// ─────────────────────────────────────────────
export const weightLog = sqliteTable("weight_log", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  weight: real("weight").notNull(), // in kg or lbs — client decides unit
  unit: text("unit", { enum: ["kg", "lbs"] }).notNull().default("kg"),
  date: text("date").notNull(),     // ISO date string YYYY-MM-DD
  notes: text("notes"),
});

// ─────────────────────────────────────────────
// Gym — Workouts (Routine header)
// ─────────────────────────────────────────────
export const workouts = sqliteTable("workouts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  routineName: text("routine_name").notNull(),
  date: text("date").notNull(), // ISO date string YYYY-MM-DD
  notes: text("notes"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

// ─────────────────────────────────────────────
// Gym — Workout Sets (exercises inside a workout)
// ─────────────────────────────────────────────
export const workoutSets = sqliteTable("workout_sets", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  workoutId: integer("workout_id")
    .notNull()
    .references(() => workouts.id, { onDelete: "cascade" }),
  exercise: text("exercise").notNull(),
  sets: integer("sets").notNull(),
  reps: integer("reps"),
  weightKg: real("weight_kg"),
  durationSeconds: integer("duration_seconds"), // for timed exercises
  order: integer("order").notNull().default(0),
});

// ─────────────────────────────────────────────
// Type exports (inferred from schema)
// ─────────────────────────────────────────────
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Course = typeof courses.$inferSelect;
export type NewCourse = typeof courses.$inferInsert;

export type ScheduleEntry = typeof schedule.$inferSelect;
export type NewScheduleEntry = typeof schedule.$inferInsert;

export type Assignment = typeof assignments.$inferSelect;
export type NewAssignment = typeof assignments.$inferInsert;

export type Grade = typeof grades.$inferSelect;
export type NewGrade = typeof grades.$inferInsert;

export type WeightEntry = typeof weightLog.$inferSelect;
export type NewWeightEntry = typeof weightLog.$inferInsert;

export type Workout = typeof workouts.$inferSelect;
export type NewWorkout = typeof workouts.$inferInsert;

export type WorkoutSet = typeof workoutSets.$inferSelect;
export type NewWorkoutSet = typeof workoutSets.$inferInsert;
