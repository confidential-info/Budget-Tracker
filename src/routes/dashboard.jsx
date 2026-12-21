//React Import
import React, { useEffect, useState } from "react";

//Authorization Import i.e. Clerk
import { useUser } from "@clerk/clerk-react";

//Component Import
import CardInfo from "../components/CardInfo";
import BudgetItem from "../components/budget/BudgetItem";
import PieChartDashboard from "../components/BarChartDashboard";

//Database Import i.e. PostgreSQL
import { db } from "../utils/dbConfig";
import { Budgets, Expenses } from "../utils/schema";
import { desc, eq } from "drizzle-orm";
import MonthlyBarChart from "../components/MonthlyBarChart";
import { useBudgets } from "../hooks/useBudgets";


function DashboardPage() {
  //Used for Fetching User Details from Clerk
  const { user } = useUser();

  //Maintaing States and Data of User
  const [expenseList, setExpenseList] = useState([]);

  // Use the shared hook for budgets (current month/year)
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();
  const { budgets, loading, error, refetch } = useBudgets(currentMonth, currentYear);

  //Fetching Expenses of Particular User
  const getAllExpenses = async () => {
    const result = await db
      .select({
        id: Expenses.id,
        name: Expenses.name,
        amount: Expenses.amount,
        createdAt: Expenses.createdAt,
        budgetId: Expenses.budgetId,
      })
      .from(Budgets)
      .rightJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
      .where(eq(Budgets.createdBy, user.primaryEmailAddress.emailAddress))
      .orderBy(desc(Expenses.id));

    console.log(result);
    setExpenseList(result);
  };

  useEffect(() => {
    user && getAllExpenses();
  }, [user]);

  return (
    <div className="p-8 text-left">
      <h2 className="font-bold text-3xl">Hi, {user.fullName} 👋</h2>
      <p className="text-gray-500 dark:text-slate-400">
        Here is your expense history, Start Managing
      </p>
      <CardInfo budgetList={budgets} expenseList={expenseList} />

      {/* Bar charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
        <PieChartDashboard budgetList={budgets} expenseList={expenseList} />
        <MonthlyBarChart expenseList={expenseList} budgetList={budgets} />
      </div>

      <div className="mt-6">
        <h2 className="font-bold text-lg">Latest Budget</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-3">
          {budgets.slice(0, 3).map((budget) => (
            <BudgetItem budget={budget} key={budget.id} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;