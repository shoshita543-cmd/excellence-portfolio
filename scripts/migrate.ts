import "dotenv/config";
import { migrate } from "drizzle-orm/mysql2/migrator";
import { getDb } from "../server/db";

const database = await getDb();
if (!database) {
  throw new Error("DATABASE_URL is not configured or the database is unavailable");
}

await migrate(database, { migrationsFolder: "./drizzle" });
console.log("Database migrations completed successfully.");
process.exit(0);
