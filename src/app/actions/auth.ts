"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { signIn, unstable_update } from "@/auth";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";

// ─────────────────────────────────────────────────────────────────────────────
// Register a new user
// ─────────────────────────────────────────────────────────────────────────────
export async function registerUser(formData: FormData) {
  const username = (formData.get("username") as string)
    ?.toLowerCase()
    .trim();
  const password = formData.get("password") as string;
  const confirm = formData.get("confirm") as string;

  if (!username || username.length < 3) {
    return { error: "Username must be at least 3 characters." };
  }
  if (!/^[a-z0-9_]+$/.test(username)) {
    return { error: "Username may only contain letters, numbers, and underscores." };
  }
  if (!password || password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }
  if (password !== confirm) {
    return { error: "Passwords do not match." };
  }

  // Check for existing username
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, username))
    .limit(1);

  if (existing) {
    return { error: "That username is already taken." };
  }

  // Hash password with bcrypt (cost factor 12)
  const passwordHash = await bcrypt.hash(password, 12);

  await db.insert(users).values({
    username,
    passwordHash,
    onboardingComplete: false,
    tracksAcademics: false,
    tracksGym: false,
  });

  // Auto sign-in after registration
  await signIn("credentials", {
    username,
    password,
    redirectTo: "/setup",
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Login an existing user
// ─────────────────────────────────────────────────────────────────────────────
export async function loginUser(formData: FormData) {
  try {
    await signIn("credentials", {
      username: formData.get("username"),
      password: formData.get("password"),
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid username or password." };
    }
    throw error; // re-throw redirect errors (NEXT_REDIRECT)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Complete onboarding — save track preferences
// ─────────────────────────────────────────────────────────────────────────────
export async function completeOnboarding(
  userId: number,
  tracksAcademics: boolean,
  tracksGym: boolean,
) {
  if (!tracksAcademics && !tracksGym) {
    return { error: "Please select at least one tracking area." };
  }

  await db
    .update(users)
    .set({
      onboardingComplete: true,
      tracksAcademics,
      tracksGym,
    })
    .where(eq(users.id, userId));

  await unstable_update({
    user: {
      onboardingComplete: true,
      tracksAcademics,
      tracksGym,
    },
  });

  redirect("/dashboard");
}
