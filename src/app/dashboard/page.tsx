import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { BookOpen, Dumbbell, CalendarDays, BarChart3, ClipboardList, Weight } from "lucide-react";
import Link from "next/link";
import Greeting from "@/components/Greeting";

// ── Card types ──────────────────────────────────────────────────────────────
interface DashCard {
  href: string;
  label: string;
  icon: React.ReactNode;
  desc: string;
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-600">
        {children}
      </span>
      <div className="flex-1 h-px bg-neutral-800" />
    </div>
  );
}

function CardGrid({ cards }: { cards: DashCard[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {cards.map((card) => (
        <Link
          key={card.href}
          href={card.href}
          className="group relative flex flex-col gap-4 rounded-2xl p-5
                     bg-neutral-900/60 border border-neutral-800/80
                     hover:border-amber-500/30 hover:bg-neutral-900
                     transition-all duration-300 hover:-translate-y-0.5
                     hover:shadow-xl hover:shadow-black/30"
        >
          {/* Hover accent line */}
          <div className="absolute inset-x-0 top-0 h-px rounded-t-2xl bg-gradient-to-r from-transparent via-amber-500/0 to-transparent
                          group-hover:via-amber-500/40 transition-all duration-300" />

          <span className="flex items-center justify-center w-9 h-9 rounded-xl
                           bg-neutral-800 text-neutral-500
                           group-hover:bg-amber-500/15 group-hover:text-amber-400
                           transition-all duration-300">
            {card.icon}
          </span>

          <div>
            <p className="font-semibold text-neutral-200 text-sm group-hover:text-white transition-colors duration-200">
              {card.label}
            </p>
            <p className="text-neutral-600 text-xs mt-0.5 leading-relaxed">
              {card.desc}
            </p>
          </div>

          {/* Arrow */}
          <span className="absolute bottom-4 right-4 text-neutral-800 text-xs
                           group-hover:text-amber-500/60 transition-all duration-300 translate-x-0
                           group-hover:translate-x-0.5">
            →
          </span>
        </Link>
      ))}
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default async function DashboardPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const { username, tracksAcademics, tracksGym } = session.user;

  const academicsCards: DashCard[] = [
    { href: "/dashboard/courses",     label: "Courses",     icon: <BookOpen      className="w-4 h-4" />, desc: "Manage enrolled courses"  },
    { href: "/dashboard/schedule",    label: "Schedule",    icon: <CalendarDays  className="w-4 h-4" />, desc: "Mon–Sun weekly view"       },
    { href: "/dashboard/assignments", label: "Assignments", icon: <ClipboardList className="w-4 h-4" />, desc: "Track due dates & status"  },
    { href: "/dashboard/grades",      label: "Grades",      icon: <BarChart3     className="w-4 h-4" />, desc: "GPA calculator"            },
  ];

  const gymCards: DashCard[] = [
    { href: "/dashboard/workouts",   label: "Workouts",   icon: <Dumbbell className="w-4 h-4" />, desc: "Log your routines"         },
    { href: "/dashboard/weight-log", label: "Weight Log", icon: <Weight   className="w-4 h-4" />, desc: "Track body weight over time" },
  ];

  return (
    <div className="p-6 sm:p-8 lg:p-10 max-w-5xl mx-auto animate-fade-up">

      {/* Greeting */}
      <Greeting username={username} />

      {/* Sections */}
      <div className="space-y-10">
        {tracksAcademics && (
          <section>
            <SectionLabel>Academics</SectionLabel>
            <CardGrid cards={academicsCards} />
          </section>
        )}

        {tracksGym && (
          <section>
            <SectionLabel>Gym</SectionLabel>
            {/* Gym only has 2 cards — keep them compact */}
            <div className="grid grid-cols-2 gap-3 md:max-w-sm">
              {gymCards.map((card) => (
                <Link
                  key={card.href}
                  href={card.href}
                  className="group relative flex flex-col gap-4 rounded-2xl p-5
                             bg-neutral-900/60 border border-neutral-800/80
                             hover:border-amber-500/30 hover:bg-neutral-900
                             transition-all duration-300 hover:-translate-y-0.5
                             hover:shadow-xl hover:shadow-black/30"
                >
                  <div className="absolute inset-x-0 top-0 h-px rounded-t-2xl bg-gradient-to-r from-transparent via-amber-500/0 to-transparent
                                  group-hover:via-amber-500/40 transition-all duration-300" />
                  <span className="flex items-center justify-center w-9 h-9 rounded-xl
                                   bg-neutral-800 text-neutral-500
                                   group-hover:bg-amber-500/15 group-hover:text-amber-400
                                   transition-all duration-300">
                    {card.icon}
                  </span>
                  <div>
                    <p className="font-semibold text-neutral-200 text-sm group-hover:text-white transition-colors duration-200">
                      {card.label}
                    </p>
                    <p className="text-neutral-600 text-xs mt-0.5 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                  <span className="absolute bottom-4 right-4 text-neutral-800 text-xs
                                   group-hover:text-amber-500/60 transition-all duration-300
                                   group-hover:translate-x-0.5">
                    →
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Empty state — shouldn't happen but defensive */}
        {!tracksAcademics && !tracksGym && (
          <div className="glass rounded-2xl p-10 text-center">
            <p className="text-neutral-500 text-sm">No tracks active. Update your settings to add tracking areas.</p>
          </div>
        )}
      </div>
    </div>
  );
}
