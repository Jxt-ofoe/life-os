/**
 * auth.ts — Full NextAuth configuration (Node.js server only).
 *
 * Imports the edge-safe base config from auth.config.ts and augments it
 * with the real CredentialsProvider that uses bcrypt + Turso/Drizzle.
 */
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { authConfig } from "./auth.config";

// ─────────────────────────────────────────────────────────────────────────────
// Extend next-auth types so that our custom user fields flow through session
// ─────────────────────────────────────────────────────────────────────────────
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      username: string;
      onboardingComplete: boolean;
      tracksAcademics: boolean;
      tracksGym: boolean;
    };
  }

  interface User {
    id: string;
    username: string;
    onboardingComplete: boolean;
    tracksAcademics: boolean;
    tracksGym: boolean;
  }

  interface JWT {
    id: string;
    username: string;
    onboardingComplete: boolean;
    tracksAcademics: boolean;
    tracksGym: boolean;
  }
}

const authSecret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "dev-secret-change-me";

export const { handlers, auth, signIn, signOut, unstable_update } = NextAuth({
  secret: authSecret,
  ...authConfig,

  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials) {
        const username = credentials?.username as string | undefined;
        const password = credentials?.password as string | undefined;

        if (!username || !password) {
          throw new Error("Username and password are required.");
        }

        // Fetch user from Turso via Drizzle
        const [user] = await db
          .select()
          .from(users)
          .where(eq(users.username, username.toLowerCase().trim()))
          .limit(1);

        if (!user) {
          throw new Error("Invalid username or password.");
        }

        // Constant-time password comparison via bcrypt
        const passwordMatch = await bcrypt.compare(password, user.passwordHash);
        if (!passwordMatch) {
          throw new Error("Invalid username or password.");
        }

        // Return a plain object — NextAuth serialises this into the JWT
        return {
          id: String(user.id),
          username: user.username,
          onboardingComplete: user.onboardingComplete,
          tracksAcademics: user.tracksAcademics,
          tracksGym: user.tracksGym,
        };
      },
    }),
  ],
});
