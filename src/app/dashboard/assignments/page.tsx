import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { courses, assignments } from "@/db/schema";
import { eq } from "drizzle-orm";
import { addAssignment, updateAssignmentStatus, deleteAssignment } from "@/app/actions/dashboard";
import Link from "next/link";

export default async function AssignmentsPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const userId = Number(session.user.id);
  const userCourses = await db.query.courses.findMany({
    where: eq(courses.userId, userId),
  });

  // Query assignments with join on courses
  const userAssignments = await db
    .select({
      id: assignments.id,
      title: assignments.title,
      description: assignments.description,
      dueDate: assignments.dueDate,
      status: assignments.status,
      courseName: courses.name,
      courseColor: courses.color,
    })
    .from(assignments)
    .innerJoin(courses, eq(assignments.courseId, courses.id))
    .where(eq(courses.userId, userId))
    .orderBy(assignments.dueDate);

  async function handleAddAssignment(formData: FormData) {
    "use server";
    const courseId = parseInt(formData.get("courseId") as string);
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const dueDate = formData.get("dueDate") as string;
    const status = formData.get("status") as "todo" | "in_progress" | "done";

    if (courseId && title && dueDate) {
      await addAssignment(courseId, title, description, dueDate, status);
    }
  }

  async function handleUpdateStatus(formData: FormData) {
    "use server";
    const assignmentId = parseInt(formData.get("assignmentId") as string);
    const newStatus = formData.get("newStatus") as "todo" | "in_progress" | "done";
    if (assignmentId && newStatus) {
      await updateAssignmentStatus(assignmentId, newStatus);
    }
  }

  async function handleDeleteAssignment(formData: FormData) {
    "use server";
    const assignmentId = parseInt(formData.get("assignmentId") as string);
    if (assignmentId) {
      await deleteAssignment(assignmentId);
    }
  }

  const columns: { id: "todo" | "in_progress" | "done"; title: string; color: string }[] = [
    { id: "todo", title: "To Do", color: "text-red-400" },
    { id: "in_progress", title: "In Progress", color: "text-amber-400" },
    { id: "done", title: "Completed", color: "text-emerald-400" },
  ];

  return (
    <div className="p-6 sm:p-8 lg:p-10 max-w-5xl mx-auto animate-fade-up">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Assignments</h1>
          <p className="text-neutral-500 text-sm mt-1">Track deadlines and status of assignments.</p>
        </div>
        <Link
          href="/dashboard"
          className="text-neutral-500 hover:text-white text-sm transition-colors"
        >
          ← Back to Overview
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left: Add assignment form */}
        <div className="glass-card rounded-2xl p-6 h-fit lg:col-span-1">
          <h2 className="text-lg font-semibold text-white mb-4">Add Assignment</h2>
          {userCourses.length === 0 ? (
            <div className="text-center py-4">
              <p className="text-neutral-500 text-sm mb-4">Please create a course before adding an assignment.</p>
              <Link href="/dashboard/courses" className="btn-gold block text-center">
                Go to Courses
              </Link>
            </div>
          ) : (
            <form action={handleAddAssignment} className="space-y-4">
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
                  Assignment Title
                </label>
                <input
                  type="text"
                  name="title"
                  required
                  placeholder="e.g. Midterm Essay"
                  className="input-base"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                  Description (optional)
                </label>
                <textarea
                  name="description"
                  placeholder="Details..."
                  rows={2}
                  className="input-base resize-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                  Due Date
                </label>
                <input type="date" name="dueDate" required className="input-base" />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                  Status
                </label>
                <select name="status" className="input-base">
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>

              <button type="submit" className="btn-gold mt-2">
                Add Task
              </button>
            </form>
          )}
        </div>

        {/* Right: Board columns */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
          {columns.map((col) => {
            const list = userAssignments.filter((a) => a.status === col.id);
            return (
              <div key={col.id} className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-2 px-1">
                  <span className={`text-xs font-bold uppercase tracking-wider ${col.color}`}>
                    {col.title}
                  </span>
                  <span className="text-neutral-600 text-xs font-semibold">{list.length}</span>
                </div>

                <div className="space-y-3">
                  {list.length === 0 ? (
                    <div className="glass rounded-xl p-4 text-center border border-dashed border-white/5">
                      <p className="text-neutral-700 text-xs">Empty</p>
                    </div>
                  ) : (
                    list.map((item) => (
                      <div
                        key={item.id}
                        className="glass-card rounded-xl p-4 border border-white/5 space-y-3"
                        style={{ borderLeft: `3px solid ${item.courseColor}` }}
                      >
                        <div>
                          <span className="text-[9px] font-semibold text-neutral-500 uppercase tracking-wider block">
                            {item.courseName}
                          </span>
                          <h4 className="text-sm font-semibold text-white mt-1 leading-snug">
                            {item.title}
                          </h4>
                          {item.description && (
                            <p className="text-neutral-500 text-xs mt-1 leading-relaxed">
                              {item.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-neutral-600 pt-2 border-t border-white/5">
                          <span>Due: {item.dueDate}</span>
                          <div className="flex items-center gap-2">
                            {/* Update state selector */}
                            <form action={handleUpdateStatus}>
                              <input type="hidden" name="assignmentId" value={item.id} />
                              <select
                                name="newStatus"
                                defaultValue={item.status}
                                onChange={(e) => e.target.form?.requestSubmit()}
                                className="bg-transparent border-none text-[10px] text-amber-500 hover:text-amber-400 focus:outline-none cursor-pointer"
                              >
                                <option value="todo">To Do</option>
                                <option value="in_progress">In Progress</option>
                                <option value="done">Done</option>
                              </select>
                            </form>
                            <span className="text-neutral-800">|</span>
                            <form action={handleDeleteAssignment}>
                              <input type="hidden" name="assignmentId" value={item.id} />
                              <button
                                type="submit"
                                className="text-red-500/70 hover:text-red-400 text-[10px] transition-colors"
                              >
                                Delete
                              </button>
                            </form>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
