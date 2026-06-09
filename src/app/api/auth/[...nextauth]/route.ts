import { handlers } from "@/auth";

// These are the NextAuth route handlers for GET and POST requests
// mounted at /api/auth/[...nextauth]
export const { GET, POST } = handlers;
