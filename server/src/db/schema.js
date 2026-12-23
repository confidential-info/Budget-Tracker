//PostgreSQL Query Import
import {
  index,
  integer,
  numeric,
  pgTable,
  serial,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const Users = pgTable(
  "users",
  {
    id: serial("ID").primaryKey(),
    clerkUserId: varchar("Clerk-User_Id", { length: 255 }).notNull().unique(),
    email: varchar("Email", { length: 320 }).notNull(),
    fullName: varchar("Full_Name", { length: 255 }),
    createdAt: timestamp("Created_At", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("Updated_At", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    emailIdx: index("user_email_idx").on(table.email),
  }),
);

export const Budgets = pgTable(
  "budgets",
  {
    id: serial("ID").primaryKey(),
    name: varchar("NAME").notNull(),
    amount: numeric("AMOUNT").notNull(),
    icon: varchar("ICON"),
    userId: integer("User_Id").references(() => Users.id, {
      onDelete: "restrict",
    }),
    createdBy: varchar("CREATED_BY").notNull(),
    month: integer("MONTH").notNull(),
    year: integer("YEAR").notNull(),
  },
  (table) => ({
    userIdIdx: index("budgets_user_id_idx").on(table.userId),
  }),
);

export const Expenses = pgTable(
  "expenses",
  {
    id: serial("ID").primaryKey(),
    name: varchar("NAME").notNull(),
    amount: numeric("AMOUNT").notNull().default(0),
    budgetId: integer("BUDGET_ID")
      .notNull()
      .references(() => Budgets.id, { onDelete: "cascade" }),
    createdAt: varchar("CREATED_AT").notNull(),
  },
  (table) => ({
    budgetIdIdx: index("expenses_budget_id_idx").on(table.budgetId),
  }),
);
