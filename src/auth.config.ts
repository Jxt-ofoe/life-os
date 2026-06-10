/**
 * auth.config.ts — Edge-safe NextAuth configuration (no Node.js-only imports).
 *
 * This file is used by:
 *  - middleware.ts  (runs in Edge runtime)
 *
 * It must NOT import anything that requires Node.js (e.g. bcrypt, @libsql/client).
 * Credentials provider authorize() only runs on the Node.js server, so it is
 * safe to keep a stub here.
 */
import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
  session: { strategy: "jwt" },

  pages: {
    signIn: "/login",
    error: "/login",
  },

  providers: [
    // Provider list is required in the config shape but authorize() is only
    // called in the full auth.ts (Node.js) config.  We declare credentials
    // here so NextAuth recognises the provider during JWT/session callbacks.
    {
      id: "credentials",
      name: "credentials",
      type: "credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      authorize: () => null, // overridden in auth.ts
    },
  ],

  callbacks: {
    // Persist custom fields into the JWT on sign-in
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.username = (user as any).username;
        token.onboardingComplete = (user as any).onboardingComplete;
        token.tracksAcademics = (user as any).tracksAcademics;
        token.tracksGym = (user as any).tracksGym;
      }
      if (trigger === "update" && session?.user) {
        if (session.user.onboardingComplete !== undefined) {
          token.onboardingComplete = session.user.onboardingComplete;
        }
        if (session.user.tracksAcademics !== undefined) {
          token.tracksAcademics = session.user.tracksAcademics;
        }
        if (session.user.tracksGym !== undefined) {
          token.tracksGym = session.user.tracksGym;
        }
      }
      return token;
    },

    // Expose JWT fields on the client-side session object
    async session({ session, token }) {
      session.user = {
        ...session.user,
        id: token.id as string,
        username: token.username as string,
        onboardingComplete: token.onboardingComplete as boolean,
        tracksAcademics: token.tracksAcademics as boolean,
        tracksGym: token.tracksGym as boolean,
      };
      return session;
    },
  },
};
