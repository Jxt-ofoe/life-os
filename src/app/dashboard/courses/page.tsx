import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { courses } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { addCourse, deleteCourse } from "@/app/actions/dashboard";
import Link from "next/link";

export default async function CoursesPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const userId = Number(session.user.id);
  const userCourses = await db
    .select()
    .from(courses)
    .where(eq(courses.userId, userId))
    .orderBy(desc(courses.createdAt));

  async function handleAddCourse(formData: FormData) {
    "use server";
    const name = formData.get("name") as string;
    const credits = parseFloat(formData.get("credits") as string) || 3;
    const color = formData.get("color") as string || "#f59e0b";
    await addCourse(userId, name, credits, color);
  }

  async function handleDeleteCourse(formData: FormData) {
    "use server";
    const courseId = parseInt(formData.get("courseId") as string);
    if (courseId) {
      await deleteCourse(courseId);
    }
  }

  return (
    <div className="p-6 sm:p-8 lg:p-10 max-w-5xl mx-auto animate-fade-up">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Courses</h1>
          <p className="text-neutral-500 text-sm mt-1">Manage and track your classes for this term.</p>
        </div>
        <Link
          href="/dashboard"
          className="text-neutral-500 hover:text-white text-sm transition-colors"
        >
          ← Back to Overview
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Add Course Card */}
        <div className="glass-card rounded-2xl p-6 h-fit">
          <h2 className="text-lg font-semibold text-white mb-4">Add Course</h2>
          <form action={handleAddCourse} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                Course Name
              </label>
              <input
                type="text"
                name="name"
                required
                placeholder="e.g. Advanced Calculus"
                className="input-base"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                  Credits
                </label>
                <input
                  type="number"
                  name="credits"
                  step="0.5"
                  defaultValue="3"
                  className="input-base"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                  Accent Color
                </label>
                <select name="color" className="input-base">
                  <option value="#f59e0b">Amber Gold</option>
                  <option value="#3b82f6">Slate Blue</option>
                  <option value="#10b981">Emerald Green</option>
                  <option value="#ec4899">Rose Pink</option>
                  <option value="#8b5cf6">Royal Purple</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn-gold mt-2">
              Add Course
            </button>
          </form>
        </div>

        {/* Right: Course List */}
        <div className="lg:col-span-2 space-y-4">
          {userCourses.length === 0 ? (
            <div className="glass rounded-2xl p-12 text-center border border-white/5">
              <p className="text-neutral-500 text-sm">No courses added yet. Start by creating one on the left!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {userCourses.map((course) => (
                <div
                  key={course.id}
                  className="glass-card rounded-2xl p-5 border border-white/5 relative flex flex-col justify-between"
                  style={{ borderLeft: `4px solid ${course.color}` }}
                >
                  <div>
                    <h3 className="font-semibold text-white text-base truncate">{course.name}</h3>
                    <p className="text-neutral-500 text-xs mt-1">{course.credits} Credits</p>
                  </div>

                  <div className="flex justify-between items-center mt-6">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-600">
                      Active
                    </span>
                    <form action={handleDeleteCourse}>
                      <input type="hidden" name="courseId" value={course.id} />
                      <button
                        type="submit"
                        className="text-red-500/80 hover:text-red-400 text-xs transition-colors"
                      >
                        Delete
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
