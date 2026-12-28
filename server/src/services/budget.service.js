import { Budgets, Expenses } from "../db/schema.js";
import { and, desc, eq, ilike, sql } from "drizzle-orm";
import { ApiError } from "../utils/ApiError.js";
import { db } from "../db/index.js";
import { createBudgetLimitNotification } from "./notification.service.js";

const budgetColumns = {
  id: Budgets.id,
  name: Budgets.name,
  amount: Budgets.amount,
  icon: Budgets.icon,
  month: Budgets.month,
  year: Budgets.year,
};

function toBudget(row) {
  return { ...row, amount: Number(row.amount) };
}

export async function listBudgets(dbUser, { month, year, search, limit } = {}) {
  const conditions = [eq(Budgets.userId, dbUser.id)];

  if (month !== undefined) conditions.push(eq(Budgets.month, month));
  if (year !== undefined) conditions.push(eq(Budgets.year, year));

  if (search) {
    const searchQuery = search.replace(/[\\%_]/g, "\\$&");
    conditions.push(ilike(Budgets.name, `%${searchQuery}%`));
  }

  let query = db
    .select({
      ...budgetColumns,
      totalSpent: sql`COALESCE(sum(${Expenses.amount}), 0)`.mapWith(Number),
      totalItem: sql`count(${Expenses.id})`.mapWith(Number),
    })
    .from(Budgets)
    .leftJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
    .where(and(...conditions))
    .groupBy(Budgets.id)
    .orderBy(desc(Budgets.id))
    .$dynamic();

  if (limit !== undefined) {
    query = query.limit(limit);
  }

  const rows = await query;
  return rows.map((row) => ({ ...row, amount: Number(row.amount) }));
}

export async function getBudgetById(dbUser, id) {
  const [row] = await db
    .select({
      ...budgetColumns,
      totalSpent: sql`COALESCE(sum(${Expenses.amount}), 0)`.mapWith(Number),
      totalItem: sql`count(${Expenses.id})`.mapWith(Number),
    })
    .from(Budgets)
    .leftJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
    .where(and(eq(Budgets.id, id), eq(Budgets.userId, dbUser.id)))
    .groupBy(Budgets.id)
    .limit(1);

  if (!row) {
    throw new ApiError(404, "Budget not found");
  }

  return { ...row, amount: Number(row.amount) };
}

export async function createBudget(dbUser, data) {
  const [row] = await db
    .insert(Budgets)
    .values({
      name: data.name,
      amount: String(data.amount),
      icon: data.icon ?? null,
      month: data.month,
      year: data.year,
      userId: dbUser.id,
      createdBy: dbUser.email,
    })
    .returning(budgetColumns);

  return toBudget(row);
}

export async function updateBudget(dbUser, id, data) {
  const previous =
    data.amount !== undefined ? await getBudgetById(dbUser, id) : null;

  const changes = {};

  if (data.name !== undefined) changes.name = data.name;
  if (data.amount !== undefined) changes.amount = String(data.amount);
  if (data.icon !== undefined) changes.icon = data.icon;
  if (data.month !== undefined) changes.month = data.month;
  if (data.year !== undefined) changes.year = data.year;

  const [row] = await db
    .update(Budgets)
    .set(changes)
    .where(and(eq(Budgets.id, id), eq(Budgets.userId, dbUser.id)))
    .returning(budgetColumns);

  if (!row) {
    throw new ApiError(404, "Budget not found");
  }

  const budget = toBudget(row);

  if (
    previous &&
    previous.amount >= previous.totalSpent &&
    budget.amount < previous.totalSpent
  ) {
    await createBudgetLimitNotification(dbUser, {
      budget,
      spent: previous.totalSpent,
    });
  }

  return budget;
}

export async function deleteBudget(dbUser, id) {
  const deleted = await db
    .delete(Budgets)
    .where(and(eq(Budgets.id, id), eq(Budgets.userId, dbUser.id)))
    .returning({ id: Budgets.id });

  if (deleted.length === 0) {
    throw new ApiError(404, "Budget not found");
  }
}
