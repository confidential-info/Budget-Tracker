import { neon } from "@neondatabase/serverless";
import { env } from "../config/env.js";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema.js";
import { sql } from "drizzle-orm";

const sqlClient = neon(env.DATABASE_URL);
export const db = drizzle(sqlClient, {
  schema,
  logger: env.NODE_ENV === "development",
});

export async function checkDatabase() {
  const startedAt = Date.now();
  await db.execute(sql`select 1`);
  return { latencyMs: Date.now() - startedAt };
}
