import { redirect } from "next/navigation";
import { auth } from "@/auth";

// Root "/" — redirect based on auth state
export default async function HomePage() {
  const session = await auth();

  if (!session) redirect("/login");
  if (!session.user.onboardingComplete) redirect("/setup");
  redirect("/dashboard");
}
