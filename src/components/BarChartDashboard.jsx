//PieChart Import i.e. Rechart
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const COLORS = [
  "#4f46e5",
  "#818cf8",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#06b6d4",
  "#8b5cf6",
  "#ec4899",
];

function PieChartDashboard({ budgetList, expenseList }) {
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlySpendingByBudget = {};

  expenseList.forEach((expense) => {
    if (!expense.createdAt || !expense.budgetId) return;
    const parts = expense.createdAt.split("/");
    if (parts.length !== 3) return;

    const [, month, year] = parts;
    const expenseMonth = parseInt(month, 10) - 1;
    const expenseYear = parseInt(year, 10);

    if (expenseMonth === currentMonth && expenseYear === currentYear) {
      if (!monthlySpendingByBudget[expense.budgetId]) {
        monthlySpendingByBudget[expense.budgetId] = 0;
      }
      monthlySpendingByBudget[expense.budgetId] =
        monthlySpendingByBudget[expense.budgetId] + Number(expense.amount);
    }
  });

  const chartData = budgetList
    .filter((budget) => monthlySpendingByBudget[budget.id] !== undefined)
    .map((budget) => ({
      name: budget.name,
      totalSpent: monthlySpendingByBudget[budget.id],
      amount: Number(budget.amount),
    }));

  if (chartData.length === 0) {
    return (
      <div className="border rounded-lg p-5 bg-white dark:bg-slate-800 dark:border-slate-700">
        <h2 className="font-bold text-lg">Activities this month</h2>
        <p className="text-gray-500 dark:text-slate-400 mt-4">No expenses this month</p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg p-5 bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-600 dark:text-slate-300 [&_.recharts-text]:fill-current">
      <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100">Activities this month</h2>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="totalSpent"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={100}
            label={({ name, value }) => `${name}: ₹${value}`}
          >
            {chartData.map((entry, index) => (
              <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => `₹${value}`} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export default PieChartDashboard;
