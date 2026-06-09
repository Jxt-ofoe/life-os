import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

// Turso requires TURSO_DATABASE_URL and TURSO_AUTH_TOKEN env vars.
// For local dev, you can use a local SQLite file:
//   TURSO_DATABASE_URL=file:./local.db
//   TURSO_AUTH_TOKEN=   (leave empty for local)
const client = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

export const db = drizzle(client, { schema });
