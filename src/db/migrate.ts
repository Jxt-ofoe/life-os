/**
 * db/migrate.ts
 *
 * Run this once (or on deploy) to push the Drizzle schema to Turso.
 *
 * Usage:
 *   npx tsx src/db/migrate.ts
 *
 * Or add to package.json scripts and call via npm run db:migrate
 */

import { migrate } from "drizzle-orm/libsql/migrator";
import { db } from "./index";
import path from "path";

async function main() {
  console.log("⏳ Running migrations…");
  await migrate(db, {
    migrationsFolder: path.join(process.cwd(), "drizzle"),
  });
  console.log("✅ Migrations complete.");
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Migration failed:", err);
  process.exit(1);
});
