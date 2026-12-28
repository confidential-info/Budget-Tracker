import { and, count, eq, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import { Budgets, Expenses } from "../db/schema.js";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const pad = (value) => String(value).padStart(2, "0");

function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

// month is 1-12; handles negative deltas and year rollover.
function addMonths(year, month, delta) {
  const total = year * 12 + (month - 1) + delta;
  return {
    year: Math.floor(total / 12),
    month: (total % 12) + 1,
  };
}

function monthKey(year, month) {
  return `${year}-${pad(month)}`;
}

function firstDayOfMonth(year, month) {
  return `${year}-${pad(month)}-01`;
}

function monthKeyNumber(year, month) {
  return year * 12 + month;
}

export async function getDashboard(
  dbUser,
  { month, year, trendMonths = 6 } = {},
) {
  const now = new Date();
  const targetMonth = month ?? now.getMonth() + 1;
  const targetYear = year ?? now.getFullYear();

  // Date range for the selected month: [start, nextMonthStart)
  const periodStart = firstDayOfMonth(targetYear, targetMonth);
  const nextMonth = addMonths(targetYear, targetMonth, 1);
  const periodEnd = firstDayOfMonth(nextMonth.year, nextMonth.month);

  // Date range for the trends window ending at the selected month.
  const trendStartMonth = addMonths(targetYear, targetMonth, -(trendMonths - 1));
  const trendStart = firstDayOfMonth(trendStartMonth.year, trendStartMonth.month);
  const trendStartKey = monthKeyNumber(trendStartMonth.year, trendStartMonth.month);
  const targetKey = monthKeyNumber(targetYear, targetMonth);

  const expenseDate = sql`to_date(${Expenses.createdAt}, 'DD/MM/YYYY')`;

  // 1. Category-wise expenditure for the selected month
  const categoryQuery = db
    .select({
      budgetId: Budgets.id,
      name: Budgets.name,
      icon: Budgets.icon,
      budgetAmount: Budgets.amount,
      spent: sql`COALESCE(sum(${Expenses.amount}), 0)`.mapWith(Number),
      expenseCount: count(Expenses.id),
    })
    .from(Expenses)
    .innerJoin(Budgets, eq(Expenses.budgetId, Budgets.id))
    .where(
      and(
        eq(Budgets.userId, dbUser.id),
        sql`${expenseDate} >= ${periodStart}::date`,
        sql`${expenseDate} < ${periodEnd}::date`,
      ),
    )
    .groupBy(Budgets.id);

  // 2. Budget totals grouped by month across the trends window
  const budgetTrendQuery = db
    .select({
      year: Budgets.year,
      month: Budgets.month,
      totalBudget: sql`COALESCE(sum(${Budgets.amount}), 0)`.mapWith(Number),
      budgetCount: count(),
    })
    .from(Budgets)
    .where(
      and(
        eq(Budgets.userId, dbUser.id),
        sql`${Budgets.year} * 12 + ${Budgets.month} BETWEEN ${trendStartKey} AND ${targetKey}`,
      ),
    )
    .groupBy(Budgets.year, Budgets.month);

  // 3. Expense totals grouped by month across the trends window
  const expenseTrendQuery = db
    .select({
      year: sql`EXTRACT(YEAR FROM ${expenseDate})`.mapWith(Number),
      month: sql`EXTRACT(MONTH FROM ${expenseDate})`.mapWith(Number),
      totalExpenses: sql`COALESCE(sum(${Expenses.amount}), 0)`.mapWith(Number),
      expenseCount: count(),
    })
    .from(Expenses)
    .innerJoin(Budgets, eq(Expenses.budgetId, Budgets.id))
    .where(
      and(
        eq(Budgets.userId, dbUser.id),
        sql`${expenseDate} >= ${trendStart}::date`,
        sql`${expenseDate} < ${periodEnd}::date`,
      ),
    )
    .groupBy(
      sql`EXTRACT(YEAR FROM ${expenseDate})`,
      sql`EXTRACT(MONTH FROM ${expenseDate})`,
    );

  // 4. Whether the user has any budget, used for first-time onboarding.
  const anyBudgetQuery = db
    .select({ id: Budgets.id })
    .from(Budgets)
    .where(eq(Budgets.userId, dbUser.id))
    .limit(1);

  // Single Neon HTTP batch = one round trip, executed in one transaction.
  const [categoryRows, budgetTrendRows, expenseTrendRows, anyBudgetRows] =
    await db.batch([
      categoryQuery,
      budgetTrendQuery,
      expenseTrendQuery,
      anyBudgetQuery,
    ]);

  const budgetByMonth = new Map(
    budgetTrendRows.map((row) => [monthKey(row.year, row.month), row]),
  );
  const expenseByMonth = new Map(
    expenseTrendRows.map((row) => [monthKey(row.year, row.month), row]),
  );

  // ---------- Summary for the selected period ----------
  const targetBudget = budgetByMonth.get(monthKey(targetYear, targetMonth));
  const targetExpense = expenseByMonth.get(monthKey(targetYear, targetMonth));

  const totalBudget = round2(Number(targetBudget?.totalBudget ?? 0));
  const totalExpenses = round2(Number(targetExpense?.totalExpenses ?? 0));

  const summary = {
    totalBudget,
    totalExpenses,
    remainingBudget: round2(totalBudget - totalExpenses),
    budgetUtilization:
      totalBudget > 0 ? round2((totalExpenses / totalBudget) * 100) : null,
    expenseCount: Number(targetExpense?.expenseCount ?? 0),
    budgetCount: Number(targetBudget?.budgetCount ?? 0),
  };

  // ---------- Category-wise expenditure (budgets with spending this month) ----------
  const categoryBreakdown = categoryRows
    .map((row) => {
      const budgetAmount = round2(Number(row.budgetAmount));
      const spent = round2(Number(row.spent));
      return {
        budgetId: row.budgetId,
        name: row.name,
        icon: row.icon,
        budgetAmount,
        spent,
        remaining: round2(budgetAmount - spent),
        utilization:
          budgetAmount > 0
            ? round2((spent / budgetAmount) * 100)
            : null,
        expenseCount: Number(row.expenseCount),
      };
    })
    .sort((a, b) => b.spent - a.spent || a.budgetId - b.budgetId);

  // ---------- Monthly spending trends (oldest → selected month) ----------
  const monthlyTrends = [];
  for (let offset = trendMonths - 1; offset >= 0; offset -= 1) {
    const point = addMonths(targetYear, targetMonth, -offset);
    const key = monthKey(point.year, point.month);
    const budget = budgetByMonth.get(key);
    const expense = expenseByMonth.get(key);

    monthlyTrends.push({
      year: point.year,
      month: point.month,
      label: `${MONTH_NAMES[point.month - 1]} ${point.year}`,
      totalBudget: round2(Number(budget?.totalBudget ?? 0)),
      budgetCount: Number(budget?.budgetCount ?? 0),
      totalExpenses: round2(Number(expense?.totalExpenses ?? 0)),
      expenseCount: Number(expense?.expenseCount ?? 0),
    });
  }

  return {
    period: {
      month: targetMonth,
      year: targetYear,
      trendMonths,
    },
    summary,
    categoryBreakdown,
    monthlyTrends,
    hasAnyBudget: anyBudgetRows.length > 0,
  };
}
