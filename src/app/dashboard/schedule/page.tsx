import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { courses, schedule } from "@/db/schema";
import { eq } from "drizzle-orm";
import { addScheduleEntry, deleteScheduleEntry } from "@/app/actions/dashboard";
import Link from "next/link";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default async function SchedulePage() {
  const session = await auth();
  if (!session) redirect("/login");

  const userId = Number(session.user.id);
  const userCourses = await db.query.courses.findMany({
    where: eq(courses.userId, userId),
  });

  // Query schedule with join on courses
  const scheduleEntries = await db
    .select({
      id: schedule.id,
      dayOfWeek: schedule.dayOfWeek,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      location: schedule.location,
      courseName: courses.name,
      courseColor: courses.color,
    })
    .from(schedule)
    .innerJoin(courses, eq(schedule.courseId, courses.id))
    .where(eq(courses.userId, userId))
    .orderBy(schedule.startTime);

  async function handleAddEntry(formData: FormData) {
    "use server";
    const courseId = parseInt(formData.get("courseId") as string);
    const dayOfWeek = parseInt(formData.get("dayOfWeek") as string);
    const startTime = formData.get("startTime") as string;
    const endTime = formData.get("endTime") as string;
    const location = formData.get("location") as string;

    if (courseId && startTime && endTime) {
      await addScheduleEntry(courseId, dayOfWeek, startTime, endTime, location);
    }
  }

  async function handleDeleteEntry(formData: FormData) {
    "use server";
    const entryId = parseInt(formData.get("entryId") as string);
    if (entryId) {
      await deleteScheduleEntry(entryId);
    }
  }

  return (
    <div className="p-6 sm:p-8 lg:p-10 max-w-5xl mx-auto animate-fade-up">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Schedule</h1>
          <p className="text-neutral-500 text-sm mt-1">Plan your weekly lectures and sessions.</p>
        </div>
        <Link
          href="/dashboard"
          className="text-neutral-500 hover:text-white text-sm transition-colors"
        >
          ← Back to Overview
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Add entry form */}
        <div className="glass-card rounded-2xl p-6 h-fit">
          <h2 className="text-lg font-semibold text-white mb-4">Add Entry</h2>
          {userCourses.length === 0 ? (
            <div className="text-center py-4">
              <p className="text-neutral-500 text-sm mb-4">Please create a course before adding a schedule entry.</p>
              <Link href="/dashboard/courses" className="btn-gold block text-center">
                Go to Courses
              </Link>
            </div>
          ) : (
            <form action={handleAddEntry} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                  Select Course
                </label>
                <select name="courseId" required className="input-base">
                  {userCourses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                  Day of the Week
                </label>
                <select name="dayOfWeek" required className="input-base">
                  {DAYS.map((d, index) => (
                    <option key={d} value={index}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                    Start Time
                  </label>
                  <input type="time" name="startTime" required className="input-base" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                    End Time
                  </label>
                  <input type="time" name="endTime" required className="input-base" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                  Location (optional)
                </label>
                <input
                  type="text"
                  name="location"
                  placeholder="e.g. Hall A-3"
                  className="input-base"
                />
              </div>

              <button type="submit" className="btn-gold mt-2">
                Add Entry
              </button>
            </form>
          )}
        </div>

        {/* Right: Schedule view */}
        <div className="lg:col-span-2 space-y-6">
          {DAYS.map((dayName, dayIndex) => {
            const dayEntries = scheduleEntries.filter((e) => e.dayOfWeek === dayIndex);

            return (
              <div key={dayName} className="glass-card rounded-2xl p-5 border border-white/5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-amber-500 mb-4 border-b border-white/5 pb-2">
                  {dayName}
                </h3>

                {dayEntries.length === 0 ? (
                  <p className="text-neutral-600 text-xs py-1">No classes scheduled.</p>
                ) : (
                  <div className="space-y-3">
                    {dayEntries.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5"
                        style={{ borderLeft: `3px solid ${entry.courseColor}` }}
                      >
                        <div>
                          <p className="text-sm font-semibold text-white">{entry.courseName}</p>
                          <p className="text-neutral-500 text-xs mt-1">
                            {entry.startTime} – {entry.endTime}
                            {entry.location && ` | Location: ${entry.location}`}
                          </p>
                        </div>
                        <form action={handleDeleteEntry}>
                          <input type="hidden" name="entryId" value={entry.id} />
                          <button
                            type="submit"
                            className="text-red-500/80 hover:text-red-400 text-xs transition-colors"
                          >
                            Remove
                          </button>
                        </form>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
