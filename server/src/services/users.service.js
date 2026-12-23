import { ApiError } from "../utils/ApiError.js";
import { Users } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { clerkClient } from "@clerk/express";
import { db } from "../db/index.js";

function extractProfile(clerkUser) {
  const primary = clerkUser.emailAddresses.find(
    (item) => item.id === clerkUser.primaryEmailAddressId,
  );

  const email = primary?.emailAddress?.trim().toLowerCase();
  if (!email) {
    throw new ApiError(409, "Account has no primary email address");
  }

  const fullName =
    clerkUser.fullName?.trim() ||
    [clerkUser.firstName, clerkUser.lastName]
      .filter(Boolean)
      .join(" ")
      .trim() ||
    null;

  return { email, fullName };
}

export async function ensureDbUser(clerkUserId) {
  // Already registered user
  const [existing] = await db
    .select()
    .from(Users)
    .where(eq(Users.clerkUserId, clerkUserId))
    .limit(1);

  if (existing) {
    return existing;
  }

  // New user: fetch profile from Clerk Backend API and insert
  const clerkUser = await clerkClient.users.getUser(clerkUserId);
  const { email, fullName } = extractProfile(clerkUser);

  const [dbUser] = await db
    .insert(Users)
    .values({ clerkUserId, email, fullName })
    .onConflictDoUpdate({
      target: Users.clerkUserId,
      set: { email, fullName, updatedAt: new Date() },
    })
    .returning();

  return dbUser;
}
