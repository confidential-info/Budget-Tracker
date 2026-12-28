//PostgreSQL Query Import
import {
  boolean,
  index,
  integer,
  jsonb,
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
    metadata: jsonb("Metadata").default({}).notNull(),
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

export const Notifications = pgTable(
  "notifications",
  {
    id: serial("ID").primaryKey(),
    userId: integer("User_Id")
      .notNull()
      .references(() => Users.id, { onDelete: "cascade" }),
    title: varchar("Title", { length: 150 }).notNull(),
    message: varchar("Message", { length: 500 }).notNull(),
    type: varchar("Type", { length: 50 }).notNull().default("General"),
    metadata: jsonb("Metadata").default({}).notNull(),
    isRead: boolean("Is_Read").default(false).notNull(),
    readAt: timestamp("Read_At", { withTimezone: true }),
    createdAt: timestamp("Created_At", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    userReadIdx: index("notifications_user_read_idx").on(
      table.userId,
      table.isRead,
    ),
    userCreatedAtIdx: index("notification_user_created_at_idx").on(
      table.userId,
      table.createdAt,
    ),
  }),
);
