import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

// Turso requires TURSO_DATABASE_URL and TURSO_AUTH_TOKEN env vars.
// For Vercel builds, fall back to a local SQLite file so page generation
// does not crash when those variables are not yet set in the deployment UI.
const databaseUrl = process.env.TURSO_DATABASE_URL ?? "file:./local.db";
const authToken = process.env.TURSO_AUTH_TOKEN || undefined;

const client = createClient({
  url: databaseUrl,
  authToken,
});

export const db = drizzle(client, { schema });
