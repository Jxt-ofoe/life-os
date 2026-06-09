import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { courses, grades } from "@/db/schema";
import { eq } from "drizzle-orm";
import { addGrade, deleteGrade } from "@/app/actions/dashboard";
import Link from "next/link";

export default async function GradesPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const userId = Number(session.user.id);
  const userCourses = await db.query.courses.findMany({
    where: eq(courses.userId, userId),
  });

  // Query all grades
  const userGrades = await db
    .select({
      id: grades.id,
      itemName: grades.itemName,
      score: grades.score,
      maxScore: grades.maxScore,
      weight: grades.weight,
      courseId: grades.courseId,
      courseName: courses.name,
      courseColor: courses.color,
    })
    .from(grades)
    .innerJoin(courses, eq(grades.courseId, courses.id))
    .where(eq(courses.userId, userId));

  async function handleAddGrade(formData: FormData) {
    "use server";
    const courseId = parseInt(formData.get("courseId") as string);
    const itemName = formData.get("itemName") as string;
    const score = parseFloat(formData.get("score") as string);
    const maxScore = parseFloat(formData.get("maxScore") as string) || 100;
    const weight = parseFloat(formData.get("weight") as string) || 10;

    if (courseId && itemName && !isNaN(score)) {
      await addGrade(courseId, itemName, score, maxScore, weight);
    }
  }

  async function handleDeleteGrade(formData: FormData) {
    "use server";
    const gradeId = parseInt(formData.get("gradeId") as string);
    if (gradeId) {
      await deleteGrade(gradeId);
    }
  }

  // Calculate averages per course
  const courseAverages = userCourses.map((c) => {
    const matchingGrades = userGrades.filter((g) => g.courseId === c.id);
    let totalWeightedScore = 0;
    let totalWeight = 0;

    matchingGrades.forEach((g) => {
      const percentage = (g.score / g.maxScore) * 100;
      totalWeightedScore += percentage * (g.weight / 100);
      totalWeight += g.weight;
    });

    // If totalWeight is not 100%, we normalize it to see the current course standing
    const currentStanding = totalWeight > 0 ? (totalWeightedScore / (totalWeight / 100)) : null;

    return {
      courseId: c.id,
      courseName: c.name,
      courseColor: c.color,
      currentStanding: currentStanding !== null ? currentStanding.toFixed(1) : "N/A",
      totalWeight,
      grades: matchingGrades,
    };
  });

  return (
    <div className="p-6 sm:p-8 lg:p-10 max-w-5xl mx-auto animate-fade-up">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Grades</h1>
          <p className="text-neutral-500 text-sm mt-1">Calculate your weight averages and current class standings.</p>
        </div>
        <Link
          href="/dashboard"
          className="text-neutral-500 hover:text-white text-sm transition-colors"
        >
          ← Back to Overview
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Add grade form */}
        <div className="glass-card rounded-2xl p-6 h-fit">
          <h2 className="text-lg font-semibold text-white mb-4">Add Grade Record</h2>
          {userCourses.length === 0 ? (
            <div className="text-center py-4">
              <p className="text-neutral-500 text-sm mb-4">Please create a course before adding a grade record.</p>
              <Link href="/dashboard/courses" className="btn-gold block text-center">
                Go to Courses
              </Link>
            </div>
          ) : (
            <form action={handleAddGrade} className="space-y-4">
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
                  Assessment Item Name
                </label>
                <input
                  type="text"
                  name="itemName"
                  required
                  placeholder="e.g. Homework 1, Midterm Exam"
                  className="input-base"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                    Score
                  </label>
                  <input type="number" step="0.1" name="score" required className="input-base" />
                </div>
                <div className="col-span-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                    Max Score
                  </label>
                  <input type="number" step="0.1" name="maxScore" defaultValue="100" className="input-base" />
                </div>
                <div className="col-span-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                    Weight %
                  </label>
                  <input type="number" step="0.1" name="weight" defaultValue="10" className="input-base" />
                </div>
              </div>

              <button type="submit" className="btn-gold mt-2">
                Add Record
              </button>
            </form>
          )}
        </div>

        {/* Right: Grade calculations */}
        <div className="lg:col-span-2 space-y-6">
          {courseAverages.length === 0 ? (
            <div className="glass rounded-2xl p-12 text-center border border-white/5">
              <p className="text-neutral-500 text-sm">Add courses and start recording grades to track your performance.</p>
            </div>
          ) : (
            courseAverages.map((courseAvg) => (
              <div key={courseAvg.courseId} className="glass-card rounded-2xl p-5 border border-white/5 space-y-4">
                {/* Header info */}
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: courseAvg.courseColor }} />
                    <h3 className="font-semibold text-white text-base">{courseAvg.courseName}</h3>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block">
                      Current Standing
                    </span>
                    <span className="text-lg font-bold text-amber-500">
                      {courseAvg.currentStanding}%
                    </span>
                  </div>
                </div>

                {/* Grade List */}
                {courseAvg.grades.length === 0 ? (
                  <p className="text-neutral-600 text-xs">No grades entered for this course.</p>
                ) : (
                  <div className="space-y-2">
                    {courseAvg.grades.map((grade) => (
                      <div key={grade.id} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.01] border border-white/5 text-xs text-neutral-300">
                        <div className="space-y-1">
                          <span className="font-medium text-neutral-200">{grade.itemName}</span>
                          <span className="block text-neutral-600 text-[10px]">
                            Weight: {grade.weight}% of final grade
                          </span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-semibold text-white">
                            {grade.score}/{grade.maxScore} ({( (grade.score / grade.maxScore) * 100 ).toFixed(1)}%)
                          </span>
                          <form action={handleDeleteGrade}>
                            <input type="hidden" name="gradeId" value={grade.id} />
                            <button
                              type="submit"
                              className="text-red-500/80 hover:text-red-400 text-xs transition-colors"
                            >
                              ✕
                            </button>
                          </form>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
