import { and, asc, count, desc, eq, ilike, inArray, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import { Budgets, Expenses } from "../db/schema.js";
import { ApiError } from "../utils/ApiError.js";
import { createBudgetLimitNotification } from "./notification.service.js";

const expenseColumns = {
  id: Expenses.id,
  name: Expenses.name,
  amount: Expenses.amount,
  createdAt: Expenses.createdAt,
  budgetId: Expenses.budgetId,
};

// Whitelist: API sort key -> SQL expression. Never interpolate client input.
const sortColumns = {
  date: sql`to_date(${Expenses.createdAt}, 'DD/MM/YYYY')`,
  amount: Expenses.amount,
  name: Expenses.name,
  id: Expenses.id,
};

function toExpense(row) {
  return { ...row, amount: Number(row.amount) };
}

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

function escapeLike(value) {
  return value.replace(/[\\%_]/g, "\\$&");
}

// Subquery: IDs of budgets owned by this user.
function ownedBudgetIds(dbUser) {
  return db
    .select({ id: Budgets.id })
    .from(Budgets)
    .where(eq(Budgets.userId, dbUser.id));
}

async function getBudgetSpending(dbUser, budgetId) {
  const [row] = await db
    .select({
      id: Budgets.id,
      name: Budgets.name,
      amount: Budgets.amount,
      totalSpent: sql`COALESCE(sum(${Expenses.amount}), 0)`.mapWith(Number),
    })
    .from(Budgets)
    .leftJoin(Expenses, eq(Expenses.budgetId, Budgets.id))
    .where(and(eq(Budgets.id, budgetId), eq(Budgets.userId, dbUser.id)))
    .groupBy(Budgets.id)
    .limit(1);

  if (!row) return null;

  return {
    id: row.id,
    name: row.name,
    amount: Number(row.amount),
    totalSpent: Number(row.totalSpent),
  };
}

async function notifyBudgetOverLimit(
  dbUser,
  { budget, spentBefore, spentAfter, expenseId },
) {
  const crossedLimit =
    spentBefore <= budget.amount && spentAfter > budget.amount;

  if (!crossedLimit) return;

  await createBudgetLimitNotification(dbUser, {
    budget,
    spent: spentAfter,
    expenseId,
  });
}

// ---------- LIST (pagination + search + date range + budget filter + sort) ----------
export async function listExpenses(dbUser, filters) {
  const {
    budgetId,
    search,
    startDate,
    endDate,
    page,
    limit,
    sortBy,
    sortOrder,
  } = filters;

  const conditions = [eq(Budgets.userId, dbUser.id)];

  if (budgetId !== undefined) {
    conditions.push(eq(Expenses.budgetId, budgetId));
  }

  if (search) {
    conditions.push(ilike(Expenses.name, `%${escapeLike(search)}%`));
  }

  if (startDate) {
    conditions.push(
      sql`to_date(${Expenses.createdAt}, 'DD/MM/YYYY') >= ${startDate}::date`,
    );
  }

  if (endDate) {
    conditions.push(
      sql`to_date(${Expenses.createdAt}, 'DD/MM/YYYY') <= ${endDate}::date`,
    );
  }

  const where = and(...conditions);
  const direction = sortOrder === "asc" ? asc : desc;
  const primarySort = direction(sortColumns[sortBy]);

  // Stable ordering for pagination: primary sort, then ID as tie-breaker.
  const orderBy =
    sortBy === "id" ? [primarySort] : [primarySort, desc(Expenses.id)];

  const offset = (page - 1) * limit;

  // One Neon HTTP transaction: count + page of rows see the same snapshot.
  const [countRows, rows] = await db.batch([
    db
      .select({ total: count() })
      .from(Expenses)
      .innerJoin(Budgets, eq(Expenses.budgetId, Budgets.id))
      .where(where),
    db
      .select(expenseColumns)
      .from(Expenses)
      .innerJoin(Budgets, eq(Expenses.budgetId, Budgets.id))
      .where(where)
      .orderBy(...orderBy)
      .limit(limit)
      .offset(offset),
  ]);

  const total = countRows[0]?.total ?? 0;
  const totalPages = Math.ceil(total / limit);

  return {
    items: rows.map(toExpense),
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}

// ---------- GET ONE ----------
export async function getExpenseById(dbUser, id) {
  const [row] = await db
    .select(expenseColumns)
    .from(Expenses)
    .innerJoin(Budgets, eq(Expenses.budgetId, Budgets.id))
    .where(and(eq(Expenses.id, id), eq(Budgets.userId, dbUser.id)))
    .limit(1);

  if (!row) {
    throw new ApiError(404, "Expense not found");
  }

  return toExpense(row);
}

// ---------- CREATE ----------
export async function createExpense(dbUser, data) {
  // The FK only proves the budget exists; this proves the user owns it.
  const budget = await getBudgetSpending(dbUser, data.budgetId);
  if (!budget) {
    throw new ApiError(404, "Budget not found");
  }

  const [row] = await db
    .insert(Expenses)
    .values({
      name: data.name,
      amount: String(data.amount),
      budgetId: data.budgetId,
      createdAt: formatDate(data.date),
    })
    .returning(expenseColumns);

  const expense = toExpense(row);
  const spentAfter = Math.round((budget.totalSpent + data.amount) * 100) / 100;
  await notifyBudgetOverLimit(dbUser, {
    budget,
    spentBefore: budget.totalSpent,
    spentAfter,
    expenseId: expense.id,
  });

  return expense;
}

// ---------- UPDATE ----------
export async function updateExpense(dbUser, id, data) {
  const existing = await getExpenseById(dbUser, id);

  const changes = {};

  if (data.name !== undefined) changes.name = data.name;
  if (data.amount !== undefined) changes.amount = String(data.amount);
  if (data.date !== undefined) changes.createdAt = formatDate(data.date);

  const [row] = await db
    .update(Expenses)
    .set(changes)
    .where(
      and(
        eq(Expenses.id, id),
        inArray(Expenses.budgetId, ownedBudgetIds(dbUser)),
      ),
    )
    .returning(expenseColumns);

  if (!row) {
    throw new ApiError(404, "Expense not found");
  }

  const expense = toExpense(row);

  if (data.amount !== undefined) {
    const budget = await getBudgetSpending(dbUser, existing.budgetId);

    if (budget) {
      const spentAfter = budget.totalSpent;
      const spentBefore =
        Math.round((spentAfter - expense.amount + existing.amount) * 100) /
        100;

      await notifyBudgetOverLimit(dbUser, {
        budget,
        spentBefore,
        spentAfter,
        expenseId: expense.id,
      });
    }
  }

  return expense;
}

// ---------- DELETE ----------
export async function deleteExpense(dbUser, id) {
  const deleted = await db
    .delete(Expenses)
    .where(
      and(
        eq(Expenses.id, id),
        inArray(Expenses.budgetId, ownedBudgetIds(dbUser)),
      ),
    )
    .returning({ id: Expenses.id });

  if (deleted.length === 0) {
    throw new ApiError(404, "Expense not found");
  }
}
