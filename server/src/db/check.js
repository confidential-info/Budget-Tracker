import { sql } from "drizzle-orm";
import { checkDatabase, db } from "./index.js";
import { Budgets } from "./schema.js";

async function main() {
  try {
    const { latencyMs } = await checkDatabase();
    const [{ count }] = await db
      .select({
        count: sql`count(*)`.mapWith(Number),
      })
      .from(Budgets);
    console.log(`Database connection OK (${latencyMs} ms)`);
    console.log(`Budget table reachable; rows: ${count}`);
  } catch (error) {
    console.error("Database connection failed");
    console.error(error?.message ?? "Unknown database error");
    process.exitCode = 1;
  }
}

await main();
