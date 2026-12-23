import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  inArray,
  sql,
} from "drizzle-orm";
import { db } from "../db/index.js";
import { Budgets, Expenses } from "../db/schema.js";
import { ApiError } from "../utils/ApiError.js";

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

async function assertOwnedBudget(dbUser, budgetId) {
  const [budget] = await db
    .select({ id: Budgets.id })
    .from(Budgets)
    .where(and(eq(Budgets.id, budgetId), eq(Budgets.userId, dbUser.id)))
    .limit(1);

  if (!budget) {
    throw new ApiError(404, "Budget not found");
  }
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
  await assertOwnedBudget(dbUser, data.budgetId);

  const [row] = await db
    .insert(Expenses)
    .values({
      name: data.name,
      amount: String(data.amount),
      budgetId: data.budgetId,
      createdAt: formatDate(data.date),
    })
    .returning(expenseColumns);

  return toExpense(row);
}

// ---------- UPDATE ----------
export async function updateExpense(dbUser, id, data) {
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

  return toExpense(row);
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
