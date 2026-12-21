import { useState, useEffect, useCallback } from "react";
import { useUser } from "@clerk/clerk-react";
import { db } from "../utils/dbConfig";
import { Budgets, Expenses } from "../utils/schema";
import { desc, eq, getTableColumns, sql, and, ilike } from "drizzle-orm";

export function useBudgets(month, year, searchQuery = "") {
  const { user } = useUser();
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBudgets = useCallback(async () => {
    if (!user) return;

    setError(null);
    setLoading(true);
    try {
      const whereConditions = [eq(Budgets.createdBy, user.primaryEmailAddress?.emailAddress)];

      if (searchQuery.trim()) {
        const escaped = searchQuery.trim().replace(/[\\%_]/g, "\\$&");
        whereConditions.push(ilike(Budgets.name, `%${escaped}%`));
      }
      
      if (month) whereConditions.push(eq(Budgets.month, month));
      if (year) whereConditions.push(eq(Budgets.year, year));

      const result = await db
        .select({
          ...getTableColumns(Budgets),
          totalSpent: sql`COALESCE(sum(${Expenses.amount}), 0)`.mapWith(Number),
          totalItem: sql`count(${Expenses.id})`.mapWith(Number),
        })
        .from(Budgets)
        .leftJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
        .where(and(...whereConditions))
        .groupBy(Budgets.id)
        .orderBy(desc(Budgets.id));

      setBudgets(result);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [user, month, year, searchQuery]);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  return { budgets, loading, error, refetch: fetchBudgets };
}